import { socketRuntime } from '@core/socket/SocketRuntime';
import { SocketHealth } from '@core/socket/SocketHealth';
import { googleHomeRuntime } from '@core/google-home/runtime/GoogleHomeRuntime';
import { commandQueue } from '@core/command-runtime/execution/CommandExecutionQueue';
import { GoogleHomeAdapter } from '@core/command-runtime/adapters/GoogleHomeAdapter';
import { MqttCommandAdapter } from '@core/command-runtime/adapters/MqttCommandAdapter';
import { TriggerCmdAdapter } from '@core/command-runtime/adapters/TriggerCmdAdapter';
import { ContextAwarenessEngine } from '@core/cognitive-runtime/context/ContextAwarenessEngine';
import { BehaviorPatternEngine } from '@core/cognitive-runtime/patterns/BehaviorPatternEngine';
import { NodeLifecycleManager } from '@core/distributed-runtime/lifecycle/NodeLifecycleManager';
import { ConnectivityAwarenessEngine } from '@core/distributed-runtime/connectivity/ConnectivityAwarenessEngine';
import { DistributedSyncEngine } from '@core/distributed-runtime/synchronization/DistributedSyncEngine';
import { ProductionRecoveryEngine } from '@core/production/recovery/ProductionRecoveryEngine';
import { socketManager } from '@core/runtime/SocketManager';
import { mqttManager } from '@core/runtime/MqttManager';
import { triggerManager } from '@core/runtime/TriggerManager';
import { authManager } from '@core/auth/runtime/AuthManager';
import { heartbeatManager } from '@core/runtime/HeartbeatManager';
import { recoveryManager } from '@core/runtime/RecoveryManager';
import { stateSync } from '@core/state/synchronization/StateSync';
import { RuntimeLifecycle } from '@core/state/schemas/runtime.schema';
import { logger } from '../logger/Logger';

import { runtimeOrchestrator } from '@core/production/runtime/RuntimeInitializationOrchestrator';

/**
 * [RUNTIME]
 * Orchestrator principal do núcleo do ORION.
 * Controla o ciclo de vida de todos os managers usando o Production Orchestrator.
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

  public async bootstrap() {
    if (this.isInitialized) return;

    await runtimeOrchestrator.orchestrate([
      {
        id: 'INFRASTRUCTURE',
        init: () => {
          ProductionRecoveryEngine.init();
          stateSync.registerManager('ProductionInfrastructure');
        }
      },
      {
        id: 'AUTH',
        requires: ['INFRASTRUCTURE'],
        init: () => {
          authManager.init();
          stateSync.registerManager('AuthManager');
        }
      },
      {
        id: 'NETWORK',
        requires: ['AUTH'],
        init: () => {
          socketRuntime.connect();
          stateSync.registerManager('SocketRuntime');
        }
      },
      {
        id: 'DISTRIBUTION',
        requires: ['NETWORK'],
        init: () => {
          ConnectivityAwarenessEngine.init();
          NodeLifecycleManager.init();
          DistributedSyncEngine.init();
          stateSync.registerManager('DistributedRuntime');
        }
      },
      {
        id: 'COGNITIVE',
        requires: ['DISTRIBUTION'],
        init: () => {
          ContextAwarenessEngine.start();
          BehaviorPatternEngine.init();
          stateSync.registerManager('CognitiveEngine');
        }
      },
      {
        id: 'INTEGRATIONS',
        requires: ['COGNITIVE'],
        init: () => {
          googleHomeRuntime.init();
          mqttManager.connect();
          triggerManager.init();
          
          commandQueue.registerAdapter(new GoogleHomeAdapter());
          commandQueue.registerAdapter(new MqttCommandAdapter());
          commandQueue.registerAdapter(new TriggerCmdAdapter());
          stateSync.registerManager('ExternalIntegrations');
        }
      },
      {
        id: 'HEALTH',
        requires: ['INTEGRATIONS'],
        init: () => {
          heartbeatManager.start();
          recoveryManager.startWatchdog();
          stateSync.registerManager('SystemHealth');
        }
      }
    ]);

    this.isInitialized = true;
    logger.info('RUNTIME', 'ORION PLATFORM_OPERATIONAL');
  }

  public shutdown() {
    logger.info('RUNTIME', 'Orderly shutdown initiated');
    socketManager.disconnect();
    mqttManager.disconnect();
    heartbeatManager.stop();
    this.isInitialized = false;
  }
}

export const runtimeManager = RuntimeManager.getInstance();
