import { CommentEntity } from '@domain/entities/comment.entity';
import { Repository } from 'typeorm';
export declare class CommentRepository {
    private repo;
    constructor(repo: Repository<CommentEntity>);
    save(entity: CommentEntity): Promise<CommentEntity>;
}
