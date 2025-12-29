export declare enum CookieStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    LIMIT = "limit",
    DIE = "die"
}
export declare class CookieEntity {
    id: number;
    cookie: string;
    createdBy: number;
    token: string;
    status: CookieStatus;
}
