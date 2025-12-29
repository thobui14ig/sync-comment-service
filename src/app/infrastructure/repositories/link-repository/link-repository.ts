import { LinkEntity, LinkStatus, LinkType } from '@domain/entities/links.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, MoreThanOrEqual, Not, Repository } from 'typeorm';

@Injectable()
export class LinkRepository {
  constructor(
    @InjectRepository(LinkEntity)
    private repo: Repository<LinkEntity>,
    private conenction: DataSource
  ) { }

  getLinkOrtherId(postId: string) {
    return this.repo.findOne({
      where: {
        postId: Not(postId),
        type: LinkType.PRIVATE
      }
    })
  }

  getPostStarted(): Promise<LinkEntity[]> {
    return this.repo.find({
      where: {
        status: In([LinkStatus.Started, LinkStatus.Pending]),
        type: Not(LinkType.DIE),
        delayTime: MoreThanOrEqual(0),
        isDelete: false
      },
      select: {
        id: true,
        postId: true,
        postIdV1: true, 
        delayTime: true,
        linkUrl: true,
        type: true,
      }
    })
  }
}
