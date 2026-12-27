import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CurrentUser } from "@nestjs/authentication";
import {
  submitQuizSchema,
  updateLessonProgressSchema,
  type SubmitQuizInput,
  type UpdateLessonProgressInput,
} from "@finseed/shared-types";
import { ContentService } from "./content.service.js";

@Controller("content")
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get("progress")
  listProgress(@CurrentUser("id") userId: string) {
    return this.content.listProgress(userId);
  }

  @Post("lessons/:slug/progress")
  setProgress(
    @CurrentUser("id") userId: string,
    @Param("slug") slug: string,
    @Body({ schema: updateLessonProgressSchema }) body: UpdateLessonProgressInput,
  ) {
    return this.content.setProgress(userId, slug, body.status);
  }

  @Post("lessons/:slug/quiz")
  submitQuiz(
    @CurrentUser("id") userId: string,
    @Param("slug") slug: string,
    @Body({ schema: submitQuizSchema }) body: SubmitQuizInput,
  ) {
    return this.content.submitQuiz(userId, slug, body);
  }
}
