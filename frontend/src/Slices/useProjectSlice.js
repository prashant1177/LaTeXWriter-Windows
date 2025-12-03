import api from "../api";
import { socket } from "../socket";
export const createProjectSlice = (set, get) => ({
  // =========================
  // PROJECT STATE
  // =========================
  projectId: null, // ✅ ADD THIS
  currFile: null,
  currFolder: "",
  folders: [],
  files: [],
  fetch: false,

  // =========================
  // BASIC SETTERS
  // =========================
  setProjectId: (projectId) => set({ projectId }), // ✅ ADD THIS
  setCurrFile: (currFile) => set({ currFile }),
  setCurrFolder: (currFolder) => set({ currFolder }),
  setFolders: (folders) => set({ folders }),
  setFiles: (files) => set({ files }),
  setFetch: (fetch) => set({ fetch }),

  // =========================
  // ✅ ASYNC PROJECT FETCH (THUNK)
  // =========================
  fetchProject: async (projectid) => {
    try {
      set({ fetch: true, projectId: projectid });
      const res = await api.get(`/projects/loadEditor/${projectid}`);

      set({
        folders: res.data.Folders,
        files: res.data.Files,
        currFolder: res.data.rootFolder,
        currFile: res.data.rootFile?._id || null,
      });

      // ✅ socket bootstrap lives here, not in components
      const token = localStorage.getItem("token");

      if (!token) {
        console.warn("❌ No auth token found for socket connection");
        return;
      }

      if (!socket.connected) {
        socket.auth = { token };

        socket.connect();

        socket.once("connect", () => {
          console.log("✅ Socket connected with id:", socket.id);
          socket.emit("connect-to-project", projectid);
        });

        socket.once("connect_error", (err) => {
          console.error("❌ Socket connect error:", err.message);
        });
      } else {
        socket.emit("connect-to-project", projectid);
      }
    } catch (err) {
      console.error("Project fetch failed:", err);
    } finally {
      set({ fetch: false });
    }
  },

  resetProject: () =>
    set({
      projectId: null, // ✅ RESET IT
      currFile: null,
      currFolder: "",
      folders: [],
      files: [],
      fetch: false,
    }),
});
