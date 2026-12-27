import { Controller, Get, Param } from "@nestjs/common";
import { CurrentUser } from "@nestjs/authentication";
import { z } from "zod";
import type { WalletContext } from "@finseed/shared-types";
import { WalletService } from "./wallet.service.js";

const contextSchema = z.enum(["trading_sim", "investment_sim"]);

@Controller("wallet")
export class WalletController {
  constructor(private readonly wallet: WalletService) {}

  @Get(":context")
  snapshot(
    @CurrentUser("id") userId: string,
    @Param("context", { schema: contextSchema }) context: WalletContext,
  ) {
    return this.wallet.getSnapshot(userId, context);
  }

  @Get(":context/ledger")
  ledger(
    @CurrentUser("id") userId: string,
    @Param("context", { schema: contextSchema }) context: WalletContext,
  ) {
    return this.wallet.listLedger(userId, context);
  }
}
