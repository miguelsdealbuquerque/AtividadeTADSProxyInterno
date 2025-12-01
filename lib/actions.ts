'use server';

import { z } from 'zod';
import { RequestCommand } from '@/lib/proxy/command';
import { type IProxyService, ConcreteProxyService } from '@/lib/proxy/service';
import { CachingProxyDecorator } from '@/lib/proxy/decorator';

const requestSchema = z.object({
  url: z.string().url(),
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE']),
  headers: z.string().optional(),
  body: z.string().optional(),
  useCache: z.boolean(),
});

export type RequestData = z.infer<typeof requestSchema>;

export type ServerResponse = {
  status: 'success' | 'error' | 'cached';
  response: any;
  timestamp: string;
};

export async function processRequest(
  data: RequestData
): Promise<ServerResponse> {
  const validation = requestSchema.safeParse(data);
  if (!validation.success) {
    return {
      status: 'error',
      response: { message: 'Dados de entrada inválidos.', errors: validation.error.flatten() },
      timestamp: new Date().toISOString(),
    };
  }

  const { url, method, headers, body, useCache } = validation.data;

  try {
    const parsedHeaders = headers ? JSON.parse(headers) : {};
    
    // Command Pattern: The request is encapsulated into a command object.
    const command = new RequestCommand(
      url,
      method,
      parsedHeaders,
      body
    );

    // Decorator Pattern: We start with a concrete service.
    let proxyService: IProxyService = new ConcreteProxyService();
    
    // If caching is requested, we dynamically wrap our service with the Caching Decorator.
    if (useCache) {
      proxyService = new CachingProxyDecorator(proxyService);
    }
    
    const result = await proxyService.execute(command);

    return {
      status: result.fromCache ? 'cached' : 'success',
      response: result.data,
      timestamp: new Date().toISOString(),
    };

  } catch (error: any) {
    return {
      status: 'error',
      response: {
        message: error.message || 'Ocorreu um erro inesperado durante a requisição.',
        name: error.name,
      },
      timestamp: new Date().toISOString(),
    };
  }
}
