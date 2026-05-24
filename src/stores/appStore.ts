import { create } from "zustand";

type Page = "home" | "pdf" | "markdown" | "image" | "todo";

interface AppStore {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  activePage: "home",
  setActivePage: (page) => set({ activePage: page }),
}));