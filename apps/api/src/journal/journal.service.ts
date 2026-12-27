import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import type { CreateJournalEntryInput, JournalEntrySnapshot, UpdateJournalEntryInput } from "@finseed/shared-types";
import { JournalEntryEntity } from "./entities/journal-entry.entity.js";

@Injectable()
export class JournalService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async create(userId: string, input: CreateJournalEntryInput): Promise<JournalEntrySnapshot> {
    const entry = await this.dataSource.manager.save(
      this.dataSource.manager.create(JournalEntryEntity, {
        userId,
        tradeId: input.tradeId ?? null,
        thesis: input.thesis,
        expectation: input.expectation,
        riskPlan: input.riskPlan,
        exitReasoning: input.exitReasoning ?? null,
        outcome: input.outcome ?? null,
        lessonsLearned: input.lessonsLearned ?? null,
      }),
    );
    return JournalService.toSnapshot(entry);
  }

  async update(userId: string, entryId: string, input: UpdateJournalEntryInput): Promise<JournalEntrySnapshot> {
    const entry = await this.requireOwnedEntry(userId, entryId);
    if (input.exitReasoning !== undefined) entry.exitReasoning = input.exitReasoning;
    if (input.outcome !== undefined) entry.outcome = input.outcome;
    if (input.lessonsLearned !== undefined) entry.lessonsLearned = input.lessonsLearned;
    await this.dataSource.manager.save(entry);
    return JournalService.toSnapshot(entry);
  }

  async list(userId: string): Promise<JournalEntrySnapshot[]> {
    const entries = await this.dataSource.manager.find(JournalEntryEntity, {
      where: { userId },
      order: { createdAt: "DESC" },
    });
    return entries.map((entry) => JournalService.toSnapshot(entry));
  }

  private async requireOwnedEntry(userId: string, entryId: string): Promise<JournalEntryEntity> {
    const entry = await this.dataSource.manager.findOneBy(JournalEntryEntity, { id: entryId, userId });
    if (!entry) throw new NotFoundException(`No journal entry "${entryId}"`);
    return entry;
  }

  private static toSnapshot(entry: JournalEntryEntity): JournalEntrySnapshot {
    return {
      id: entry.id,
      tradeId: entry.tradeId,
      thesis: entry.thesis,
      expectation: entry.expectation,
      riskPlan: entry.riskPlan,
      exitReasoning: entry.exitReasoning,
      outcome: entry.outcome,
      lessonsLearned: entry.lessonsLearned,
      createdAt: entry.createdAt.toISOString(),
    };
  }
}
