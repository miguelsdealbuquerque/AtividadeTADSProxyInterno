import { RequestCommand } from './command';
import { serviceClient } from './client';

export type ProxyResult = {
  data: any;
  fromCache: boolean;
};

// This interface defines the contract for our proxy services.
export interface IProxyService {
  execute(command: RequestCommand): Promise<ProxyResult>;
}

// This is the core service that performs the actual request.
export class ConcreteProxyService implements IProxyService {
  async execute(command: RequestCommand): Promise<ProxyResult> {
    console.log(`[ProxyService] Executing command for: ${command.url}`);
    // It uses the singleton ServiceClient to make the fetch call.
    const data = await serviceClient.fetch(command);
    return {
      data,
      fromCache: false,
    };
  }
}
