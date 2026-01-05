/**
 * x402 Client - Call payment-gated endpoints with automatic payment handling
 */

import type {
  X402ClientConfig,
  X402CallOptions,
  X402CallResult,
  X402PaymentRequired,
  RegistryEndpoint,
} from "./types";
import { createPaymentTransaction } from "./wallet";

const DEFAULT_REGISTRY = "https://x402-registry.p-d07.workers.dev";

export class X402Client {
  private config: Required<X402ClientConfig>;

  constructor(config: X402ClientConfig) {
    if (!config.privateKey && !config.mnemonic) {
      throw new Error("Either privateKey or mnemonic must be provided");
    }

    this.config = {
      privateKey: config.privateKey || "",
      mnemonic: config.mnemonic || "",
      network: config.network || "mainnet",
      registryUrl: config.registryUrl || DEFAULT_REGISTRY,
    };
  }

  /**
   * Call an x402 endpoint with automatic payment handling
   *
   * @example
   * ```ts
   * const client = new X402Client({ mnemonic: "..." });
   * const result = await client.call("https://coin-refill.p-d07.workers.dev/refill", {
   *   method: "POST",
   *   body: { token: "STX", amount: 1000000, recipient: "SP..." }
   * });
   * ```
   */
  async call<T = unknown>(
    url: string,
    options: X402CallOptions = {}
  ): Promise<X402CallResult<T>> {
    const { method = "POST", body, headers = {}, maxPayment } = options;

    try {
      // Step 1: Make initial request (expect 402)
      const initialResponse = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      // If not 402, return the response directly
      if (initialResponse.status !== 402) {
        const data = await initialResponse.json().catch(() => null);

        if (initialResponse.ok) {
          return { success: true, data: data as T };
        }

        return {
          success: false,
          error: data?.error || `Request failed with status ${initialResponse.status}`,
        };
      }

      // Step 2: Parse 402 payment requirements
      const paymentRequired: X402PaymentRequired = await initialResponse.json();

      // Check max payment limit
      const amount = parseInt(paymentRequired.maxAmountRequired);
      if (maxPayment && amount > maxPayment) {
        return {
          success: false,
          error: `Payment amount ${amount} exceeds max limit ${maxPayment}`,
        };
      }

      // Step 3: Create signed payment transaction
      const rawTx = await createPaymentTransaction(
        {
          privateKey: this.config.privateKey || undefined,
          mnemonic: this.config.mnemonic || undefined,
          network: this.config.network,
        },
        paymentRequired
      );

      // Step 4: Retry with payment
      const paidResponse = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "X-Payment": rawTx,
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      const result = await paidResponse.json();

      if (paidResponse.ok) {
        return {
          success: true,
          data: result as T,
          payment: {
            txid: result.payment?.txid || result.txid || "unknown",
            amount,
          },
        };
      }

      return {
        success: false,
        error: result.error || result.details || "Payment failed",
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Get a quote for an x402 endpoint without paying
   */
  async quote(url: string, options: X402CallOptions = {}): Promise<X402PaymentRequired | null> {
    const { method = "POST", body, headers = {} } = options;

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (response.status === 402) {
        return await response.json();
      }

      return null;
    } catch {
      return null;
    }
  }

  /**
   * Discover endpoints from the registry
   */
  async discover(options?: {
    category?: string;
    token?: string;
    search?: string;
  }): Promise<RegistryEndpoint[]> {
    const params = new URLSearchParams();
    if (options?.category) params.set("category", options.category);
    if (options?.token) params.set("token", options.token);
    if (options?.search) params.set("q", options.search);

    const url = `${this.config.registryUrl}/registry/search?${params}`;

    try {
      const response = await fetch(url);
      const data = await response.json();
      return data.results || [];
    } catch {
      return [];
    }
  }

  /**
   * Get trending endpoints from registry
   */
  async trending(): Promise<RegistryEndpoint[]> {
    try {
      const response = await fetch(`${this.config.registryUrl}/registry/discover`);
      const data = await response.json();
      return data.trending || [];
    } catch {
      return [];
    }
  }
}

/**
 * Create a new x402 client
 */
export function createClient(config: X402ClientConfig): X402Client {
  return new X402Client(config);
}
