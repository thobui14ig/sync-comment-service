import { HttpService } from '@nestjs/axios';
import { ProxyRepository } from '@infrastructure/repositories/proxy-repository';
import { RedisService } from '@infrastructure/common/redis/redis.service';
export declare abstract class FacebookBaseService {
    httpService: HttpService;
    proxyRepository: ProxyRepository;
    redisService: RedisService;
    constructor(httpService: HttpService, proxyRepository: ProxyRepository, redisService: RedisService);
    protected getProxyAgent(): Promise<{
        proxy: any;
        httpsAgent: import("https-proxy-agent").HttpsProxyAgent<string>;
    }>;
    protected postRequest(url: string, body: any, headers: any, httpsAgent: any): Promise<import("axios").AxiosResponse<any, any, {}>>;
    protected getRequest(url: string, params: any, headers: any, httpsAgent: any): Promise<import("axios").AxiosResponse<any, any, {}>>;
}
