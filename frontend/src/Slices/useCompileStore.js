import api from "../api";

export const createCompileStore = (set, get) => ({
  // =========================
  // COMPILE STATE
  // =========================
  loading: false,
  pdfUrl: null,
  errLight: "gray",
  isError: false,
  debug: true,
  errorFix: null,
  autoCompilation: false, // ✅ REQUIRED

  // =========================
  // SETTERS
  // =========================
  setDebug: (debug) => set({ debug }),
  setErrorFix: (errorFix) => set({ errorFix }),
  setAutoCompilation: (autoCompilation) => set({ autoCompilation }),

  // =========================
  // ✅ COMPILE THUNK (FIXED)
  // =========================
  compileLatexWithImage: async (writing = false) => {
    const projectid = get().projectId; // ✅ READ FROM PROJECT SLICE
    if (!projectid) return; // ✅ SAFETY GUARD

    try {
      set({ loading: true });

      const res = await api.get(`/projects/getdata/${projectid}`);
      const { folders, files, rootFolder, rootFile } = res.data;

      const projectPath = await window.electronAPI.saveProject({
        projectId: projectid,
        folders,
        files,
        rootFolder,
      });

      const pdfBuffer = await window.electronAPI.compileProject({
        projectPath,
        mainFileName: rootFile.name,
      });

      const blob = new Blob([pdfBuffer], { type: "application/pdf" });

      // ✅ PREVENT MEMORY LEAK
      const oldUrl = get().pdfUrl;
      if (oldUrl) URL.revokeObjectURL(oldUrl);

      const pdfUrl = URL.createObjectURL(blob);

      set({
        pdfUrl,
        loading: false,
        isError: false,
        errLight: "blue",
      });
    } catch (err) {
      if (writing) {
        set({ errLight: "yellow", loading: false });
      } else {
        set({
          loading: false,
          isError: true,
          debug: true,
          errorFix: err?.stack || "Unknown compile error",
          pdfUrl: null,
          errLight: "red",
        });
      }
    }
  },
});
