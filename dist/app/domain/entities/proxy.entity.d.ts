export declare enum ProxyStatus {
    ACTIVE = "active",
    IN_ACTIVE = "inactive"
}
export declare class ProxyEntity {
    id: number;
    proxyAddress: string;
    status: ProxyStatus;
    isFbBlock: boolean;
}
