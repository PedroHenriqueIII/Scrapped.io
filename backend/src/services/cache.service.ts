import redis from 'redis';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

export interface CacheOptions {
  ttl?: number;
  prefix?: string;
}

export class CacheService {
  private client: redis.RedisClientType;
  private defaultTTL: number;
  private prefix: string;

  constructor() {
    this.defaultTTL = 3600;
    this.prefix = 'scrapped:';

    this.client = redis.createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
      database: parseInt(process.env.REDIS_DB || '0'),
    });

    this.client.on('error', (err) => console.error('Redis Client Error', err));
  }

  async connect() {
    if (!this.client.isOpen) {
      await this.client.connect();
    }
  }

  private generateKey(key: string, cacheType: string = 'response'): string {
    const keyHash = crypto.createHash('md5').update(key).digest('hex');
    return `${this.prefix}${cacheType}:${keyHash}`;
  }

  async get<T>(key: string, cacheType: string = 'response'): Promise<T | null> {
    try {
      const fullKey = this.generateKey(key, cacheType);
      const cached = await this.client.get(fullKey);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  async set<T>(
    key: string,
    data: T,
    options: CacheOptions = {}
  ): Promise<boolean> {
    try {
      const fullKey = this.generateKey(key, options.prefix || 'response');
      const ttl = options.ttl || this.defaultTTL;

      await this.client.setEx(fullKey, ttl, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  async delete(key: string, cacheType: string = 'response'): Promise<boolean> {
    try {
      const fullKey = this.generateKey(key, cacheType);
      const result = await this.client.del(fullKey);
      return result > 0;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  async clear(pattern: string = '*'): Promise<number> {
    try {
      const fullPattern = `${this.prefix}${pattern}`;
      const keys = await this.client.keys(fullPattern);
      if (keys.length > 0) {
        return await this.client.del(keys);
      }
      return 0;
    } catch (error) {
      console.error('Cache clear error:', error);
      return 0;
    }
  }

  async exists(key: string, cacheType: string = 'response'): Promise<boolean> {
    try {
      const fullKey = this.generateKey(key, cacheType);
      return (await this.client.exists(fullKey)) > 0;
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  }

  async disconnect() {
    if (this.client.isOpen) {
      await this.client.quit();
    }
  }
}

export const cacheService = new CacheService();