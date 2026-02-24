import { delay } from '@common/helper';
import { ProxyEntity, ProxyStatus } from '@domain/entities/proxy.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ProxyRepository {
  proxies: ProxyEntity[] = []
  constructor(
    @InjectRepository(ProxyEntity)
    private repo: Repository<ProxyEntity>,
  ) { }

  findOne(id: number) {
    return this.repo.findOne({
      where: {
        id,
      },
    });
  }

  async getRandomProxy() {
    const proxies = await this.repo.find({
      where: {
        status: ProxyStatus.ACTIVE,
        // isFbBlock: false
      }
    })
    if (proxies.length === 0) {
      await delay(5000)
      return this.getRandomProxy()
    }
    const randomIndex = Math.floor(Math.random() * this.proxies?.length);
    const randomProxy = proxies[randomIndex];

    return randomProxy
  }

  updateProxyFbBlock(proxy: ProxyEntity) {
    return this.repo.update(proxy.id, { isFbBlock: true });
  }

  updateProxyDie(proxy: ProxyEntity, errorCode?: string) {
    return this.repo.update(proxy.id, { status: ProxyStatus.IN_ACTIVE });
  }

  updateProxyByProxyValue(proxy: Partial<ProxyEntity>) {
    return this.repo
      .createQueryBuilder()
      .update('proxy')
      .set({
        status: proxy.status
      })
      .where('proxyAddress = :proxy', { proxy: proxy.proxyAddress })
      .execute();
  }
}
