import { CourseRepository } from '../../infrastructure/repositories/course';
export declare class GetCourseUseCase {
    private readonly courseRepository;
    constructor(courseRepository: CourseRepository);
    excute(organizationId: number): void;
}
