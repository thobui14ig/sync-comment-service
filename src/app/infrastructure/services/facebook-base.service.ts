import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ProxyRepository } from '@infrastructure/repositories/proxy-repository';
import { getHttpAgent } from '@common/helper';

export abstract class FacebookBaseService {
  constructor(
    public httpService: HttpService,
    public proxyRepository: ProxyRepository,
  ) {}

  /** lấy proxy và httpsAgent */
  protected async getProxyAgent() {
    const proxy = await this.proxyRepository.getRandomProxy();
    if (!proxy) return null;
    const httpsAgent = getHttpAgent(proxy);
    return { proxy, httpsAgent };
  }

  /** Wrapper request POST */
  protected async postRequest(url: string, body: any, headers: any, httpsAgent: any) {
    return firstValueFrom(
      this.httpService.post(url, body, { headers, httpsAgent })
    );
  }

  /** Wrapper request GET */
  protected async getRequest(url: string, params: any, headers: any, httpsAgent: any) {
    return firstValueFrom(
      this.httpService.get(url, { params, headers, httpsAgent })
    );
  }
}
