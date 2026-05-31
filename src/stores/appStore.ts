import { create } from "zustand";

type Page = "home" | "markdown" | "image" | "todo" | "json" | "textstats" | "base64" | "color" | "password" | "tournament";

interface AppStore {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  activePage: "home",
  setActivePage: (page) => set({ activePage: page }),
}));