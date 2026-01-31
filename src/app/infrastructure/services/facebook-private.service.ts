import { changeCookiesFb, extractPhoneNumber, formatCookies } from '@common/helper';
import { TokenEntity, TokenStatus } from '@domain/entities/token.entity';
import { RedisService } from '@infrastructure/common/redis/redis.service';
import { ProxyRepository } from '@infrastructure/repositories/proxy-repository';
import { TokenRepository } from '@infrastructure/repositories/token-repository';
import { LoadResource } from '@infrastructure/service.i';
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import * as dayjs from 'dayjs';
import * as utc from 'dayjs/plugin/utc';
import { firstValueFrom } from 'rxjs';

dayjs.extend(utc);

@Injectable()
export class FacebookPrivateService {
  constructor(
    private readonly httpService: HttpService,
    private readonly tokenRepository: TokenRepository,
    private readonly proxyRepository: ProxyRepository,
    public redisService: RedisService
  ) {
  }

  /** Core: gọi API Graph */
  private async fetchComments(postId: string, token: TokenEntity, proxy: any) {
    // const httpsAgent = getHttpAgent(proxy);
    const cookies = changeCookiesFb(token.cookie);

    const headers = {
      'authority': 'graph.facebook.com',
      'sec-ch-ua': '" Not A;Brand";v="99", "Chromium";v="99", "Opera";v="85"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': '"Windows"',
      'upgrade-insecure-requests': '1',
      'user-agent': "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.212 Safari/537.36",
      'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
      'sec-fetch-site': 'none',
      'sec-fetch-mode': 'navigate',
      'sec-fetch-user': '?1',
      'sec-fetch-dest': 'document',
      'accept-language': "en-US,en;q=0.9,vi;q=0.8",
      cookie: formatCookies(cookies),
    };

    const params = {
      order: "reverse_chronological",
      limit: "1",
      access_token: token.tokenValue,
      created_time: "created_time"
    };

    try {
      const res = await firstValueFrom(
        this.httpService.get(`https://graph.facebook.com/${postId}/comments`, {
          headers,
          // httpsAgent,
          params,
        }),
      );

      return res.data?.data || []; 
    } catch (error) {
      return []; 
    }
  }

  /** map dữ liệu comment */
  private mapCommentData(comment: any) {
    return {
      commentId: btoa(encodeURIComponent(`comment:${comment?.id}`)),
      userNameComment: comment?.from?.name,
      commentMessage: comment?.message,
      phoneNumber: extractPhoneNumber(comment?.message),
      userIdComment: comment?.from?.id,
      commentCreatedAt: dayjs(comment?.created_time).utc().format('YYYY-MM-DD HH:mm:ss')
    };
  }

  /** Xử lý lỗi token/proxy */
  private async handleError(error: any, token: any, proxy: any, postId: string) {
    if ((error?.message as string)?.includes('Client network socket disconnected before secure TLS connection was established') ||
        (error?.message as string)?.includes('connect ECONNREFUSED') ||
        error?.status === 407 ||
        (error?.message as string)?.includes('connect EHOSTUNREACH') ||
        (error?.message as string)?.includes('Proxy connection ended before receiving CONNECT')) {
      await this.proxyRepository.updateProxyDie(proxy);
    }

    const code = error?.response?.data?.error?.code;
    const msg = error?.response?.data?.error?.message as string;

    if (code === 100 && msg?.includes('Unsupported get request. Object with ID')) {
        await this.proxyRepository.updateProxyDie(proxy);
    }

    if (code === 190) {
      await this.tokenRepository.updateStatusToken(token, TokenStatus.DIE);
    }

    if (error?.response?.status === 400) {
      if (code === 368) await this.tokenRepository.updateStatusToken(token, TokenStatus.LIMIT);
      if (code === 190 || code === 10) await this.tokenRepository.updateStatusToken(token, TokenStatus.DIE);
    }
  }

  /** Lấy nhiều comment */
  async getManyComments(postId: string) {
    const token = await this.tokenRepository.getTokenCrawCmtActiveFromDb();
    if (!token) return null;

    const dataRedis = await this.redisService.get(LoadResource.PROXY)
    let proxy = null
    if (dataRedis) {
      const proxies = JSON.parse(dataRedis)
      const randomIndex = Math.floor(Math.random() * proxies?.length);
      proxy = proxies[randomIndex];
    } else {
      proxy = await this.proxyRepository.getRandomProxy();
    }

    if (!proxy) return null;

    try {
      const comments = await this.fetchComments(postId, token, proxy);
      return comments.map(c => this.mapCommentData(c));
    } catch (error) {
      await this.handleError(error, token, proxy, postId);
      return null;
    }
  }

  /** Lấy 1 comment */
  async getOneComment(postId: string) {
    const all = await this.getManyComments(postId);
    if (!all || all.length === 0) return null;
    return all[0];
  }
}
