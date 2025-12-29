export declare enum LEVEL {
    ADMIN = 1,
    USER = 0
}
export declare class UserEntity {
    id?: number;
    username: string;
    password: string;
    expiredAt: Date;
    linkLimit?: number;
    level?: LEVEL;
    createdAt: Date;
}
