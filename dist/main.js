"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.App = void 0;
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const config_1 = require("@nestjs/config");
class App {
    static async bootstrap(module) {
        const app = await core_1.NestFactory.create(module);
        const configService = app.get(config_1.ConfigService);
        const port = configService.get('PORT', 4000);
        await app.listen(port);
        console.log(`Start port ${port}`);
    }
}
exports.App = App;
App.bootstrap(app_module_1.AppModule);
//# sourceMappingURL=main.js.map