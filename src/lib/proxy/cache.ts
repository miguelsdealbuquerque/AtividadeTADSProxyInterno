// Singleton Pattern: This module exports a single instance of the cache.
// When imported elsewhere, the same instance is always used.
class InMemoryCache {
  private cache: Map<string, { data: any; timestamp: number }>;
  private ttl: number; // Time to live in milliseconds

  constructor(ttl = 5 * 60 * 1000) { // Default 5 minutes TTL
    this.cache = new Map();
    this.ttl = ttl;
    console.log("Cache Singleton Instantiated");
  }

  get(key: string): any | undefined {
    const entry = this.cache.get(key);
    if (!entry) {
      return undefined;
    }

    const isExpired = (Date.now() - entry.timestamp) > this.ttl;
    if (isExpired) {
      this.cache.delete(key);
      return undefined;
    }

    return entry.data;
  }

  set(key: string, value: any): void {
    const entry = {
      data: value,
      timestamp: Date.now(),
    };
    this.cache.set(key, entry);
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }
  
  clear(): void {
    this.cache.clear();
  }
}

export const proxyCache = new InMemoryCache();
