import { LinkEntity } from '@domain/entities/links.entity';
import { FacebookPrivateService } from '@infrastructure/services/facebook-private.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GetCommentPrivateUseCase {
  constructor(private readonly facebookService: FacebookPrivateService) {}

  async executeOne(link: LinkEntity) {
    // const postId = link.postIdV1??link.postId
    // const data = await this.facebookService.getOneComment(postId);
    // if (!data) return null;

    // return data
    return []
  }
}
