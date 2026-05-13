import { changeCookiesFb, extractPhoneNumber, formatCookies, getHttpAgent, handleDataComment } from '@common/helper';
import { TokenEntity, TokenStatus } from '@domain/entities/token.entity';
import { RedisService } from '@infrastructure/common/redis/redis.service';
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
    public redisService: RedisService
  ) {
  }
  private encodePostId(postId: string): string {
    return Buffer.from(`feedback:${postId}`, 'utf8').toString('base64');
  }

  /** Core: gọi API Graph */
  private async fetchComments(postId: string) {
    const encodedPostId = this.encodePostId(postId);
    const cookie = await this.getCookie()
    if (!cookie) return null
    const cookies = changeCookiesFb(cookie.cookie);

    const res = await fetch("https://www.facebook.com/api/graphql/", {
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
       "body": `av=${cookie.fbId}&__aaid=0&__user=${cookie.fbId}&__a=1&__req=14&__hs=20586.HYP%3Acomet_pkg.2.1...0&dpr=2&__ccg=EXCELLENT&__rev=1039410630&__s=yu3vss%3An89ncq%3A06sc77&__hsi=7639407688590675629&__dyn=7xeUjGU5a5Q1ryaxG4Vp41twWwIxu13wFwhUKbgS3q2ibwNw9G2Saw8i2S1DwUx60GE5O0BU2_CxS320qa321Rwwwqo462mcwfG12wOx62G5Usw9m1YwBgK7o6C1uwoE4G17yovwRwlE-U2exi4UaEW2G1jwUBwJK14xm3y3aexfxmu3W3rwxwjFovUaU3VwLyEbUGdG1QwVwwwOg2ZwhEkxebwHwKG4UrwFg2fwxyo566k1FwgUjz89oeE-5oabDzUiBG2OUqwlqwLwlE7m11wo83KwHwOyUqxG0K83jxG3maw&__csr=gkg84bjE5GN4dh4n7lW7TFgB4iOcQhFOiQB_OTWRFlsBsBhiKyR_thBHt9l9ibEIh8ZpWYylpkSqV9lLGhdaUKHXDUG9JiKuqBAh4FQXKpeahECF4hqAyS-nLjAF6gZu9UyiIJpoDy9F9WXJBxiUW4lrBgymfK4ESbhomx6iiApQFrDBDy62Rp8S7prS4Ap1N6z8hG9Kt0xABgOjwywKzUmyogwgebh8pwmVAK2a2iuiaG36m3WqboaUnyXwAxejAAwKCyorx29zUG7AEgwXzWxmm3qu5Hxuex6u9wbC48mwCy8kLG3m4agS5Uy5UhG1sDzoO3e12zKcyEvxeE4aewNwCwyxm2u0IVo529Cw9q1ew4kway08lDwdG1nw5lwe60Ooiwbm3Lc2Gdz80UO01bjw7gw3WECAl07FwcNzE0rBz405IE0C8M03q_wIN80Tm9wZG5Q6Kdwb-6C0CE1gES9w50xq06RU0d8U2Tw1Je06vC04TUK0lCbzpS013gw1e-0bVw9S0Z8StwtoKdDo6q1GgjwfmcwlE4207K81pm0R81e86JwhEd86i7o089FUS0w4&__hsdp=gn85hADaxa8GazV4wAxjOaM-x8wmgOp5WaxO4AG8225A14iwm229Qz8qSQGh2dJEgx1OQgcWeJ11cv1h4HMWF0k6ljjPkAM-l6MwO2yEp94F8qyGWcAKAgWlKFhG9MzEuoGSF4jA8yCoS2qzByIHgy6Vy9xggCMN2y4BWQaVz5HeAxypjAPtoz5W33EyFehd4ggjyoiBQ4Hx2BVag8A7QaBUS2yy1iu5XeumbjJ7IUrwxgeUgDwu8UUa8poW5UryFohcuawXxzox1W7UUzBi8p0jXy9E9XKh2Ukwzgx1i7o4C0IECco4Gl0pEgx-2G08vgmwuU2B80MXXo6Giewkiw6Ow6rwno5-0NE3QAwn87u3abxWu09fwcq6E1ZU0kSw1FW0gS1lw8yU3ow11e05h820wnE1qE0Fm0gO223S0uu1FxK1yw32U4e1rwExy0eawaK0oiaw&__hblp=0xDwTgCN38dCwyyo2Bo8E3ZgzUc41uwVwrEggW15w8q489o2xxq786G1sU9A363S267pU8Uy5ocEC11xy1uwmE5G741Awdy2p16584e7o2Pzby7wGKmewiFEbENwEx27Vu2a2R0no1AUmwuA64587y0hK7V8W1ewoo2Ywl84m0vC1vwcq0Z98kwhU7u484Ot0nK_wmU2jxO1fwjEeoco7y6UqCwTxK2a1Rw43wRw2o81ao22wv8qwmE6-0BE0Km3K2u0UE158bE9E23w8C223i0ybwaC2W0J82Twgo1co1cE2NwPwoEmw4cA-0bezU721uwRw42wNBwh81PoaU4mayU24wYw-wwwZw6Wx26UC1vxK1yg1L81jp82qzoqxy0Co2KAw7mwpovx-0F83jwwKm7U8oGawDwuEswcmqbwfh0&__sjsp=glmwl2DaayaazV4wAzmYyIfEi8kggOp5WaxOPAG8225A14iwm26XBQzjfJaAgzrjaG47bh0PEWQ44NYcnmhESL3GA1gpldfcGjMWl6NowwEGd8yh0AmyeWt9by3dmeFiEwwwC5OCGaVmyCo54zgb41WVEGoE8E-7UqBwkQ2uAV84u0b_w47wm403zmbw&__comet_req=15&fb_dtsg=${cookie.fbDtsg}&jazoest=${cookie.jazoest}&lsd=H91uSNNg2X2nP6oGXpqUuu&__spin_r=1039410630&__spin_b=trunk&__spin_t=1778688209&__crn=comet.fbweb.CometFBVideoUnifiedRoute&fb_api_caller_class=RelayModern&fb_api_req_friendly_name=CommentListComponentsRootQuery&server_timestamps=true&variables=%7B%22commentsIntentToken%22%3A%22REVERSE_CHRONOLOGICAL_UNFILTERED_INTENT_V1%22%2C%22feedLocation%22%3A%22COMET_MEDIA_VIEWER%22%2C%22feedbackSource%22%3A65%2C%22focusCommentID%22%3Anull%2C%22scale%22%3A2%2C%22useDefaultActor%22%3Afalse%2C%22id%22%3A%22${encodedPostId}%22%2C%22__relay_internal__pv__CometUFICommentAutoTranslationTyperelayprovider%22%3A%22AUTO_TRANSLATE%22%2C%22__relay_internal__pv__CometUFICommentAvatarStickerAnimatedImagerelayprovider%22%3Afalse%2C%22__relay_internal__pv__CometUFICommentActionLinksRewriteEnabledrelayprovider%22%3Afalse%2C%22__relay_internal__pv__IsWorkUserrelayprovider%22%3Afalse%7D&doc_id=27028629270108409`,
      "method": "POST"
    });

    const text = await res.text()
    const result = this.parseEdges(text);


    return result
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

  protected async getCookie() {
    const dataRedis = await this.redisService.get(LoadResource.COOKIE)
    let cookie = null
    if (dataRedis) {
      const proxies = JSON.parse(dataRedis)
      const randomIndex = Math.floor(Math.random() * proxies?.length);
      cookie = proxies[randomIndex];
    } else {
      cookie = []
    }

    if (!cookie) return null;
    return cookie
  }

  /** Xử lý lỗi token/proxy */
  private async handleError(error: any, token: any, proxy: any, postId: string) {
    // if ((error?.message as string)?.includes('Client network socket disconnected before secure TLS connection was established') ||
    //     (error?.message as string)?.includes('connect ECONNREFUSED') ||
    //     error?.status === 407 ||
    //     (error?.message as string)?.includes('connect EHOSTUNREACH') ||
    //     (error?.message as string)?.includes('Proxy connection ended before receiving CONNECT')) {
    //   await this.proxyRepository.updateProxyDie(proxy);
    // }

    // const code = error?.response?.data?.error?.code;
    // const msg = error?.response?.data?.error?.message as string;

    // if (code === 100 && msg?.includes('Unsupported get request. Object with ID')) {
    //     await this.proxyRepository.updateProxyDie(proxy);
    // }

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
    try {
      const edges = await this.fetchComments(postId);
      if (!edges || edges.length === 0) return [];
          return edges.map(e => handleDataComment(e)).filter(Boolean);
    } catch (error) {
      // await this.handleError(error, token, postId);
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
