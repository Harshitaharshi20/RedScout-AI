import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SidebarState {
  isCollapsed: boolean;
  isOpenMobile: boolean;
  toggleCollapse: () => void;
  setCollapsed: (collapsed: boolean) => void;
  toggleMobile: () => void;
  setMobile: (open: boolean) => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      isCollapsed: false,
      isOpenMobile: false,
      toggleCollapse: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
      setCollapsed: (isCollapsed) => set({ isCollapsed }),
      toggleMobile: () => set((state) => ({ isOpenMobile: !state.isOpenMobile })),
      setMobile: (isOpenMobile) => set({ isOpenMobile }),
    }),
    {
      name: "redscout-sidebar",
      partialize: (state) => ({ isCollapsed: state.isCollapsed }), // only persist collapse state
    }
  )
);
