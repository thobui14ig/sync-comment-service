import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ProxyRepository } from '@infrastructure/repositories/proxy-repository';
import { getHttpAgent } from '@common/helper';
import { RedisService } from '@infrastructure/common/redis/redis.service';
import { LoadResource } from '@infrastructure/service.i';

export abstract class FacebookBaseService {
  constructor(
    public httpService: HttpService,
    public proxyRepository: ProxyRepository,
    public redisService: RedisService
  ) {}

  /** lấy proxy và httpsAgent */
  protected async getProxyAgent() {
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
    const httpsAgent = getHttpAgent(proxy);
    return { proxy, httpsAgent };
  }

  /** Wrapper request POST */
  protected async postRequest(url: string, body: any, headers: any, httpsAgent: any) {
    return fetch("https://www.facebook.com/api/graphql/", {
        "headers": {
          "accept": "*/*",
          "accept-language": "en-US,en;q=0.9",
          "content-type": "application/x-www-form-urlencoded",
          "priority": "u=1, i",
          "sec-ch-prefers-color-scheme": "light",
          "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
          "sec-ch-ua-full-version-list": "\"Not(A:Brand\";v=\"8.0.0.0\", \"Chromium\";v=\"144.0.7559.133\", \"Google Chrome\";v=\"144.0.7559.133\"",
          "sec-ch-ua-mobile": "?0",
          "sec-ch-ua-model": "\"\"",
          "sec-ch-ua-platform": "\"macOS\"",
          "sec-ch-ua-platform-version": "\"26.0.1\"",
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-origin",
          "x-asbd-id": "359341",
          "x-fb-friendly-name": "CommentListComponentsRootQuery",
          "x-fb-lsd": "byeAQXYKnWBHhmL-l1afvo",
          "cookie": "sb=s99Qab9MKEYpU6mACBnWxl25; ps_l=1; ps_n=1; vpd=v1%3B844x390x3; datr=umqDaU-x78N6QlY_XU3VyKQJ; locale=vi_VN; pas=61586861332974%3AjqfZIaUUhP%2C100051999244276%3AdM7aobL2qW; wl_cbv=v2%3Bclient_version%3A3080%3Btimestamp%3A1770645123; dpr=2; c_user=100051999244276; fr=19OTAeACPz5BWchaZ.AWfT4jidOMy7yWY6zlR11mugQQEgMKwx91s0Q9B_PDZnTPdmoQA.Bpiefb..AAA.0.0.Bpiefb.AWeBiWkLHh6xKt5gpvY4UDpCgtw; xs=14%3AfOLnz3B1MfBpeQ%3A2%3A1770645466%3A-1%3A-1%3A%3AAcwtxPyKl2jzbzaRhb8B6wWLm1GtB2ICopAr2woXPg; wd=715x900; presence=C%7B%22t3%22%3A%5B%5D%2C%22utc3%22%3A1770645618796%2C%22v%22%3A1%7D",
          "Referer": "https://www.facebook.com/reel/1490895548653724"
        },
        "body": "av=100051999244276&__aaid=0&__user=100051999244276&__a=1&__req=y&__hs=20493.HYP%3Acomet_pkg.2.1...0&dpr=2&__ccg=EXCELLENT&__rev=1033130138&__s=gl8mc8%3Aqhgvu6%3Ahdn8ve&__hsi=7604865014565376573&__dyn=7xeUjGU5a5Q1ryaxG4Vp41twWwIxu13wFwhUKbgS3q2ibwNw9G2Saw8i2S1DwUx60GE5O0BU2_CxS320qa321Rwwwqo462mcwfG12wOx62G5Usw9m1YwBgK7o6C1uwoE4G17yovwRwlE-U2exi4UaEW2G1jwUBwJK14xm3y3aexfxmu3W3rwxwjFovUaU3VwLyEbUGdG1QwVwwwOg2ZwhEkxebwHwKG4UrwFg2fwxyo566k1fxC13xecwBwWzUlwEKufxamEbbxG1fBG2-0P8461wweW2K3abxG6E2Uw&__csr=guMogh8tfsbh6B4hcvf4l24JiiTicBH9sjbqOZsDn8OiaJIzPineCCylsAJvmWA8BmTHKiAWBRTlWnlHqQKlagzH-A7ly9uLRKKXWGqRhrKbWj-iVK-5GiiyHCKvyk4eUWVVVFRRGmiUmheFQjFa-EiKWhZ6Amm2Om8Xz8J16i9DgoAAzEnyoG8DyoKm5F8nyoSu3G9g-7EW3m8zSWGcxm7Upxq48nxO5Fu33h8ighwFx26pK222iunxyEiAAwKBx6iEaopG4bgmDwjU8ovzEmx6exp0gobUuxLxp0j9EeHzoaXxebx233wLK2ybDxi4EG13wNx21gxK32E2gwNxG0ld2UowHK0ZEbpUbo19U3mwk86O3-aw8254m4Uouq5po6Zd0FCDUK1nO0LwchwXwHyoNwBwPhVFEjioeE32xCE9U1bU04k22-9w11Bwl-13w6ZwNw44gxa8w2G87d03jA0wdkE03W4wd62y09vg4l28F38C0rq0h3w8Tg3jwbi0aKo4i9U3uwtC0ZU0oEw4fDg58w0j-w0zlw3IP0am0pBw2K85S0jXw1_-03RTAa1Nw41O04Gw3L60hG1HwXw0w2w48wjo8iw22k075oC0gGU2Zo11o&__hsdp=gk84Wcchn85jEFzEWuPAi24fEyhAD8yayEAGEgxYsqwi4ch8G1cCixav6FAC4Qxy48Gq4bGxN54JuCO5kgMD6igVaA5T4Ni741col152sdqoGgG4WaGraBh5EFqGUzEo9h7akxli496ZKrilPFcYaJkiiKGcyG8KlD8lN-XEGcecEXAoK5FlryqGbG9WEiyMjn13caC5GEB3HlAq9Jf47dBabXNx3iSKGhaAy5mQXDAlOaBgyUObVAlzboDh5GVQV5WUC68VcB4G9zUzik9xSxh1o9EAyyqAGihplgO4WSi4AsN42ieGohxgwwUoUB3aa5pVp-i8nvGpO29UpauVV8IFUg41GEG588E8UyivqVHyvydLEiFpkn45x3gogQNk6EboaE9Wx2Fkhy-OKEG2W2ifxmudyoSqqezo5y64ay84BDx6Vz0UCghCiAQQ4U6S0yUao5q13gepo5vUdoS0J87W3e0Go98fUK5XwDK0VE2Crl057U420Bo2bo4S1fK-U5m0BE1ho23wg8swlU2Rw7mwcq1KwBw8q2268mwt8cE1E80Pi4o0OO020y0T84-0RE4q0im08swVw3dE3owdy6o3Tw5rwu81nU3Swc-1Dw2q87i08qw6ewbC18w6Jw&__hblp=1y1kK2e7E8US0y69ghwcq1dz84a4Gwg4i2O3W0JUbUKcwey1_w9KmEdohw7iXxWqq11Ub8aUyq3mawi85S9wtEf8dUog4-3q0sN7w5ywj8e8bU4KawvFoiXxe2O-A3K0IQ1-wPwfm0ld0iE5G0l63S2-1dxO0SDg8-0yo0YO0kW0_UcUqwrES5U26xKh0q86y0qm7bwby0YE1pUhw9a0Uo2ql0hk1Fyo5SfxO08dwe60L81EU0EG3m1AyEdE4-0EawOwhE2cAw9e0D8G4oC2i0SU4GcwVxS7o6C1wz87e0hm0C8O0y84a1QxS2OeyopwUwKw8-0Zo6m2q1hw5hzo3SGaxycw9K1Dw920lK2Gi2S7o7i2K1AwmojwfS7o26xO19wlE2cDwrEmDgvy8lx24o1t829zU&__sjsp=gk84Wcchn85jEFzEWpjAi24fEyhAD8yayEAFh27NNG2O64ch8G1cCihi9YnFAC99Iox2aCx2WEAihhbnFIxlkHkYh6igBsIGgnsj4Isg4NCyMhgD3mCaAuz4FAFIGl4h2BGHyexoKr8oxFimA48x9fpF31GAi9Gz5K8Kp26lNNE8yx6pyUmBmfGEoAyExQ685-1iyVouod8Nay5gck5bxSu9geAS8weC6F89k1r8aa0cIwYw5Qo6ap1x7QQ0ta0C8eo0fUEmw&__comet_req=15&fb_dtsg=NAfsWsZ6VI88fjPYKnLnQlG8IvUng7OMXIu0S43WoAlCYOaJkRSTXuw%3A14%3A1770645466&jazoest=25453&lsd=byeAQXYKnWBHhmL-l1afvo&__spin_r=1033130138&__spin_b=trunk&__spin_t=1770645616&__crn=comet.fbweb.CometFBVideoUnifiedRoute&fb_api_caller_class=RelayModern&fb_api_req_friendly_name=CommentListComponentsRootQuery&server_timestamps=true&variables=%7B%22commentsIntentToken%22%3A%22REVERSE_CHRONOLOGICAL_UNFILTERED_INTENT_V1%22%2C%22feedLocation%22%3A%22COMET_MEDIA_VIEWER%22%2C%22feedbackSource%22%3A65%2C%22focusCommentID%22%3Anull%2C%22scale%22%3A2%2C%22useDefaultActor%22%3Afalse%2C%22id%22%3A%22ZmVlZGJhY2s6ODUzMjE4MzMwNDExMzU4%22%2C%22__relay_internal__pv__CometUFICommentAvatarStickerAnimatedImagerelayprovider%22%3Afalse%2C%22__relay_internal__pv__CometUFICommentActionLinksRewriteEnabledrelayprovider%22%3Afalse%2C%22__relay_internal__pv__IsWorkUserrelayprovider%22%3Afalse%7D&doc_id=25439688725733976",
        "method": "POST"
      });
  }

  /** Wrapper request GET */
  protected async getRequest(url: string, params: any, headers: any, httpsAgent: any) {
    return firstValueFrom(
      this.httpService.get(url, { params, headers, httpsAgent })
    );
  }
}
