import { create } from "zustand";

type ActiveNavState = {
  activeKey: string;
  setActiveKey: (key: string) => void;
};

export const useActiveNavStore = create<ActiveNavState>((set) => ({
  activeKey: "inicio",
  setActiveKey: (key) => set({ activeKey: key }),
}));
