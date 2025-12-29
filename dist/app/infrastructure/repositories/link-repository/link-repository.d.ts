import { LinkEntity } from '@domain/entities/links.entity';
import { DataSource, Repository } from 'typeorm';
export declare class LinkRepository {
    private repo;
    private conenction;
    constructor(repo: Repository<LinkEntity>, conenction: DataSource);
    getLinkOrtherId(postId: string): Promise<LinkEntity>;
    getPostStarted(): Promise<LinkEntity[]>;
}
