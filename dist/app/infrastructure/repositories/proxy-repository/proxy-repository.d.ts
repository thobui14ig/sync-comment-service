import { ProxyEntity } from '@domain/entities/proxy.entity';
import { Repository } from 'typeorm';
export declare class ProxyRepository {
    private repo;
    proxies: ProxyEntity[];
    constructor(repo: Repository<ProxyEntity>);
    findOne(id: number): Promise<ProxyEntity>;
    getRandomProxy(): any;
    updateProxyFbBlock(proxy: ProxyEntity): Promise<import("typeorm").UpdateResult>;
    updateProxyDie(proxy: ProxyEntity, errorCode?: string): Promise<import("typeorm").UpdateResult>;
    updateProxyByProxyValue(proxy: Partial<ProxyEntity>): Promise<import("typeorm").UpdateResult>;
}
