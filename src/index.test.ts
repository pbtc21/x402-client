/**
 * x402-client SDK Tests
 */

import { describe, test, expect } from "bun:test";
import { X402Client, createClient } from "./index";

const TEST_MNEMONIC =
  "square armor pledge excess staff explain midnight final hungry dose cinnamon buzz total dad purity alert gather zero rain paper swap bar rhythm cradle";

describe("X402Client", () => {
  test("creates client with mnemonic", () => {
    const client = new X402Client({ mnemonic: TEST_MNEMONIC });
    expect(client).toBeInstanceOf(X402Client);
  });

  test("createClient helper works", () => {
    const client = createClient({ mnemonic: TEST_MNEMONIC });
    expect(client).toBeInstanceOf(X402Client);
  });

  test("throws without credentials", () => {
    expect(() => new X402Client({})).toThrow();
  });

  test("discovers endpoints from registry", async () => {
    const client = createClient({ mnemonic: TEST_MNEMONIC });
    const endpoints = await client.discover();
    expect(Array.isArray(endpoints)).toBe(true);
  });

  test("gets trending endpoints", async () => {
    const client = createClient({ mnemonic: TEST_MNEMONIC });
    const trending = await client.trending();
    expect(Array.isArray(trending)).toBe(true);
    expect(trending.length).toBeGreaterThan(0);
  });

  test("gets quote without paying", async () => {
    const client = createClient({ mnemonic: TEST_MNEMONIC });
    const quote = await client.quote(
      "https://coin-refill.p-d07.workers.dev/refill",
      {
        method: "POST",
        body: {
          token: "STX",
          amount: 1000000,
          recipient: "SP1734723Q6206N1BAWQCJ5H9YFQBEPB96DRQB7KC",
        },
      }
    );

    expect(quote).not.toBeNull();
    expect(quote?.payTo).toBeDefined();
    expect(quote?.maxAmountRequired).toBeDefined();
  });
});

describe("Live endpoint test (costs STX!)", () => {
  test.skip("calls coin-refill with payment", async () => {
    const client = createClient({
      mnemonic: TEST_MNEMONIC,
      network: "mainnet",
    });

    const result = await client.call(
      "https://coin-refill.p-d07.workers.dev/refill",
      {
        method: "POST",
        body: {
          token: "STX",
          amount: 1000000,
          recipient: "SP1734723Q6206N1BAWQCJ5H9YFQBEPB96DRQB7KC",
        },
      }
    );

    console.log("Result:", result);
    expect(result.success).toBe(true);
    expect(result.payment?.txid).toBeDefined();
  });
});
