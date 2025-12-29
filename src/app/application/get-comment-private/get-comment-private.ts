import { Injectable } from '@nestjs/common';
import { IGetCmtPrivateResponse } from './get-comment-private.i';
import { FacebookPrivateService } from '@infrastructure/services/facebook-private.service';

@Injectable()
export class GetCommentPrivateUseCase {
  constructor(private readonly facebookService: FacebookPrivateService) {}

  async executeOne(postId: string): Promise<IGetCmtPrivateResponse | []> {
    const data = await this.facebookService.getOneComment(postId);
    if (!data) return null;

    return data
  }
}
