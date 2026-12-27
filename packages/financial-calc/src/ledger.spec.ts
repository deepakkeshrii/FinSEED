import { describe, expect, it } from "vitest";
import {
  creditLedger,
  debitLedger,
  InsufficientFundsError,
  InvalidMoneyAmountError,
} from "./ledger.js";

describe("creditLedger", () => {
  it("adds the amount to the balance", () => {
    expect(creditLedger("100000.00", "250.50")).toBe("100250.50");
  });

  it("rejects a zero amount", () => {
    expect(() => creditLedger("100.00", "0")).toThrow(InvalidMoneyAmountError);
  });

  it("rejects a negative amount", () => {
    expect(() => creditLedger("100.00", "-5")).toThrow(InvalidMoneyAmountError);
  });

  it("rejects more than two decimal places", () => {
    expect(() => creditLedger("100.00", "5.123")).toThrow(InvalidMoneyAmountError);
  });
});

describe("debitLedger", () => {
  it("subtracts the amount from the balance", () => {
    expect(debitLedger("100000.00", "40000.00")).toBe("60000.00");
  });

  it("allows debiting down to exactly zero", () => {
    expect(debitLedger("100.00", "100.00")).toBe("0.00");
  });

  it("throws InsufficientFundsError when the debit would go negative", () => {
    expect(() => debitLedger("100.00", "100.01")).toThrow(InsufficientFundsError);
  });

  it("rejects a zero amount", () => {
    expect(() => debitLedger("100.00", "0")).toThrow(InvalidMoneyAmountError);
  });
});
