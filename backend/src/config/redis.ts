import Redis from 'ioredis'
import * as env from './env.config'
import * as logger from '../utils/logger'

const isTest = env.CI || process.env.NODE_ENV === 'test'

// Keep a valid client object even when no Redis is configured. The rate limiter
// checks `REDIS_CONFIGURED` and skips Redis calls in that case, so requests never
// stall on placeholder hosts.
const redisUrl = env.REDIS_CONFIGURED ? env.REDIS_URL : 'redis://127.0.0.1:6379'

export const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: isTest ? 0 : 1,
  enableOfflineQueue: !isTest,
  enableReadyCheck: false,
  lazyConnect: true,
})

redis.on('connect', () => {
  logger.info('[Redis] Successfully connected to Redis server.')
})

redis.on('error', (err) => {
  if (!isTest) {
    logger.info('[Redis] Connection error (running without cache):', err.message)
  }
})

if (!env.REDIS_CONFIGURED && !isTest) {
  logger.info('[Redis] No Redis configured - rate limiting is disabled.')
}

export default redis
