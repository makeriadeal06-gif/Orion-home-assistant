import { create } from 'zustand';
import { RuntimeLifecycle, RuntimeState } from '../schemas/runtime.schema';

interface RuntimeActions {
  setLifecycle: (lifecycle: RuntimeLifecycle) => void;
  registerManager: (name: string) => void;
  unregisterManager: (name: string) => void;
}

export const useRuntimeStore = create<RuntimeState & RuntimeActions>((set) => ({
  lifecycle: RuntimeLifecycle.BOOTING,
  lastUpdate: Date.now(),
  activeManagers: [],

  setLifecycle: (lifecycle) => set({ lifecycle, lastUpdate: Date.now() }),
  registerManager: (name) => set((state) => ({ 
    activeManagers: state.activeManagers.includes(name) 
      ? state.activeManagers 
      : [...state.activeManagers, name] 
  })),
  unregisterManager: (name) => set((state) => ({ 
    activeManagers: state.activeManagers.filter((m) => m !== name) 
  })),
}));
