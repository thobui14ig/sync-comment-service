export declare enum TokenStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    LIMIT = "limit",
    DIE = "die"
}
export declare enum TokenType {
    EAADo1 = "EAADo1",
    EAAAAAY = "EAAAAAY"
}
export declare class TokenEntity {
    id: number;
    tokenValue: string;
    tokenValueV1: string;
    status: TokenStatus;
}
