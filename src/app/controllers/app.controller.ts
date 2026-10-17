import { SyncCommentUseCase } from "@application/sync-comment/sync-comment.usecase";
import { Controller, Get } from "@nestjs/common";

@Controller()
export class AppController {
    constructor(private readonly syncCommentService: SyncCommentUseCase) {}

    @Get('health-check')
    healthCheck() {
        return {
            speed: this.syncCommentService.speed,
            status: "live"
        };
    }
}