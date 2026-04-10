import { changeCookiesFb, extractPhoneNumber, formatCookies, getHttpAgent, handleDataComment } from '@common/helper';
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
import fetch from 'node-fetch';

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
  private encodePostId(postId: string): string {
    return Buffer.from(`feedback:${postId}`, 'utf8').toString('base64');
  }

  /** Core: gọi API Graph */
  private async fetchComments(postId: string, token: TokenEntity, proxy: any) {
    const encodedPostId = this.encodePostId(postId);
    const httpsAgent = getHttpAgent(proxy);
    const cookies = changeCookiesFb(token.cookie);

    try {
      const res = await fetch("https://www.facebook.com/api/graphql/", {
        agent: httpsAgent,
        "headers": {
          "accept": "*/*",
          "accept-language": "en-US,en;q=0.9",
          "content-type": "application/x-www-form-urlencoded",
          "priority": "u=1, i",
          "sec-ch-prefers-color-scheme": "light",
          "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
          "sec-ch-ua-full-version-list": "\"Not(A:Brand\";v=\"8.0.0.0\", \"Chromium\";v=\"144.0.7559.110\", \"Google Chrome\";v=\"144.0.7559.110\"",
          "sec-ch-ua-mobile": "?0",
          "sec-ch-ua-model": "\"\"",
          "sec-ch-ua-platform": "\"macOS\"",
          "sec-ch-ua-platform-version": "\"26.0.1\"",
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-origin",
          "x-asbd-id": "359341",
          "x-fb-friendly-name": "CommentListComponentsRootQuery",
          "x-fb-lsd": "bKNcTBgb9dkuyLyRRajjJE",
          "cookie": formatCookies(cookies),
        },
        "body": `av=100051999244276&__aaid=0&__user=100051999244276&__a=1&__req=r&__hs=20488.HYP%3Acomet_pkg.2.1...0&dpr=2&__ccg=EXCELLENT&__rev=1032910182&__s=1c909a%3A0xts19%3A1xv4a8&__hsi=7603051864183691964&__dyn=7xeUjGU5a5Q1ryaxG4Vp41twWwIxu13wFwhUKbgS3q2ibwyzE2qwJyE24wJwkEkwUx60GE5O0BU2_CxS320qafwwwto886C11wBz83WwgEcEhwGxu782lwv89kbxS1FwIwNwoE4G17yovwRwlE-U2exi4UaEW2G1jwUBwJK14xm3y3aexfxmu3W3y261eBx_wHwfC2-awLyESE7i3C22390bS16xi4UK2K2WEjxK2B08-269wkopg6C13xecwBwWzUlwEKufxamEbbxG1fBG2-0P8461wweW2K3abxG6E2Uw&__csr=gpNA6D5Y4kan5Yp5l4lsp4gzn98DFihchFEAOAq9vehbYkySBkHEAoZv4v8hrjiCWnFagwzGTSYljViaRoxyWGmavhp4FVV94Zp9WHZJprGAl2WGG-9iVaACWyXDAVbACCzoWih3i6x52da8KKqiha9UKmiVZ6GQUCiaxvhEKcx24pu9y_By8C6EvAyogzUmGagmwRF1S3a4Gx2bV8twFy4bxyu2mVUlgiwMxm7bzU-290ZG2y3l1u9DUizEjwwxami58mx-lpEuAwEDwo9UlwSxm6EG3eaxZobUmx-0wU4iE4C4E9U7a3iE1AoHxe582bzE-58y2m5U7q0FQ0EE5l7Dw8G0CU4e14y99t4V86C2u7UOE3Gwm82bxi1ixqdSU1Vo1k8b81bo463K0Ee1aG05Am01dPwr80p-w2740e6SK00V785a2m09jwagU2xw2gGw25k09Bo11pQ3O1po1Ko0nbwiomwoFi01he03qq0l4E0Ou0pZ04a8q9w0iOE0D20Ez02aE0YN04rwqU08g81T8OcDo1wk07BQ10Awb_gS&__hsdp=gk86owZi2A95EGcxiGF12j3y4Iiiy8yIqxaiaxGC2i32O8ycgy1gioZ8GEN3cxCGFEiwwgRFEgyA69ekQjfczq2cOxoeh5gpTaz2sp137MXgx6P-y4h4ibjODgLQZd1eHEEwHRc8p-8kXsDexV4TGA8ykuykFRVmkGgxEida8F14mgwCa-HGvDAm4WQh44rey42cgjGk4reB5A8tlrbreuJSchGassjiPqKydk9yBDjVGjGEhGuF-d86S9AKiINEmhVH_zz1h2KA9CxfzB2wh2NUC8CailkKh12pemrx2A8c4UV2oEGiyVQuqa8py4VQXaFqiHy9GiyWGSSqFPzoDiVArcijcje68GazoN193k5Upm4ogijiows4onF44AzVS3h14Mlxu6oH44yEW4FEWLHioG15AiaE5OcDDx2FEuKES1gyUkyC9gS68N1KcfCQz0NyUtgTx-fgeFoG0Aoe8px-15z84ByVosUf8S6U9U7C3a4osx61Rg7C12wNxaq2-i4U35w52EK0HE5PwtUhwgo3OdU4qm3C5U6eaWU4y0P81bXwdm0Goiwe217xy0z8W0aQxa1hwgU7C0pK08Iw1120gm0x80KG0Eo1JVE0wG0ie5E2Aw4SwBw6EU4u0vu0Jo0zm3e0mC2S0rC0_82owtE0C60Ho1TU3Kwfe1Xwvoqw298&__hblp=1C1eyU98rwywpU9C7VQ0H8iwjoC12-4E412E6u0KU9FEG0WU5G1twnEOq2u2e0na1hDx2cx6Egz8iwCwGyUTz8bu9w9S2a2q0yod8d41vxe0SU4u2-0TUN0IK0WFoG220GoowpEO19gixO3WbxS2u1VgaQC4osw6Rw8i1zU6u0UVU2Cwne1Twbm0A5U4G3-5U0My0kC0yU2sxy1Jxi9zE11U626o3DwiUgxu1qwyw5CwaW0wEaE18o5O0R80GO0zF9E2cwr87ybO0vU0Cm0Eo1JVE26w63w4zxq0F87a0MU9odoc85O7u1bwtLwhUbE1jE5S6U2cwEwa-cxG3G0Bo2cwPwdm13wjUbo1IFE2KBwCyomw9y1Sw8G0mi2a12yU6a1aw7vweW3W1zwlE7leUbF88qxK9x119160vS390&__sjsp=gk86owZi2A95EGcxiBA49ce8iN9a8yaNG4F8z6Go98cb8y8xy8518wJ8GIxjdDqGCAyE84djj48F1yjBcx4LcDmwzcEm2sBPFgpTaz2uxc4cv3K9hFduh4h4ibAODgKiaxiHEwAxddxm8iS9uErAGl28C8GhauKnBSA8q4ziz8866qCx6h1Km1PKEOgwTw9G69Ufo6S3909m2u12wQgd8p8py83EwaN04HwaG0ii22aoowgEMU6Z3u2Z07Xw4JweB0&__comet_req=15&fb_dtsg=NAfuy5zF1xi-Ww9BxK3yqHPmrSzi5eCu-2d9uqqzpxG9J8vIlGNQ-CQ%3A45%3A1770220322&jazoest=25535&lsd=bKNcTBgb9dkuyLyRRajjJE&__spin_r=1032910182&__spin_b=trunk&__spin_t=1770223459&__crn=comet.fbweb.CometTahoeRoute&fb_api_caller_class=RelayModern&fb_api_req_friendly_name=CommentListComponentsRootQuery&server_timestamps=true&variables=%7B%22commentsIntentToken%22%3A%22REVERSE_CHRONOLOGICAL_UNFILTERED_INTENT_V1%22%2C%22feedLocation%22%3A%22TAHOE%22%2C%22feedbackSource%22%3A41%2C%22focusCommentID%22%3Anull%2C%22scale%22%3A2%2C%22useDefaultActor%22%3Afalse%2C%22id%22%3A%22${encodedPostId}%22%2C%22__relay_internal__pv__CometUFICommentAvatarStickerAnimatedImagerelayprovider%22%3Afalse%2C%22__relay_internal__pv__IsWorkUserrelayprovider%22%3Afalse%7D&doc_id=26007359805527494`,
        "method": "POST"
      });
      const text = await res.text()
      
      const result = this.parseEdges(text);
      const end = Date.now();

      return result
    } catch (error) {
      // console.log(error)
      return []; 
    }
  }

  private parseEdges(raw: any) {
    if (!raw) return null;

    const getEdges = (data: any) =>
      data?.node
        ?.comment_rendering_instance_for_feed_location
        ?.comments?.edges;

    // Khi FB trả về dạng JSON object
    let edges = getEdges(raw);

    if (Array.isArray(edges)) return edges;

    // Khi trả về text/plain → parse thủ công
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw.trim().split('\n')[0]);

        edges = parsed.data?.node?.comment_rendering_instance_for_feed_location
        ?.comments?.edges
        return Array.isArray(edges) ? edges : null;
      } catch {
        return null;
      }
    }

    return null;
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

    // if (code === 190) {
    //   await this.tokenRepository.updateStatusToken(token, TokenStatus.DIE);
    // }

    // if (error?.response?.status === 400) {
    //   if (code === 368) await this.tokenRepository.updateStatusToken(token, TokenStatus.LIMIT);
    //   if (code === 190 || code === 10) await this.tokenRepository.updateStatusToken(token, TokenStatus.DIE);
    // }
  }

  /** Lấy nhiều comment */
  async getManyComments(postId: string) {
    const token = await this.tokenRepository.getTokenCrawCmtActiveFromDb();
    if (!token) return null;

    const dataRedis = await this.redisService.get(LoadResource.PROXY_CMT)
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
      const edges = await this.fetchComments(postId, token, proxy);
      if (!edges || edges.length === 0) return [];
          return edges.map(e => handleDataComment(e)).filter(Boolean);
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
