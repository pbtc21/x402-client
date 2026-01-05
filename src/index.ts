/**
 * x402-client - SDK for calling x402 payment-gated endpoints on Stacks
 *
 * @example
 * ```ts
 * import { X402Client } from "x402-client";
 *
 * const client = new X402Client({
 *   mnemonic: "your twelve word mnemonic phrase here",
 *   network: "mainnet"
 * });
 *
 * // Call a payment-gated endpoint
 * const result = await client.call("https://api.example.com/endpoint", {
 *   method: "POST",
 *   body: { data: "hello" }
 * });
 *
 * if (result.success) {
 *   console.log("Response:", result.data);
 *   console.log("Payment txid:", result.payment?.txid);
 * }
 * ```
 */

export { X402Client, createClient } from "./client";
export { createPaymentTransaction, getWalletAddress } from "./wallet";
export type {
  X402ClientConfig,
  X402CallOptions,
  X402CallResult,
  X402PaymentRequired,
  RegistryEndpoint,
} from "./types";
