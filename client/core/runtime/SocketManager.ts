import { io, Socket } from 'socket.io-client';
import { stateSync } from '@core/state/synchronization/StateSync';
import { listenerRegistry } from '@core/runtime/ListenerRegistry';

export enum SocketState {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  RECONNECTING = 'RECONNECTING',
  FAILED = 'FAILED'
}

class SocketManager {
  private static instance: SocketManager;
  private socket: Socket | null = null;
  private state: SocketState = SocketState.IDLE;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 50;
  private reconnectTimer: any = null;

  private constructor() {}

  public static getInstance(): SocketManager {
    if (!SocketManager.instance) {
      SocketManager.instance = new SocketManager();
    }
    return SocketManager.instance;
  }

  public connect() {
    if (this.state === SocketState.CONNECTED || this.state === SocketState.CONNECTING) {
      return;
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.state !== SocketState.RECONNECTING) {
      this.reconnectAttempts = 0;
    }

    console.log(`[SOCKET] Initiating connection (State: ${this.state})`);
    this.setState(SocketState.CONNECTING);

    this.socket = io({
      path: '/socket.io/',
      reconnection: false, // We control reconnection manually or via Socket.io defaults if preferred, but user requested external control
      timeout: 10000,
      transports: ['polling', 'websocket'],
    });

    this.setupInternalListeners();
  }

  private setupInternalListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log(`[SOCKET] Connected via ${this.socket?.io.engine.transport.name.toUpperCase()}`);
      this.setState(SocketState.CONNECTED);
      this.reconnectAttempts = 0;
      
      stateSync.updateInfrastructure('socket', { 
        connected: true, 
        transport: this.socket?.io.engine.transport.name 
      });
    });

    this.socket.on('disconnect', (reason) => {
      console.warn(`[SOCKET] Disconnected: ${reason}`);
      this.setState(SocketState.IDLE);
      stateSync.updateInfrastructure('socket', { connected: false });
      
      if (reason === 'io server disconnect') {
        this.connect();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error(`[SOCKET] Connection error: ${error.message}`);
      this.handleReconnect();
    });
  }

  private handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[SOCKET] Max reconnect attempts reached');
      this.setState(SocketState.FAILED);
      return;
    }

    this.setState(SocketState.RECONNECTING);
    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
    
    console.log(`[SOCKET] Reconnecting in ${delay}ms (Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private setState(state: SocketState) {
    this.state = state;
    // Potentially update a store if UI needs to know the exact state beyond 'connected'
  }

  public getSocket(): Socket | null {
    return this.socket;
  }

  public getState(): SocketState {
    return this.state;
  }

  public disconnect() {
    if (this.socket) {
      console.log('[SOCKET] Manual disconnect');
      this.socket.disconnect();
      this.socket = null;
      this.setState(SocketState.IDLE);
    }
  }
}

export const socketManager = SocketManager.getInstance();
