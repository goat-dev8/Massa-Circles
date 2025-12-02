/**
 * Massa JSON-RPC client initialization
 */

import {
  JsonRpcPublicProvider,
  Provider,
  SmartContract,
} from "@massalabs/massa-web3";
import { MassaConfig } from "./config";

/**
 * Create a public client for read-only operations (no wallet needed)
 */
export function createPublicClient(): JsonRpcPublicProvider {
  return JsonRpcPublicProvider.fromRPCUrl(MassaConfig.rpcUrl);
}

/**
 * Create a SmartContract instance for the Massa Circles contract
 */
export function createCirclesContract(
  provider: Provider | JsonRpcPublicProvider
): SmartContract {
  if (!MassaConfig.contractAddress) {
    throw new Error("Contract address not configured. Check .env file.");
  }

  return new SmartContract(provider as Provider, MassaConfig.contractAddress);
}
