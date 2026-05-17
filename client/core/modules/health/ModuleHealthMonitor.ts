import { moduleRegistry } from '../registry/ModuleRegistry';

class ModuleHealthMonitor {
  private static instance: ModuleHealthMonitor;
  private intervalId: any = null;
  private CHECK_INTERVAL = 30000; // 30 seconds

  private constructor() {}

  public static getInstance(): ModuleHealthMonitor {
    if (!ModuleHealthMonitor.instance) {
      ModuleHealthMonitor.instance = new ModuleHealthMonitor();
    }
    return ModuleHealthMonitor.instance;
  }

  public start() {
    if (this.intervalId) return;

    console.log('[MODULE_HEALTH] Starting dynamic health monitor...');
    this.intervalId = setInterval(() => {
      this.performHealthChecks();
    }, this.CHECK_INTERVAL);
    
    // Initial check
    this.performHealthChecks();
  }

  public stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private async performHealthChecks() {
    console.log('[MODULE_HEALTH] Executing scheduled scan...');
    await moduleRegistry.runHealthChecks();
  }
}

export const moduleHealthMonitor = ModuleHealthMonitor.getInstance();
