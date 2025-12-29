export declare enum VpsStatus {
    Live = "live",
    Die = "die"
}
export declare class VpsEntity {
    id: number;
    ip: string;
    port: number;
    speed: string;
    status: VpsStatus;
}
