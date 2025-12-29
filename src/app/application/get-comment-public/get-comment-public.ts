import { LinkEntity } from '@domain/entities/links.entity';
import { FacebookPublicService } from '@infrastructure/services/facebook-public.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GetCommentPublicUseCase {
  constructor(private readonly facebookService: FacebookPublicService) {}

  async executeOne(link: LinkEntity) {
    const postId = link.postIdV1??link.postId
    let data = await this.facebookService.getOneComment(postId)

    return data;
  }
}
