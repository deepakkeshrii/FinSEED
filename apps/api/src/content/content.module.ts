import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ContentController } from "./content.controller.js";
import { ContentService } from "./content.service.js";
import { LessonProgressEntity } from "./entities/lesson-progress.entity.js";
import { QuizAttemptEntity } from "./entities/quiz-attempt.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([LessonProgressEntity, QuizAttemptEntity])],
  controllers: [ContentController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
