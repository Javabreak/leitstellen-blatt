import { create } from "zustand";
import type { Unit } from "../api/types";

interface UiState {
  isUnitDrawerOpen: boolean;
  editingUnit?: Unit;
  openUnitDrawer: (unit?: Unit) => void;
  closeUnitDrawer: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  isUnitDrawerOpen: false,
  editingUnit: undefined,
  openUnitDrawer: (unit) => set({ isUnitDrawerOpen: true, editingUnit: unit }),
  closeUnitDrawer: () => set({ isUnitDrawerOpen: false, editingUnit: undefined }),
}));
