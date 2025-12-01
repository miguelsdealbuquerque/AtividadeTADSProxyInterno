import { RequestCommand } from './command';
import { IProxyService, ProxyResult } from './service';
import { proxyCache } from './cache';

// Decorator Pattern: This class wraps an IProxyService to add caching functionality.
export class CachingProxyDecorator implements IProxyService {
  constructor(private wrappee: IProxyService) {}

  async execute(command: RequestCommand): Promise<ProxyResult> {
    // The decorator only applies to GET requests.
    if (command.method !== 'GET') {
      return this.wrappee.execute(command);
    }
    
    const cacheKey = command.getCacheKey();
    if (proxyCache.has(cacheKey)) {
      console.log(`[Cache] HIT for key: ${cacheKey}`);
      return {
        data: proxyCache.get(cacheKey),
        fromCache: true,
      };
    }

    console.log(`[Cache] MISS for key: ${cacheKey}`);
    const result = await this.wrappee.execute(command);
    
    // Store the successful result in the cache
    if (!result.fromCache) {
      proxyCache.set(cacheKey, result.data);
    }

    return result;
  }
}
