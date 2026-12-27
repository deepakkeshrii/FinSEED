/**
 * The Trading Simulator and the Investment Simulator each get their own virtual-money pot
 * (ARCHITECTURE.md §6 `wallets.context`), so practising a strategy in one never affects the
 * balance of the other.
 */
export const WalletContext = {
  TRADING_SIM: "trading_sim",
  INVESTMENT_SIM: "investment_sim",
} as const;
export type WalletContext = (typeof WalletContext)[keyof typeof WalletContext];

export const LedgerEntryType = {
  DEPOSIT_INITIAL: "deposit_initial",
  TRADE_DEBIT: "trade_debit",
  TRADE_CREDIT: "trade_credit",
  DIVIDEND_CREDIT: "dividend_credit",
} as const;
export type LedgerEntryType = (typeof LedgerEntryType)[keyof typeof LedgerEntryType];

export const INITIAL_VIRTUAL_BALANCE = "100000.00";

export interface WalletSnapshot {
  walletId: string;
  context: WalletContext;
  balance: string;
}

export interface LedgerEntrySnapshot {
  id: string;
  type: LedgerEntryType;
  amount: string;
  balanceAfter: string;
  refType: string | null;
  refId: string | null;
  createdAt: string;
}
