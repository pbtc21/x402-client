/**
 * x402 Client Types
 */

export interface X402PaymentRequired {
  maxAmountRequired: string;
  resource: string;
  payTo: string;
  network: "mainnet" | "testnet";
  nonce: string;
  expiresAt: string;
  tokenType: "STX" | "sBTC";
  memo?: string;
}

export interface X402ClientConfig {
  /** Stacks private key (hex string) */
  privateKey?: string;
  /** Or provide a mnemonic */
  mnemonic?: string;
  /** Network: mainnet or testnet */
  network?: "mainnet" | "testnet";
  /** Registry URL for endpoint discovery */
  registryUrl?: string;
}

export interface X402CallOptions {
  /** HTTP method */
  method?: "GET" | "POST" | "PUT" | "DELETE";
  /** Request body (will be JSON stringified) */
  body?: Record<string, unknown>;
  /** Additional headers */
  headers?: Record<string, string>;
  /** Override max payment amount (in microSTX) */
  maxPayment?: number;
}

export interface X402CallResult<T = unknown> {
  success: boolean;
  data?: T;
  payment?: {
    txid: string;
    amount: number;
  };
  error?: string;
}

export interface RegistryEndpoint {
  id: string;
  url: string;
  name: string;
  description: string;
  price: number;
  token: string;
  category: string;
  tags: string[];
  verified: boolean;
}
