import { Module } from "@nestjs/common";
import { GetCommentPrivateUseCase } from "./get-comment-private";
import { ServicesModule } from "@infrastructure/services/services.module";

@Module({
    imports: [ServicesModule],
    controllers: [],
    providers: [GetCommentPrivateUseCase],
    exports: [GetCommentPrivateUseCase],
})
export class GetCommentPrivateUseCaseModule { }
