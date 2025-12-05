import * as Y from "yjs";
import { socket } from "../socket";
import { yCollab } from "y-codemirror.next";
import { EditorView } from "@codemirror/view";
import { latex as CodeMirrorLatex } from "codemirror-lang-latex";
import { Awareness } from "y-protocols/awareness";
import { debounce } from "lodash";

export const createCollabStore = (set, get) => ({
  ydoc: null,
  ytext: null,
  awareness: null,
  cleanup: null,
  isHydrated: false,

  // =========================
  // ✅ JOIN FILE (COMPLETE FIX)
  // =========================
  joinFile: () => {
    const { currFile } = get();
    if (!currFile) {
      console.warn("⚠️ joinFile called but currFile is null");
      return;
    }

    console.log("🔗 Joining file:", currFile);

    // ✅ CRITICAL: Clean up previous document FIRST
    const prevCleanup = get().cleanup;
    if (prevCleanup) {
      console.log("🧹 Cleaning up previous file");
      prevCleanup();
    }

    // ✅ CREATE NEW YDOC
    const ydoc = new Y.Doc();
    const ytext = ydoc.getText(currFile);
    const awareness = new Awareness(ydoc);

    // ✅ SET STATE WITH YDOC/YTEXT/AWARENESS IMMEDIATELY
    // This allows getExtensions to add yCollab BEFORE init-doc arrives
    set({
      ydoc,
      ytext,
      awareness,
      isHydrated: false, // Still false until we get init-doc
    });

    // ✅ EMIT JOIN
    socket.emit("join-file", currFile);
    console.log("📤 Emitted join-file for:", currFile);

    let hasReceivedInit = false;

    const handleInit = (update) => {
      if (hasReceivedInit) {
        console.warn("⚠️ Duplicate init-doc received, ignoring");
        return;
      }
      hasReceivedInit = true;

      console.log(
        "📥 Received init-doc, size:",
        update?.byteLength || update?.length
      );

      if (update instanceof ArrayBuffer) update = new Uint8Array(update);

      // ✅ CRITICAL: Apply update with 'server' origin to prevent echo
      // This tells the update handler not to send this back to server
      Y.applyUpdate(ydoc, update, "server");

      const content = ytext.toString();
      console.log("✅ CLIENT HYDRATED, content length:", content.length);
      console.log("📝 First 100 chars:", content.substring(0, 100));

      // ✅ Mark as hydrated
      set({ isHydrated: true });
    };

    const handleUpdate = (update) => {
      console.log("📥 Received doc-update");
      if (update instanceof ArrayBuffer) update = new Uint8Array(update);
      // ✅ Apply with 'server' origin to prevent echo
      Y.applyUpdate(ydoc, update, "server");
    };

    // ✅ LISTEN FOR SOCKET EVENTS
    socket.on("init-doc", handleInit);
    socket.on("doc-update", handleUpdate);

    // ✅ OBSERVE YTEXT CHANGES
    const ytextObserver = () => {
      const content = ytext.toString();
      console.log("✏️ Ytext changed, length:", content.length);
    };
    ytext.observe(ytextObserver);

    // ✅ SEND LOCAL CHANGES TO SERVER
    const ydocUpdateHandler = (update, origin) => {
      // ✅ CRITICAL: Only send updates from local changes, not from server
      if (origin === "server") {
        console.log("⏭️ Skipping server-originated update");
        return;
      }
      console.log("📤 Sending update to server");
      socket.emit("doc-update", update);

        // ✅ Trigger debounced autosave on local edits
        get().debouncedAutoSave();
    };
    ydoc.on("update", ydocUpdateHandler);

    // ✅ STORE CLEANUP FUNCTION
    set({
      cleanup: () => {
        console.log("🧹 Running cleanup for file:", currFile);
        socket.off("init-doc", handleInit);
        socket.off("doc-update", handleUpdate);
        ytext.unobserve(ytextObserver);
        ydoc.off("update", ydocUpdateHandler);
        ydoc.destroy();
      },
    });
  },

  // =========================
  // ✅ SAVE FILE
  // =========================
  saveFile: () => {
    const { currFile, autoCompilation, loading, compileLatexWithImage } = get();

    if (!currFile) {
      console.warn("⚠️ saveFile called but currFile is null");
      return;
    }

    console.log("💾 Saving file:", currFile);
    socket.emit("save-file", { currfile: currFile });

    if (autoCompilation && !loading) {
      compileLatexWithImage(true);
    }
  },
  debouncedAutoSave: debounce(() => {
    get().saveFile();
  }, 1000),
  // =========================
  // ✅ LEAVE FILE
  // =========================
  leaveFile: () => {
    const { currFile, cleanup } = get();

    if (currFile) {
      console.log("👋 Leaving file:", currFile);
      socket.emit("leave-file", currFile);
    }

    if (cleanup) {
      cleanup();
    }

    set({
      ydoc: null,
      ytext: null,
      awareness: null,
      cleanup: null,
      isHydrated: false,
    });
  },

  // =========================
  // ✅ DERIVED CODEMIRROR EXTENSIONS
  // =========================
  getExtensions: () => {
    const { ytext, awareness } = get();

    const base = [
      CodeMirrorLatex({
        autoCloseTags: true,
        enableLinting: true,
        enableTooltips: true,
        latexHoverTooltip: true,
      }),
      EditorView.lineWrapping,
    ];

    // ✅ ADD YCOLLAB IMMEDIATELY if ytext/awareness exist
    // Don't wait for isHydrated - we need yCollab attached BEFORE init-doc
    if (!ytext || !awareness) {
      console.log("⏳ Extensions without yCollab (no ytext/awareness yet)");
      return base;
    }

    console.log("✅ Extensions WITH yCollab");
    return [...base, yCollab(ytext, awareness)];
  },
});
