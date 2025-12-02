/**
 * Massa Network Configuration
 * Single source of truth for all blockchain-related settings
 */

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const RPC_URL =
  import.meta.env.VITE_RPC_URL || "https://mainnet.massa.net/api/v2";
const NETWORK = import.meta.env.VITE_NETWORK || "mainnet";

if (!CONTRACT_ADDRESS) {
  console.warn(
    "⚠️ VITE_CONTRACT_ADDRESS is not set. Contract calls will fail."
  );
}

export const MassaConfig = {
  contractAddress: CONTRACT_ADDRESS,
  rpcUrl: RPC_URL,
  network: NETWORK,

  // Network constants
  periodDurationMs: 16000, // 16 seconds per period on mainnet
  safetyBufferPeriods: 10, // Add 10 periods (~160s) safety margin

  // Contract constants (match smart contract)
  minMembers: 2,
  maxMembers: 50,
  minContribution: BigInt(100_000_000), // 0.1 MAS in nanoMAS
  executionReservePerRound: BigInt(1_000_000_000), // 1 MAS per round
} as const;

export type NetworkType = typeof MassaConfig.network;
