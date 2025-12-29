import Redis from 'ioredis';
export declare class RedisService {
    private readonly redis;
    constructor(redis: Redis);
    checkAndUpdateKey(newKey: string): Promise<boolean>;
    SLAVEOF(): Promise<void>;
    clearAll(): Promise<void>;
    rpush(key: string, body: any): Promise<number>;
    llen(key: string): Promise<number>;
    lrange(key: string): Promise<string[]>;
    ltrim(key: string): Promise<"OK">;
    setNx(key: string, second: number): Promise<boolean>;
    get(key: string): Promise<string>;
}
