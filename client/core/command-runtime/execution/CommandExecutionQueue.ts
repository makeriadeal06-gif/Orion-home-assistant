import { CommandRequest, CommandResponse, CommandStatus, CommandType } from '../types';
import { CommandAdapter } from '../adapters/CommandAdapter';
import { logger } from '../../logger/Logger';
import { useCommandStore } from '../state/useCommandStore';

export class CommandExecutionQueue {
  private queue: CommandRequest[] = [];
  private processing = false;
  private adapters: CommandAdapter[] = [];

  public registerAdapter(adapter: CommandAdapter) {
    this.adapters.push(adapter);
  }

  public async enqueue(request: CommandRequest) {
    logger.info('COMMAND_PIPELINE', `Enqueued: ${request.action} for ${request.deviceId}`);
    this.queue.push(request);
    useCommandStore.getState().updateCommandStatus(request.id, CommandStatus.QUEUED);
    this.process();
  }

  private async process() {
    if (this.processing || this.queue.length === 0) return;
    this.processing = true;

    const request = this.queue.shift()!;
    useCommandStore.getState().updateCommandStatus(request.id, CommandStatus.EXECUTING);

    const start = Date.now();
    try {
      const adapter = this.adapters.find(a => a.canHandle(request.type));
      
      if (!adapter) {
        throw new Error(`NO_ADAPTER_FOR_TYPE_${request.type}`);
      }

      const response = await adapter.execute(request);
      response.duration = Date.now() - start;
      
      useCommandStore.getState().updateCommandStatus(request.id, response.status);
      useCommandStore.getState().setResponse(response);
      
      logger.info('COMMAND_EXECUTION', `Executed: ${request.action} status: ${response.status} duration: ${response.duration}ms`);
    } catch (error: any) {
      const duration = Date.now() - start;
      const response: CommandResponse = {
        commandId: request.id,
        status: CommandStatus.FAILED,
        message: error.message,
        duration
      };
      useCommandStore.getState().updateCommandStatus(request.id, CommandStatus.FAILED);
      useCommandStore.getState().setResponse(response);
      logger.error('COMMAND_EXECUTION', `Execution failed: ${error.message}`);
    } finally {
      this.processing = false;
      this.process();
    }
  }
}

export const commandQueue = new CommandExecutionQueue();
