import { create } from "zustand";

interface UIState {
  spotlightOpen: boolean;
  setSpotlightOpen: (open: boolean) => void;
  activeJobId: string | null;
  setActiveJobId: (id: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  spotlightOpen: false,
  setSpotlightOpen: (spotlightOpen) => set({ spotlightOpen }),
  activeJobId: null,
  setActiveJobId: (activeJobId) => set({ activeJobId }),
}));
