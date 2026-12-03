import Redis from 'ioredis';
import { logger } from './logger.js';

const memoryStore = new Map();
let redisClient = null;
let redisAvailable = false;

const metrics = {
  hits: 0,
  misses: 0,
  sets: 0,
  invalidations: 0,
  strategy: 'cache-aside',
};

export const initCache = async () => {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    logger.info('REDIS_URL not set; using in-memory fallback cache (cache-aside strategy)');
    return;
  }

  try {
    redisClient = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
      retryStrategy: () => null,
    });

    redisClient.on('error', (err) => {
      if (redisAvailable) {
        logger.warn('Redis connection lost; switching to in-memory cache fallback', { error: err.message });
      }
      redisAvailable = false;
    });

    redisClient.on('ready', () => {
      redisAvailable = true;
      logger.info('Connected to Redis cache', { redisUrl });
    });

    await redisClient.connect();
    redisAvailable = true;
  } catch (err) {
    redisAvailable = false;
    logger.warn('Redis unavailable; using in-memory cache fallback', { error: err.message });
  }
};

export const getCache = async (key) => {
  if (redisAvailable && redisClient) {
    try {
      const raw = await redisClient.get(key);
      if (raw !== null) {
        metrics.hits += 1;
        return JSON.parse(raw);
      }
      metrics.misses += 1;
      return null;
    } catch {
      redisAvailable = false;
    }
  }

  const entry = memoryStore.get(key);
  if (!entry) {
    metrics.misses += 1;
    return null;
  }

  if (Date.now() > entry.expiresAt) {
    memoryStore.delete(key);
    metrics.misses += 1;
    return null;
  }

  metrics.hits += 1;
  return entry.value;
};

export const setCache = async (key, value, ttlSeconds = 60) => {
  metrics.sets += 1;
  if (redisAvailable && redisClient) {
    try {
      await redisClient.set(key, JSON.stringify(value), 'EX', ttlSeconds);
      return;
    } catch {
      redisAvailable = false;
    }
  }

  memoryStore.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
};

export const invalidateCachePattern = async (prefix) => {
  metrics.invalidations += 1;
  if (redisAvailable && redisClient) {
    try {
      const keys = await redisClient.keys(`${prefix}*`);
      if (keys.length > 0) {
        await redisClient.del(...keys);
      }
    } catch {
      redisAvailable = false;
    }
  }

  for (const key of memoryStore.keys()) {
    if (key.startsWith(prefix)) {
      memoryStore.delete(key);
    }
  }
};

export const cacheAside = async (key, ttlSeconds, fetchFn) => {
  const cached = await getCache(key);
  if (cached !== null) {
    return { data: cached, cacheStatus: 'HIT' };
  }

  const freshData = await fetchFn();
  await setCache(key, freshData, ttlSeconds);
  return { data: freshData, cacheStatus: 'MISS' };
};

export const getCacheStats = () => ({
  provider: redisAvailable ? 'redis' : 'memory-fallback',
  redisConnected: redisAvailable,
  strategy: metrics.strategy,
  hits: metrics.hits,
  misses: metrics.misses,
  sets: metrics.sets,
  invalidations: metrics.invalidations,
  memoryKeys: memoryStore.size,
});

export const closeCache = async () => {
  if (redisClient) {
    try {
      await redisClient.quit();
    } catch {
      // ignore close errors during shutdown
    }
  }
};
