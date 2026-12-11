import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { getHttpAgent } from '@common/helper';
import { RedisService } from '@infrastructure/common/redis/redis.service';
import { LoadResource } from '@infrastructure/service.i';
import fetch from 'node-fetch';

export abstract class FacebookBaseService {
  constructor(
    public httpService: HttpService,
    public redisService: RedisService
  ) {}

  /** lấy proxy và httpsAgent */
  protected async getProxyAgent() {
    const dataRedis = await this.redisService.get(LoadResource.PROXY_CMT)
    let proxy = null
    if (dataRedis) {
      const proxies = JSON.parse(dataRedis)
      const randomIndex = Math.floor(Math.random() * proxies?.length);
      proxy = proxies[randomIndex];
    } else {
      proxy = []
    }

    if (!proxy) return null;
    const httpsAgent = getHttpAgent(proxy);
    return { proxy, httpsAgent };
  }

  /** Wrapper request POST */
  protected async postRequest(id: string, httpsAgent: any) {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      // console.log('ABORT REQUEST');
      controller.abort();
    }, 10000);

    try {
      const variables = {
        "commentsIntentToken": "RECENT_ACTIVITY_INTENT_V1",
        commentsAfterCount: -1,
        commentsAfterCursor: null,
        commentsBeforeCount: null,
        commentsBeforeCursor: null,
        feedLocation: "GROUP_PERMALINK",
        focusCommentID: null,
        scale: 2,
        targetDialect: null,
        useDefaultActor: false,
        id: id,
        __relay_internal__pv__CometUFICommentAutoTranslationTyperelayprovider:
          "AUTO_TRANSLATE",
        __relay_internal__pv__IsWorkUserrelayprovider: false,
        __relay_internal__pv__CometUFICommentAvatarStickerAnimatedImagerelayprovider: false,
        __relay_internal__pv__CometUFICommentActionLinksRewriteEnabledrelayprovider: false,
        __relay_internal__pv__CometUFICommentActionLinkStableIDsrelayprovider: false,
        __relay_internal__pv__ShowWorkplaceAgentAttributionrelayprovider: false,
      };

      const body: Record<string, string> = {
        av: "0",
        __aaid: "0",
        __user: "0",
        __a: "1",
        __req: "y",
        __hs: "20798.HYP:comet_loggedout_pkg.2.1...0",
        dpr: "2",
        __ccg: "EXCELLENT",
        __rev: "1058544755",
        __s: "ctx62g:9nidj4:x23k4z",
        __hsi: "7718017229056154066",
        __dyn:
          "7xe6E5q5U5O8G6EjBAg5S1Dxu13wsongS3q2ibwNw9G2Saw8i2S1DwUx60gu0luq1ew6ywMwto2awgo9oO0-E4a3a4oaEd86a3a1YwBgao6C1uwoE2iyo5m1mzXw8W58jwGzE2ZwJK14xm3y1lUlDw-waCm260lmawLyES1TwmEcU2ZwhEkxe3u2WEbUak0KU566E6C13Gfwrd6hEhK2O5UnigaUuwm8bU3cwgohw5yw228qwRyGw9_gCmE5m",
        __csr:
          "gLVAPNZgOG5C489ikwaQT9nlNRZkbG8iiEDq9l9i9ltyGVbaFdqW9jWGiuqEyCRJ5ny397Jeq8OVuxjn5boOVfLlbA-cK9Djxq68y59EhVp8PJ7CACCGAVrCG9Bx6kCqA8KamEjyF8LBAGHyXBAii-UWEjy8Wu6ppVp9Bz8S9CypEhwEAUgFUjxe2um5o2cAQ1xw8ZwhU0Ni0ZUao2qwnA5FE1o8e8eU9o5S1gDg4WEC066E0Fy03bx0m80Sh0YwyQi0wo17Xw3TE13US1Gw1ta0sW089w5gwxx-K0m-0k6i0tC0Ho39w6Jw2gS7Fokg9A5Ubom4w4jw09Ul0095G7o19A0m6dOw20o21w0zPo0nAg7a0YEcO0qo7O4Eow4Twfm095wee0A82jwyw6BwkU2hy30C80b3g13o168AIE2FwvUC1VwYo2DwXyU1Wo0p9wca6U1XES4o4Fw1d60k2cm05m87K17x60d2wa105iw6bc0sGE14E17EW04ZE08RFo-0gB0GwOw42g5ufVF48g6u0bmw2181Ep81ubAc1txR04yAAAw14Wdwv2w5B80HV8988vwpo7h00CBg4qqS04r81nE",
        __hsdp:
          "geR41bni3kd935s4i3sv9E7zMhiOZ4oy52Fum9oj41akB2ODhHip24hmhiDgj8q7WbkHC8RpREMzcm7ukO12kwb8og2owokt08a2V0rZ0Xwcem0wE468GpxegMUgdg2KwBwP5wzgb81940z82PxK0iO1gwmEiwiE9oeE0Ai1jw3gU6q1YxG5E0mkw2587i0IE4-1owaq3S2u6ocU983fAwdC0rEwcUswj8uwq80B92o8E7y0JU6y0BE1iU",
        __hblp:
          "0di1mx1o6CbxuaDg88cFk1pxau2a6Esyobod8bEfU1gEaoix10aW0MVo4K3q2a58C8G8woo2fwBwXwCwIw5iwj8iz889u1ZUpx20D8GU721fwmEiwiEkx23G2S0YU5q11wdS0hm5U1iE3awpE7O6Emw5cw6KzU0Ce0DE6K3e1axm21190wwBxO1Qyotzo8o529w6RwYx22iew9q2W0z8iz98S4FEbU1po5K786iq1EwlEdE1PU8E7rwbu1Ewb20AUaF7g6yqi",
        __sjsp:
          "geR42QhbHii8bOMI55s4i3sv8g7zMhi8Lh68xgGgjoj41akwqhHgAwikEy4S2EJi2Shmt4c3V0IwIwba1xhQ0m6",
        __comet_req: "15",
        lsd: "AdQz0Kty2RDziFxqIQ3qxmYVMBg",
        jazoest: "22426",
        __spin_r: "1058544755",
        __spin_b: "trunk",
        __spin_t: "1796990919",
        __crn: "comet.fbweb.CometGroupLoggedOutPermalinkRoute",
        fb_api_caller_class: "RelayModern",
        fb_api_req_friendly_name: "CommentsListComponentsPaginationQuery",
        server_timestamps: "true",
        variables: JSON.stringify(variables),
        doc_id: "28308743072135464",
      };

      const response = await fetch("https://www.facebook.com/api/graphql/", {
        agent: httpsAgent,
        headers: {
          accept: "*/*",
          "accept-language": "en-US,en;q=0.9",
          "content-type": "application/x-www-form-urlencoded",
          priority: "u=1, i",
          "x-asbd-id": "359341",
          "x-fb-entry-nonce": "EXntdlJR",
          "x-fb-friendly-name": "CommentsListComponentsPaginationQuery",
          "x-fb-lsd": "AdQz0Kty2RDziFxqIQ3qxmYVMBg",
          "x-fb-navigation-chain":
            "GroupsCometLoggedOutPermalinkRoot.react,comet.group.permalink,via_cold_start,1796990919890,50609,,,",

        },
        body: new URLSearchParams(body),
        method: "POST",
      });
      const a = (await response.json()) as any;
      return a as any;
    } catch (error) {
      console.log(66666, error);
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  /** Wrapper request GET */
  // protected async getRequest(url: string, params: any, headers: any, httpsAgent: any) {
  //   return firstValueFrom(
  //     this.httpService.get(url, { params, headers, httpsAgent })
  //   );
  // }
}
