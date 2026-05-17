export enum RuntimeLifecycle {
  BOOTING = 'BOOTING',
  INITIALIZING = 'INITIALIZING',
  READY = 'READY',
  DEGRADED = 'DEGRADED',
  RECOVERING = 'RECOVERING',
  FAILED = 'FAILED'
}

export interface RuntimeState {
  lifecycle: RuntimeLifecycle;
  lastUpdate: number;
  activeManagers: string[];
}
