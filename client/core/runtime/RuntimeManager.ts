import { socketManager } from '@core/runtime/SocketManager';
import { mqttManager } from '@core/runtime/MqttManager';
import { heartbeatManager } from '@core/runtime/HeartbeatManager';
import { recoveryManager } from '@core/runtime/RecoveryManager';
import { stateSync } from '@core/state/synchronization/StateSync';
import { RuntimeLifecycle } from '@core/state/schemas/runtime.schema';

/**
 * [RUNTIME]
 * Orchestrator principal do núcleo do ORION.
 * Controla o ciclo de vida de todos os managers.
 */
class RuntimeManager {
  private static instance: RuntimeManager;
  private isInitialized = false;

  private constructor() {}

  public static getInstance(): RuntimeManager {
    if (!RuntimeManager.instance) {
      RuntimeManager.instance = new RuntimeManager();
    }
    return RuntimeManager.instance;
  }

  public bootstrap() {
    if (this.isInitialized) {
      console.warn('[RUNTIME] Core already active. Preventing duplicate bootstrap.');
      return;
    }

    console.log('[RUNTIME] Orchestrating core sequence...');
    stateSync.setRuntimeLifecycle(RuntimeLifecycle.INITIALIZING);
    
    // 1. Socket Layer
    socketManager.connect();
    stateSync.registerManager('SocketManager');

    // 2. MQTT Layer
    mqttManager.connect();
    stateSync.registerManager('MqttManager');

    // 3. Monitoring Layer
    heartbeatManager.start();
    stateSync.registerManager('HeartbeatManager');

    // 4. Protection Layer
    recoveryManager.startWatchdog();
    stateSync.registerManager('RecoveryManager');

    this.isInitialized = true;
    stateSync.setRuntimeLifecycle(RuntimeLifecycle.READY);
    console.log('[RUNTIME] ORION CORE Operational');
  }

  public shutdown() {
    console.log('[RUNTIME] Orderly shutdown initiated');
    socketManager.disconnect();
    mqttManager.disconnect();
    heartbeatManager.stop();
    this.isInitialized = false;
  }
}

export const runtimeManager = RuntimeManager.getInstance();
