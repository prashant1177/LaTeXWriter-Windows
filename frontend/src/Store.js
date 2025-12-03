import { create } from "zustand";
import { createProjectSlice } from "./Slices/useProjectSlice";
import { createCompileStore } from "./Slices/useCompileStore";
import { createCollabStore } from "./Slices/useCollabStore";

const useStore = create((set, get) => ({
  ...createProjectSlice(set, get),
  ...createCompileStore(set, get),
  ...createCollabStore(set, get),
}));

export default useStore;
