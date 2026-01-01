"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const proxy_entity_1 = require("./app/domain/entities/proxy.entity");
const token_entity_1 = require("./app/domain/entities/token.entity");
const bull_1 = require("@nestjs/bull");
const links_entity_1 = require("./app/domain/entities/links.entity");
const vps_entity_1 = require("./app/domain/entities/vps.entity");
const comment_entity_1 = require("./app/domain/entities/comment.entity");
const sync_comment_module_1 = require("./app/application/sync-comment/sync-comment.module");
const schedule_1 = require("@nestjs/schedule");
const customer_phone_entity_1 = require("./app/domain/entities/customer-phone.entity");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            bull_1.BullModule.forRootAsync({
                useFactory: async (configService) => ({
                    redis: {
                        host: configService.get('REDIS_HOST', 'localhost'),
                        port: configService.get('REDIS_PORT', 6379),
                    },
                }),
                inject: [config_1.ConfigService],
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => ({
                    type: configService.get('DB_TYPE'),
                    host: configService.get('DB_HOST'),
                    port: parseInt(configService.get('DB_PORT', '3306'), 10),
                    username: configService.get('DB_USER_NAME'),
                    password: configService.get('DB_PASSWORD'),
                    database: configService.get('DB_DATABASE'),
                    entities: [proxy_entity_1.ProxyEntity, token_entity_1.TokenEntity, links_entity_1.LinkEntity, vps_entity_1.VpsEntity, comment_entity_1.CommentEntity, customer_phone_entity_1.CustomerPhoneEntity],
                }),
            }),
            sync_comment_module_1.SyncCommentUseCaseModule,
            schedule_1.ScheduleModule.forRoot()
        ],
        controllers: [],
        providers: [],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map