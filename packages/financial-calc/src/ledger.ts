import { Decimal } from "decimal.js";

/**
 * All money in FinSEED is virtual rupees, but the math still has to be exactly right —
 * a learner who sees their simulated balance drift from reality loses trust in the whole
 * platform. These functions never touch the database: WalletModule calls them inside a
 * Postgres transaction and persists whatever they return. Keeping the math pure means it's
 * fully covered by unit tests without needing a real database (REQUIREMENTS.md §6).
 */

export class InvalidMoneyAmountError extends Error {
  constructor(value: string) {
    super(`"${value}" is not a valid non-negative money amount`);
    this.name = "InvalidMoneyAmountError";
  }
}

export class InsufficientFundsError extends Error {
  constructor(balance: string, amount: string) {
    super(`Cannot debit ${amount} from balance ${balance}: insufficient funds`);
    this.name = "InsufficientFundsError";
  }
}

/** Parses a monetary string, rejecting NaN, negative, and more-than-2-decimal-place values. */
function parseMoney(value: string): Decimal {
  let decimal: Decimal;
  try {
    decimal = new Decimal(value);
  } catch {
    throw new InvalidMoneyAmountError(value);
  }
  if (decimal.isNaN() || decimal.isNegative() || decimal.decimalPlaces() > 2) {
    throw new InvalidMoneyAmountError(value);
  }
  return decimal;
}

function toMoneyString(decimal: Decimal): string {
  return decimal.toFixed(2);
}

/** A strictly-positive amount is required for both credits and debits — a zero-amount ledger entry is a bug, not a no-op. */
function parsePositiveAmount(value: string): Decimal {
  const decimal = parseMoney(value);
  if (decimal.isZero()) {
    throw new InvalidMoneyAmountError(value);
  }
  return decimal;
}

export function creditLedger(balance: string, amount: string): string {
  const currentBalance = parseMoney(balance);
  const creditAmount = parsePositiveAmount(amount);
  return toMoneyString(currentBalance.plus(creditAmount));
}

export function debitLedger(balance: string, amount: string): string {
  const currentBalance = parseMoney(balance);
  const debitAmount = parsePositiveAmount(amount);
  const nextBalance = currentBalance.minus(debitAmount);
  if (nextBalance.isNegative()) {
    throw new InsufficientFundsError(balance, amount);
  }
  return toMoneyString(nextBalance);
}
