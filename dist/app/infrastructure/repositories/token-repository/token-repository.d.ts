import { TokenEntity, TokenStatus } from '@domain/entities/token.entity';
import { Repository } from 'typeorm';
export declare class TokenRepository {
    private repo;
    constructor(repo: Repository<TokenEntity>);
    getTokenCrawCmtActiveFromDb(): Promise<TokenEntity>;
    updateStatusToken(token: TokenEntity, status: TokenStatus): Promise<{
        status: TokenStatus;
        id: number;
        tokenValue: string;
        tokenValueV1: string;
    } & TokenEntity>;
    updateTokenByTokenValue(token: Partial<TokenEntity>): Promise<import("typeorm").UpdateResult>;
}
