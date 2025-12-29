import { IGetCmtPrivateResponse } from './get-comment-private.i';
import { FacebookPrivateService } from '@infrastructure/services/facebook-private.service';
export declare class GetCommentPrivateUseCase {
    private readonly facebookService;
    constructor(facebookService: FacebookPrivateService);
    executeOne(postId: string): Promise<IGetCmtPrivateResponse | []>;
}
