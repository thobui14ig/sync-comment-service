import { Injectable } from '@nestjs/common';
import { IGetCmtPrivateResponse } from './get-comment-private.i';
import { FacebookPrivateService } from '@infrastructure/services/facebook-private.service';
import { LinkEntity } from '@domain/entities/links.entity';

@Injectable()
export class GetCommentPrivateUseCase {
  constructor(private readonly facebookService: FacebookPrivateService) {}

  async executeOne(link: LinkEntity): Promise<IGetCmtPrivateResponse> {
    const postId = link.postIdV1??link.postId
    const data = await this.facebookService.getOneComment(postId);
    if (!data) return null;

    return data
  }
}
