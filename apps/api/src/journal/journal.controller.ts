import { Body, Controller, Get, Param, Post, Put } from "@nestjs/common";
import { CurrentUser } from "@nestjs/authentication";
import {
  createJournalEntrySchema,
  updateJournalEntrySchema,
  type CreateJournalEntryInput,
  type UpdateJournalEntryInput,
} from "@finseed/shared-types";
import { JournalService } from "./journal.service.js";

@Controller("journal")
export class JournalController {
  constructor(private readonly journal: JournalService) {}

  @Get("entries")
  list(@CurrentUser("id") userId: string) {
    return this.journal.list(userId);
  }

  @Post("entries")
  create(@CurrentUser("id") userId: string, @Body({ schema: createJournalEntrySchema }) body: CreateJournalEntryInput) {
    return this.journal.create(userId, body);
  }

  @Put("entries/:entryId")
  update(
    @CurrentUser("id") userId: string,
    @Param("entryId") entryId: string,
    @Body({ schema: updateJournalEntrySchema }) body: UpdateJournalEntryInput,
  ) {
    return this.journal.update(userId, entryId, body);
  }
}
