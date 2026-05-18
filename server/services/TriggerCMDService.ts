import { Server } from 'socket.io';

export class TriggerCMDService {
  private static instance: TriggerCMDService;
  private io: Server | null = null;
  private devices = [
    { id: '1', name: 'PC Sleep', cmd: 'powercfg /h off', server: 'OFFICE-DESKTOP', status: 'ONLINE' },
    { id: '2', name: 'Open Spotify', cmd: 'start spotify', server: 'OFFICE-DESKTOP', status: 'ONLINE' },
    { id: '3', name: 'Backup Server', cmd: 'bash backup.sh', server: 'LINUX-CORE', status: 'ONLINE' },
  ];

  private constructor() {}

  public static getInstance(): TriggerCMDService {
    if (!TriggerCMDService.instance) {
      TriggerCMDService.instance = new TriggerCMDService();
    }
    return TriggerCMDService.instance;
  }

  public init(io: Server) {
    this.io = io;
  }

  public getDevices() {
    return this.devices;
  }

  public execute(deviceId: string) {
    const device = this.devices.find(d => d.id === deviceId);
    if (device) {
      console.log(`[TRIGGER_CMD] Executing ${device.name} on ${device.server}`);
      // Real API call to TriggerCMD would go here
      return true;
    }
    return false;
  }
}

export const triggerCmdService = TriggerCMDService.getInstance();
