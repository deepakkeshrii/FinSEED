import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, EntityManager } from "typeorm";
import { creditLedger, debitLedger } from "@finseed/financial-calc";
import {
  INITIAL_VIRTUAL_BALANCE,
  LedgerEntryType,
  type LedgerEntrySnapshot,
  type WalletContext,
  type WalletSnapshot,
} from "@finseed/shared-types";
import { WalletEntity } from "./entities/wallet.entity.js";
import { WalletLedgerEntryEntity } from "./entities/wallet-ledger-entry.entity.js";

@Injectable()
export class WalletService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /** Creates the wallet with its initial virtual balance on first use; otherwise a no-op. */
  async ensureWallet(userId: string, context: WalletContext): Promise<WalletSnapshot> {
    return this.dataSource.transaction((manager) => this.ensureWalletWithManager(manager, userId, context));
  }

  /** Same as `ensureWallet()`, but joining a transaction the caller already holds — see `creditWithManager`. */
  async ensureWalletWithManager(manager: EntityManager, userId: string, context: WalletContext): Promise<WalletSnapshot> {
    const existing = await manager.findOneBy(WalletEntity, { userId, context });
    if (existing) {
      return { walletId: existing.id, context: existing.context, balance: existing.balance };
    }
    const wallet = await manager.save(manager.create(WalletEntity, { userId, context, balance: "0.00" }));
    const balance = await this.applyEntry(manager, wallet, LedgerEntryType.DEPOSIT_INITIAL, INITIAL_VIRTUAL_BALANCE);
    return { walletId: wallet.id, context: wallet.context, balance };
  }

  async getSnapshot(userId: string, context: WalletContext): Promise<WalletSnapshot> {
    return this.ensureWallet(userId, context);
  }

  async credit(
    userId: string,
    context: WalletContext,
    amount: string,
    type: Exclude<LedgerEntryType, "trade_debit">,
    ref?: { refType: string; refId: string },
  ): Promise<WalletSnapshot> {
    return this.dataSource.transaction((manager) => this.creditWithManager(manager, userId, context, amount, type, ref));
  }

  async debit(
    userId: string,
    context: WalletContext,
    amount: string,
    ref?: { refType: string; refId: string },
  ): Promise<WalletSnapshot> {
    return this.dataSource.transaction((manager) => this.debitWithManager(manager, userId, context, amount, ref));
  }

  /**
   * Same as `credit()`/`debit()` below, but joining a transaction the caller already holds —
   * for TradingSimulatorService, which must never move virtual money in a transaction separate
   * from the order/trade/holding rows it belongs to (a crash between the two would leave money
   * moved with no matching trade, or vice versa).
   */
  async creditWithManager(
    manager: EntityManager,
    userId: string,
    context: WalletContext,
    amount: string,
    type: Exclude<LedgerEntryType, "trade_debit">,
    ref?: { refType: string; refId: string },
  ): Promise<WalletSnapshot> {
    const wallet = await this.lockWallet(manager, userId, context);
    const balance = await this.applyEntry(manager, wallet, type, amount, creditLedger, ref);
    return { walletId: wallet.id, context: wallet.context, balance };
  }

  async debitWithManager(
    manager: EntityManager,
    userId: string,
    context: WalletContext,
    amount: string,
    ref?: { refType: string; refId: string },
  ): Promise<WalletSnapshot> {
    const wallet = await this.lockWallet(manager, userId, context);
    const balance = await this.applyEntry(manager, wallet, LedgerEntryType.TRADE_DEBIT, amount, debitLedger, ref);
    return { walletId: wallet.id, context: wallet.context, balance };
  }

  async listLedger(userId: string, context: WalletContext): Promise<LedgerEntrySnapshot[]> {
    const wallet = await this.dataSource.manager.findOneBy(WalletEntity, { userId, context });
    if (!wallet) return [];
    const entries = await this.dataSource.manager.find(WalletLedgerEntryEntity, {
      where: { walletId: wallet.id },
      order: { createdAt: "DESC" },
    });
    return entries.map((entry) => ({
      id: entry.id,
      type: entry.type,
      amount: entry.amount,
      balanceAfter: entry.balanceAfter,
      refType: entry.refType,
      refId: entry.refId,
      createdAt: entry.createdAt.toISOString(),
    }));
  }

  /** Row lock so two concurrent requests against the same wallet serialize instead of racing. */
  private async lockWallet(manager: EntityManager, userId: string, context: WalletContext): Promise<WalletEntity> {
    const wallet = await manager.findOne(WalletEntity, {
      where: { userId, context },
      lock: { mode: "pessimistic_write" },
    });
    if (!wallet) {
      throw new Error(
        `No ${context} wallet for user ${userId} — call ensureWallet() before crediting or debiting it`,
      );
    }
    return wallet;
  }

  private async applyEntry(
    manager: EntityManager,
    wallet: WalletEntity,
    type: LedgerEntryType,
    amount: string,
    apply: (balance: string, amount: string) => string = creditLedger,
    ref?: { refType: string; refId: string },
  ): Promise<string> {
    const balanceAfter = apply(wallet.balance, amount);
    await manager.update(WalletEntity, wallet.id, { balance: balanceAfter });
    await manager.insert(WalletLedgerEntryEntity, {
      walletId: wallet.id,
      type,
      amount,
      balanceAfter,
      refType: ref?.refType ?? null,
      refId: ref?.refId ?? null,
    });
    return balanceAfter;
  }
}
