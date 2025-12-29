"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const common_1 = require("@nestjs/common");
const ioredis_1 = require("@nestjs-modules/ioredis");
const ioredis_2 = require("ioredis");
let RedisService = class RedisService {
    constructor(redis) {
        this.redis = redis;
    }
    async checkAndUpdateKey(newKey) {
        try {
            const [linkId, newDateStr] = newKey.split('_');
            const newDate = parseInt(newDateStr, 10);
            const lastTimestampStr = await this.redis.get(linkId);
            const lastTimestamp = lastTimestampStr ? parseInt(lastTimestampStr, 10) : null;
            if (lastTimestamp && newDate <= lastTimestamp) {
                return true;
            }
            await this.redis.set(linkId, newDate.toString());
            return false;
        }
        catch (error) {
            this.SLAVEOF();
            return false;
        }
    }
    async SLAVEOF() {
        await this.redis.call('SLAVEOF', ['NO', 'ONE']);
        return this.clearAll();
    }
    async clearAll() {
        await this.redis.flushall();
    }
    rpush(key, body) {
        return this.redis.rpush(key, JSON.stringify(body));
    }
    llen(key) {
        return this.redis.llen(key);
    }
    lrange(key) {
        return this.redis.lrange(key, 0, 199);
    }
    ltrim(key) {
        return this.redis.ltrim(key, 200, -1);
    }
    async setNx(key, second) {
        try {
            const result = await this.redis.set(key, '1', 'EX', second, 'NX');
            if (result === null) {
                return false;
            }
            return true;
        }
        catch (error) {
            return false;
        }
    }
    get(key) {
        return this.redis.get(key);
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, ioredis_1.InjectRedis)()),
    __metadata("design:paramtypes", [ioredis_2.default])
], RedisService);
//# sourceMappingURL=redis.service.js.map