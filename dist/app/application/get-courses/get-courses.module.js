"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetCourseUseCaseModule = void 0;
const common_1 = require("@nestjs/common");
const course_1 = require("../../infrastructure/repositories/course");
const get_courses_usecase_1 = require("./get-courses.usecase");
let GetCourseUseCaseModule = class GetCourseUseCaseModule {
};
exports.GetCourseUseCaseModule = GetCourseUseCaseModule;
exports.GetCourseUseCaseModule = GetCourseUseCaseModule = __decorate([
    (0, common_1.Module)({
        imports: [course_1.CourseRepositoryModule],
        providers: [get_courses_usecase_1.GetCourseUseCase],
        exports: [get_courses_usecase_1.GetCourseUseCase],
    })
], GetCourseUseCaseModule);
//# sourceMappingURL=get-courses.module.js.map