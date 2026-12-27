import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { QuizEntity } from "./entities/quiz.entity.js";
import { QuizQuestionEntity } from "./entities/quiz-question.entity.js";
import { QuizOptionEntity } from "./entities/quiz-option.entity.js";
import { AssessmentAttemptEntity } from "./entities/assessment-attempt.entity.js";
import { QuizAnswerEntity } from "./entities/quiz-answer.entity.js";
import { AssessmentService } from "./assessment.service.js";
import { AssessmentController } from "./assessment.controller.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([QuizEntity, QuizQuestionEntity, QuizOptionEntity, AssessmentAttemptEntity, QuizAnswerEntity]),
  ],
  controllers: [AssessmentController],
  providers: [AssessmentService],
  exports: [AssessmentService],
})
export class AssessmentModule {}
