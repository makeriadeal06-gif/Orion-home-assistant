import { socketManager } from './SocketManager';
import { logger } from '../logger/Logger';

export interface TriggerDevice {
  id: string;
  name: string;
  cmd: string;
  server: string;
  status: string;
}

class TriggerManager {
  private static instance: TriggerManager;
  private devices: TriggerDevice[] = [];
  private listeners: ((devices: TriggerDevice[]) => void)[] = [];

  private constructor() {}

  public static getInstance(): TriggerManager {
    if (!TriggerManager.instance) {
      TriggerManager.instance = new TriggerManager();
    }
    return TriggerManager.instance;
  }

  public init() {
    const socket = socketManager.getSocket();
    if (socket) {
      socket.on('trigger:devices', (devices: TriggerDevice[]) => {
        logger.info('TRIGGER', `Received ${devices.length} devices from backend`);
        this.devices = devices;
        this.notify();
      });
    }
  }

  public subscribe(callback: (devices: TriggerDevice[]) => void) {
    this.listeners.push(callback);
    callback(this.devices);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private notify() {
    this.listeners.forEach(l => l(this.devices));
  }

  public execute(deviceId: string) {
    const socket = socketManager.getSocket();
    if (socket) {
      logger.info('TRIGGER', `Executing trigger: ${deviceId}`);
      socket.emit('trigger:execute', { deviceId });
    }
  }

  public getDevices() {
    return this.devices;
  }
}

export const triggerManager = TriggerManager.getInstance();
