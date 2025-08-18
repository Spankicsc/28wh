interface CacheItem<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export class CacheService {
  private cache = new Map<string, CacheItem<any>>();
  private readonly defaultTtl = 5 * 60 * 1000; // 5 minutes

  set<T>(key: string, data: T, ttl: number = this.defaultTtl): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }

    const isExpired = (Date.now() - item.timestamp) > item.ttl;
    
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    return item.data as T;
  }

  has(key: string): boolean {
    const item = this.cache.get(key);
    
    if (!item) {
      return false;
    }

    const isExpired = (Date.now() - item.timestamp) > item.ttl;
    
    if (isExpired) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  // RSS-specific cache methods
  async getOrSet<T>(
    key: string, 
    fetchFunction: () => Promise<T>, 
    ttl: number = this.defaultTtl
  ): Promise<T> {
    const cached = this.get<T>(key);
    
    if (cached !== null) {
      console.log(`Cache hit for key: ${key}`);
      return cached;
    }

    console.log(`Cache miss for key: ${key}, fetching fresh data`);
    const freshData = await fetchFunction();
    this.set(key, freshData, ttl);
    return freshData;
  }

  // Get cache statistics
  getStats(): {
    totalItems: number;
    activeItems: number;
    expiredItems: number;
  } {
    const now = Date.now();
    let activeItems = 0;
    let expiredItems = 0;

    for (const [key, item] of this.cache.entries()) {
      const isExpired = (now - item.timestamp) > item.ttl;
      
      if (isExpired) {
        expiredItems++;
        this.cache.delete(key); // Clean up expired items
      } else {
        activeItems++;
      }
    }

    return {
      totalItems: this.cache.size,
      activeItems,
      expiredItems
    };
  }

  // Clean expired items
  cleanExpired(): number {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, item] of this.cache.entries()) {
      const isExpired = (now - item.timestamp) > item.ttl;
      
      if (isExpired) {
        this.cache.delete(key);
        cleaned++;
      }
    }

    return cleaned;
  }
}

export const cacheService = new CacheService();

// Clean expired items every 10 minutes
setInterval(() => {
  const cleaned = cacheService.cleanExpired();
  if (cleaned > 0) {
    console.log(`Cleaned ${cleaned} expired cache items`);
  }
}, 10 * 60 * 1000);