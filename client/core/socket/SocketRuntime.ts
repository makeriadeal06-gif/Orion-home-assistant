import { io, Socket } from 'socket.io-client';
import { logger } from '../logger/Logger';
import { SocketStatus } from './SocketLifecycle';
import { ProductionRecoveryEngine } from '../production/recovery/ProductionRecoveryEngine';

class SocketRuntime {
  private static instance: SocketRuntime;
  private socket: Socket | null = null;
  private status: SocketStatus = SocketStatus.INITIALIZING;
  private reconnectAttempts = 0;

  private constructor() {}

  public static getInstance(): SocketRuntime {
    if (!SocketRuntime.instance) {
      SocketRuntime.instance = new SocketRuntime();
    }
    return SocketRuntime.instance;
  }

  public connect() {
    if (this.socket?.connected) return;

    logger.info('SOCKET_RUNTIME', 'Initializing persistent transport...');

    this.socket = io(window.location.origin, {
      transports: ['websocket'], // Use websocket directly to avoid upgrade 'transport close' warnings
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 10000,
      randomizationFactor: 0.5,
      timeout: 20000,
      autoConnect: true,
      forceNew: true
    });

    this.setupListeners();
  }

  private setupListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      this.status = SocketStatus.CONNECTED;
      this.reconnectAttempts = 0;
      this.throttledPing();
      const transport = this.socket?.io.engine.transport.name;
      logger.info('SOCKET', `Transport_Established: ${transport}`);
    });

    this.socket.on('disconnect', (reason) => {
      this.status = SocketStatus.DISCONNECTED;
      if (reason === 'transport close' || reason === 'transport error') {
        logger.info('SOCKET', `Session_Suspended: ${reason}`);
      } else {
        logger.warn('SOCKET', `Session_Terminated_External: ${reason}`);
      }
    });

    this.socket.on('connect_error', (error) => {
      this.status = SocketStatus.ERROR;
      this.reconnectAttempts++;
      if (this.reconnectAttempts % 10 === 0) {
        logger.error('SOCKET_RUNTIME', `Transport_Link_Fail_Persistent: ${error.message}`);
      }
    });

    // Handle transport upgrade
    this.socket.io.engine.on('upgrade', (transport) => {
      logger.info('SOCKET', `Transport_Upgraded: ${transport.name}`);
    });
  }

  private lastPingTime = 0;
  private throttledPing() {
    const now = Date.now();
    if (now - this.lastPingTime > 30000) {
      ProductionRecoveryEngine.ping('SOCKET_LAYER');
      this.lastPingTime = now;
    }
  }

  public getSocket(): Socket | null {
    return this.socket;
  }

  public getStatus(): SocketStatus {
    return this.status;
  }

  public emit(event: string, data: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      logger.warn('SOCKET', `Attempted to emit ${event} while disconnected`);
    }
  }

  public on(event: string, callback: (...args: any[]) => void) {
    this.socket?.on(event, callback);
    return () => {
      this.socket?.off(event, callback);
    };
  }
}

export const socketRuntime = SocketRuntime.getInstance();
