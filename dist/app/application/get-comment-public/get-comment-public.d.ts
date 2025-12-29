import { LinkEntity } from '@domain/entities/links.entity';
import { FacebookPublicService } from '@infrastructure/services/facebook-public.service';
export declare class GetCommentPublicUseCase {
    private readonly facebookService;
    constructor(facebookService: FacebookPublicService);
    executeOne(link: LinkEntity): Promise<{
        commentId: any;
        userNameComment: any;
        commentMessage: any;
        phoneNumber: string;
        userIdComment: any;
        commentCreatedAt: string;
    }>;
}
