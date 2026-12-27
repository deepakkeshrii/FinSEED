import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { CurrentUser } from "@nestjs/authentication";
import { submitAssessmentAttemptSchema, type SubmitAssessmentAttemptInput } from "@finseed/shared-types";
import { AssessmentService } from "./assessment.service.js";

@Controller("assessments")
export class AssessmentController {
  constructor(private readonly assessment: AssessmentService) {}

  @Get()
  listQuizzes() {
    return this.assessment.listQuizzes();
  }

  @Get("attempts")
  listAttempts(@CurrentUser("id") userId: string, @Query("quizId") quizId?: string) {
    return this.assessment.listAttempts(userId, quizId);
  }

  @Get(":quizId")
  getQuiz(@Param("quizId") quizId: string) {
    return this.assessment.getQuiz(quizId);
  }

  @Post(":quizId/attempts")
  submitAttempt(
    @CurrentUser("id") userId: string,
    @Param("quizId") quizId: string,
    @Body({ schema: submitAssessmentAttemptSchema }) body: SubmitAssessmentAttemptInput,
  ) {
    return this.assessment.submitAttempt(userId, quizId, body);
  }
}
