import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { WalletController } from "./wallet.controller.js";
import { WalletService } from "./wallet.service.js";
import { WalletEntity } from "./entities/wallet.entity.js";
import { WalletLedgerEntryEntity } from "./entities/wallet-ledger-entry.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([WalletEntity, WalletLedgerEntryEntity])],
  controllers: [WalletController],
  providers: [WalletService],
  exports: [WalletService],
})
export class WalletModule {}
