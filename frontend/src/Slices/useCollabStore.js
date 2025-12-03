import * as Y from "yjs";
import { socket } from "../socket";
import { yCollab } from "y-codemirror.next";
import { latex as CodeMirrorLatex } from "codemirror-lang-latex";
import { EditorView } from "@codemirror/view";

export const createCollabStore = (set, get) => ({
  ydoc: null,
  ytext: null,
  cleanup: null,

  // =========================
  // ✅ JOIN FILE (DEBUGGED)
  // =========================
  joinFile: (fileId) => {

    const prevDoc = get().ydoc;
    if (prevDoc) {
      prevDoc.destroy();
    }

    const ydoc = new Y.Doc();
    const ytext = ydoc.getText(fileId);
    console.log(ytext)
    set({ ydoc, ytext });

    socket.emit("join-file", fileId);

    const handleInit = (update) => {

      if (update instanceof ArrayBuffer) update = new Uint8Array(update);

      Y.applyUpdate(ydoc, update);

    };

    const handleUpdate = (update) => {

      if (update instanceof ArrayBuffer) update = new Uint8Array(update);

      Y.applyUpdate(ydoc, update);
    };

    socket.on("init-doc", handleInit);
    socket.on("doc-update", handleUpdate);

    ydoc.on("update", (update) => {
      socket.emit("doc-update", update);
    });

    set({
      cleanup: () => {
        socket.off("init-doc", handleInit);
        socket.off("doc-update", handleUpdate);
        ydoc.destroy();
      },
    });
  },
saveFile: () => {
  const {
    currFile,
    autoCompilation,
    loading,
    compileLatexWithImage,
  } = get();

  if (!currFile) {
    console.warn("⚠️ saveFile called but currFile is null");
    return;
  }

  console.log("💾 Saving file:", currFile);

  socket.emit("save-file", { currfile: currFile });

  if (autoCompilation && !loading) {
    compileLatexWithImage(currFile, true);
  }
},
  // =========================
  // ✅ LEAVE FILE
  // =========================
  leaveFile: () => {
    const cleanup = get().cleanup;
    if (cleanup) cleanup();

    set({
      ydoc: null,
      ytext: null,
      currFile: null,
      cleanup: null,
    });
  },

  // =========================
  // ✅ DERIVED CODEMIRROR EXTENSIONS (DEBUGGED)
  // =========================
  getExtensions: () => {
    const { ytext } = get();


    const base = [
      CodeMirrorLatex({
        autoCloseTags: true,
        enableLinting: true,
        enableTooltips: true,
        latexHoverTooltip: true,
      }),
      EditorView.lineWrapping,
    ];

    if (!ytext) return base;


    return [...base, yCollab(ytext)];
  },

  
});
