import { TokenEntity, TokenHandle, TokenStatus } from '@domain/entities/token.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Not, Repository } from 'typeorm';

@Injectable()
export class TokenRepository {
  constructor(
    @InjectRepository(TokenEntity)
    private repo: Repository<TokenEntity>,
  ) { }

  async getTokenCrawCmtActiveFromDb(): Promise<TokenEntity> {
    return await this.repo.findOne({
      where: {
        status: In([TokenStatus.ACTIVE]),
        type: TokenHandle.CRAWL_CMT,
      }
    })
  }

  updateStatusToken(token: TokenEntity, status: TokenStatus) {
    return this.repo.save({ ...token, status })
  }

  updateTokenByTokenValue(token: Partial<TokenEntity>) {
    return this.repo
      .createQueryBuilder()
      .update('token')
      .set({
        status: token.status
      })
      .where('tokenValue = :token or tokenValueV1 = :token1', { token: token.tokenValue, token1: token.tokenValue })
      .execute();
  }
}
