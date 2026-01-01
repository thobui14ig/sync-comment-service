import { LinkEntity } from '@domain/entities/links.entity';
import { FacebookPublicService } from '@infrastructure/services/facebook-public.service';
import { ICommentResponse } from './get-comment-public.i';
export declare class GetCommentPublicUseCase {
    private readonly facebookService;
    constructor(facebookService: FacebookPublicService);
    executeOne(link: LinkEntity): Promise<ICommentResponse>;
    executeMany(link: LinkEntity): Promise<ICommentResponse[]>;
}
