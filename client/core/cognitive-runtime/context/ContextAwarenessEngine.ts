import { useCognitiveStore } from '../state/useCognitiveStore';
import { deviceRegistry } from '../../google-home/registry/OrionDeviceRegistry';
import { logger } from '../../logger/Logger';
import { CognitiveState } from '../types';

export class ContextAwarenessEngine {
  private static interval: any = null;

  public static start() {
    if (this.interval) return;
    
    logger.info('COGNITIVE_RUNTIME', 'Context Awareness Engine Online');
    
    this.interval = setInterval(() => {
      this.analyzeContext();
    }, 30000); // Analyze every 30 seconds (Calm Mode)
  }

  private static async analyzeContext() {
    useCognitiveStore.getState().setState(CognitiveState.ANALYZING);

    const devices = deviceRegistry.getAllDevices();
    const online = devices.filter(d => d.status === 'ONLINE');
    const active = online.filter(d => d.activity === 'ACTIVE');
    
    const isOccupied = active.length > 0;
    const hour = new Date().getHours();
    
    let timeContext: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT' = 'MORNING';
    if (hour >= 12 && hour < 18) timeContext = 'AFTERNOON';
    else if (hour >= 18 && hour < 23) timeContext = 'EVENING';
    else if (hour >= 23 || hour < 6) timeContext = 'NIGHT';

    // Find dominant room (room with most active devices)
    const roomActivity: Record<string, number> = {};
    active.forEach(d => {
      if (d.room) roomActivity[d.room] = (roomActivity[d.room] || 0) + 1;
    });

    const dominantRoom = Object.entries(roomActivity).sort((a, b) => b[1] - a[1])[0]?.[0];

    useCognitiveStore.getState().updateContext({
      isHomeOccupied: isOccupied,
      timeContext,
      dominantRoom,
      loadLevel: (active.length / Math.max(online.length, 1)) * 100,
      lastEvent: active.length > 0 ? `ACTIVE_NODES_${active.length}` : 'IDLE_STATE'
    });

    try {
      const { ProductionRecoveryEngine } = await import('../../production/recovery/ProductionRecoveryEngine');
      ProductionRecoveryEngine.ping('COGNITIVE_CORE');
    } catch (e) {
      // Dynamic import safety
    }

    useCognitiveStore.getState().setState(CognitiveState.OBSERVING);
  }

  public static stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }
}
