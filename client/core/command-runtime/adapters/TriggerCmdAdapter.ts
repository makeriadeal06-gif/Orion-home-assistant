import { CommandRequest, CommandResponse, CommandStatus, CommandType } from '../types';
import { CommandAdapter } from './CommandAdapter';
import { logger } from '../../logger/Logger';

export class TriggerCmdAdapter implements CommandAdapter {
  public canHandle(type: string): boolean {
    return type === CommandType.TRIGGER_CMD;
  }

  public async execute(request: CommandRequest): Promise<CommandResponse> {
    logger.info('TRIGGER_CMD', `Executing background trigger: ${request.action} on ${request.deviceId}`);
    
    // TriggerCMD is a separate service, we'd proxy through our backend
    await new Promise(resolve => setTimeout(resolve, 800));

    return {
      commandId: request.id,
      status: CommandStatus.SUCCESS,
      message: 'TriggerCMD hook executed'
    };
  }
}
