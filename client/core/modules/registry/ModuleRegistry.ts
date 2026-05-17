import { OrionModule, ModuleState, RegisteredModule } from '../types/module';

class ModuleRegistry {
  private static instance: ModuleRegistry;
  private modules: Map<string, RegisteredModule> = new Map();
  private initialized = false;

  private constructor() {}

  public static getInstance(): ModuleRegistry {
    if (!ModuleRegistry.instance) {
      ModuleRegistry.instance = new ModuleRegistry();
    }
    return ModuleRegistry.instance;
  }

  public register(module: OrionModule) {
    if (this.modules.has(module.id)) {
      console.warn(`[MODULE_REGISTRY] Module ${module.id} already registered. Skipping.`);
      return;
    }

    console.log(`[MODULE_REGISTRY] Registering: ${module.id} v${module.version}`);
    
    this.modules.set(module.id, {
      ...module,
      state: ModuleState.REGISTERED,
      lastHealthCheck: Date.now(),
      enabled: module.enabled !== false, // default to true
      hidden: module.hidden || false
    });
  }

  public getModule(id: string): RegisteredModule | undefined {
    return this.modules.get(id);
  }

  public getAllModules(): RegisteredModule[] {
    return Array.from(this.modules.values());
  }

  public getActiveModules(): RegisteredModule[] {
    return this.getAllModules().filter(m => m.enabled && !m.hidden);
  }

  public async initializeAll() {
    if (this.initialized) return;
    this.initialized = true;

    console.log('[MODULE_REGISTRY] Initializing all registered modules...');
    
    // Sort by dependencies if any
    const sortedModules = this.getSortedModules();

    for (const module of sortedModules) {
      if (!module.enabled) continue;

      try {
        this.updateModuleState(module.id, ModuleState.INITIALIZING);
        
        if (module.initialize) {
          console.log(`[MODULE_LIFECYCLE] Initializing ${module.id}...`);
          await module.initialize();
        }
        
        this.updateModuleState(module.id, ModuleState.ACTIVE);
      } catch (error) {
        console.error(`[MODULE_LIFECYCLE] Failed to initialize module ${module.id}:`, error);
        this.updateModuleState(module.id, ModuleState.FAILED);
      }
    }
    
    console.log('[MODULE_REGISTRY] Module synchronization complete.');
  }

  private getSortedModules(): RegisteredModule[] {
    const modules = this.getAllModules();
    // Simple topological sort or just dependency check
    // For now, we return them as is, but architecture permits sorting
    return modules;
  }

  public updateModuleState(id: string, state: ModuleState) {
    const module = this.modules.get(id);
    if (module) {
      module.state = state;
      this.modules.set(id, { ...module });
      
      this.syncWithStore();
      console.log(`[MODULE_HEALTH] ${id} -> ${state}`);
    }
  }

  private syncWithStore() {
    try {
      // Lazy import to avoid circular dependency if store imports registry
      import('../../state/stores/useSystemStore').then(({ useSystemStore }) => {
        const modulesData = this.getAllModules().map(m => ({
          id: m.id,
          name: m.name,
          state: m.state,
          version: m.version
        }));
        useSystemStore.getState().updateRegistryModules(modulesData);
      });
    } catch (e) {
      // Fail silently if store not ready
    }
  }

  public async runHealthChecks() {
    for (const module of this.modules.values()) {
      if (!module.enabled || !module.healthcheck) continue;

      try {
        const isHealthy = await module.healthcheck();
        this.updateModuleState(module.id, isHealthy ? ModuleState.ACTIVE : ModuleState.DEGRADED);
        module.lastHealthCheck = Date.now();
      } catch (error) {
        this.updateModuleState(module.id, ModuleState.FAILED);
      }
    }
  }
}

export const moduleRegistry = ModuleRegistry.getInstance();
