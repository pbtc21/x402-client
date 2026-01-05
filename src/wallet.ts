/**
 * Wallet utilities for x402 payments
 */

import { makeSTXTokenTransfer, AnchorMode } from "@stacks/transactions";
import { generateWallet } from "@stacks/wallet-sdk";
import type { X402PaymentRequired } from "./types";

export interface WalletConfig {
  privateKey?: string;
  mnemonic?: string;
  network: "mainnet" | "testnet";
}

/**
 * Create a signed STX transfer transaction for x402 payment
 */
export async function createPaymentTransaction(
  config: WalletConfig,
  payment: X402PaymentRequired
): Promise<string> {
  let privateKey: string;

  if (config.privateKey) {
    privateKey = config.privateKey;
  } else if (config.mnemonic) {
    const wallet = await generateWallet({
      secretKey: config.mnemonic,
      password: "",
    });
    privateKey = wallet.accounts[0].stxPrivateKey;
  } else {
    throw new Error("Either privateKey or mnemonic must be provided");
  }

  // Create memo from nonce (max 34 chars for Stacks memo)
  const memo = payment.memo || payment.nonce.slice(0, 24);

  const tx = await makeSTXTokenTransfer({
    recipient: payment.payTo,
    amount: BigInt(payment.maxAmountRequired),
    memo,
    senderKey: privateKey,
    network: config.network,
    anchorMode: AnchorMode.Any,
  } as any);

  // Return raw transaction hex (not broadcast yet)
  return (tx.serialize() as any).toString("hex");
}

/**
 * Get wallet address from config
 */
export async function getWalletAddress(config: WalletConfig): Promise<string> {
  if (config.mnemonic) {
    const wallet = await generateWallet({
      secretKey: config.mnemonic,
      password: "",
    });
    // Return mainnet or testnet address
    const account = wallet.accounts[0] as any;
    return config.network === "mainnet"
      ? account.stxAddress?.mainnet || account.address
      : account.stxAddress?.testnet || account.address;
  }

  throw new Error("Mnemonic required to get wallet address");
}
