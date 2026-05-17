import { socketManager, SocketState } from './SocketManager';
import { mqttManager, MqttState } from './MqttManager';
import { useSystemStore } from '@core/state/stores/useSystemStore';

class RecoveryManager {
  private static instance: RecoveryManager;
  private recoveryLock = false;
  private cooldownTimer: any = null;
  private lastRecovery = 0;
  private COOLDOWN_MS = 60000; // 1 minute between recovery bursts

  private constructor() {}

  public static getInstance(): RecoveryManager {
    if (!RecoveryManager.instance) {
      RecoveryManager.instance = new RecoveryManager();
    }
    return RecoveryManager.instance;
  }

  public async evaluateSystem() {
    if (this.recoveryLock) return;

    const { isAuthenticating } = useSystemStore.getState();
    if (isAuthenticating) return;

    const now = Date.now();
    const sState = socketManager.getState();
    const mState = mqttManager.getState();

    let needsRecovery = false;

    // Smart check: Only recover if state is strictly FAILED and not already moving
    // Or if it's been too long in a DEGRADED state (optional but safe)
    if (sState === SocketState.FAILED) needsRecovery = true;
    
    // MQTT specific: If it's FAILED but the circuit breaker is OPEN, we ARE in VIRTUAL mode.
    // In VIRTUAL mode, we don't want the recovery engine to keep hitting it unless the user manually resets.
    // However, if it's FAILED and we still have hope, it might hit this.
    if (mState === MqttState.FAILED) {
      // Check if it's already in VIRTUAL_MODE via manager state
      // Actually, mqttManager.getState() returns FAILED if retries exceeded.
      // We should check the manager's mode if possible.
      // Let's rely on the cooldown for now.
      needsRecovery = true;
    }

    if (needsRecovery) {
      if (now - this.lastRecovery < this.COOLDOWN_MS) {
        console.warn('[RECOVERY] Recovery cooldown active. Blocking request.');
        return;
      }
      this.triggerRecovery();
    }
  }

  private triggerRecovery() {
    this.recoveryLock = true;
    this.lastRecovery = Date.now();
    
    const sState = socketManager.getState();
    const mState = mqttManager.getState();
    
    console.log(`[RECOVERY] System evaluation: Socket=${sState}, MQTT=${mState}`);

    // Decoupled recovery: Only fix what is broken
    if (sState === SocketState.FAILED) {
      console.log('[RECOVERY] Resetting Socket Layer');
      socketManager.disconnect();
      setTimeout(() => socketManager.connect(), 1000);
    }

    if (mState === MqttState.FAILED) {
      console.log('[RECOVERY] Resetting MQTT Layer');
      // If MQTT is FAILED, it might be the circuit breaker. 
      // We'll let mqttManager.connect() handle the circuit breaker check.
      mqttManager.disconnect();
      setTimeout(() => mqttManager.connect(), 2000);
    }
    
    this.recoveryLock = false;
  }

  public startWatchdog() {
    setInterval(() => this.evaluateSystem(), 30000);
  }
}

export const recoveryManager = RecoveryManager.getInstance();
