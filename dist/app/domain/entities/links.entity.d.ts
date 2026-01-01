export declare enum LinkStatus {
    Pending = "pending",
    Started = "started"
}
export declare enum LinkType {
    DIE = "die",
    UNDEFINED = "undefined",
    PUBLIC = "public",
    PRIVATE = "private"
}
export declare class LinkEntity {
    id: number;
    userId: number;
    linkName: string;
    content: string;
    linkUrl: string;
    postId: string | null;
    postIdV1: string | null;
    lastCommentTime: Date;
    delayTime: number;
    status: LinkStatus;
    type: LinkType;
    process: boolean;
    isDelete: boolean;
    isLinkGroup?: boolean;
    createdAt: Date;
}
