/**
 * Utility functions for Massa period/slot calculations and time conversions
 */

import type { NetworkTime } from "@/types/circle";
import { createPublicClient } from "./client";
import { MassaConfig } from "./config";

/**
 * Get current network time from Massa node
 */
export async function getNetworkTime(): Promise<NetworkTime> {
  try {
    const provider = createPublicClient();
    const nodeStatus = await provider.getNodeStatus();
    const currentPeriod = BigInt(nodeStatus.lastSlot?.period ?? 0);
    const t0Ms = nodeStatus.config?.t0 ?? MassaConfig.periodDurationMs;

    return { currentPeriod, t0Ms };
  } catch (error) {
    console.error("Failed to fetch network time:", error);
    // Fallback to estimated time
    return {
      currentPeriod: BigInt(
        Math.floor(Date.now() / MassaConfig.periodDurationMs)
      ),
      t0Ms: MassaConfig.periodDurationMs,
    };
  }
}

/**
 * Calculate target period from a future date with safety buffer
 */
export async function calculateTargetPeriod(targetDate: Date): Promise<bigint> {
  const { currentPeriod, t0Ms } = await getNetworkTime();

  const nowMs = Date.now();
  const targetMs = targetDate.getTime();
  const deltaMs = targetMs - nowMs;

  if (deltaMs <= 0) {
    throw new Error("Target date must be in the future");
  }

  const periodsDelta = Math.ceil(deltaMs / t0Ms);
  const targetPeriod =
    currentPeriod +
    BigInt(periodsDelta) +
    BigInt(MassaConfig.safetyBufferPeriods);

  return targetPeriod;
}

/**
 * Convert periods to milliseconds
 */
export function periodsToMilliseconds(
  periods: bigint,
  t0Ms: number = MassaConfig.periodDurationMs
): number {
  return Number(periods) * t0Ms;
}

/**
 * Convert milliseconds to periods
 */
export function millisecondsToPeriods(
  ms: number,
  t0Ms: number = MassaConfig.periodDurationMs
): bigint {
  return BigInt(Math.ceil(ms / t0Ms));
}

/**
 * Get human-readable time until a specific period
 */
export function getTimeUntilPeriod(
  targetPeriod: bigint,
  currentPeriod: bigint,
  t0Ms: number = MassaConfig.periodDurationMs
): string {
  const periodsDelta = Number(targetPeriod - currentPeriod);

  if (periodsDelta <= 0) {
    return "Now";
  }

  const msRemaining = periodsDelta * t0Ms;
  const seconds = Math.floor(msRemaining / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days}d ${hours % 24}h`;
  } else if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

/**
 * Convert MAS to nanoMAS (BigInt)
 */
export function masToNanoMas(mas: string | number): bigint {
  const masNum = typeof mas === "string" ? parseFloat(mas) : mas;
  return BigInt(Math.floor(masNum * 1_000_000_000));
}

/**
 * Convert nanoMAS to MAS (number)
 */
export function nanoMasToMas(nanoMas: bigint): number {
  return Number(nanoMas) / 1_000_000_000;
}

/**
 * Format MAS amount for display
 */
export function formatMas(nanoMas: bigint, decimals: number = 2): string {
  const mas = nanoMasToMas(nanoMas);
  return mas.toFixed(decimals) + " MAS";
}

/**
 * Get Massa Explorer URL for an operation
 */
export function getExplorerUrl(operationId: string): string {
  const network = MassaConfig.network === "mainnet" ? "mainnet" : "testnet";
  return `https://explorer.massa.net/${network}/operation/${operationId}`;
}

/**
 * Get Massa Explorer URL for an address
 */
export function getExplorerAddressUrl(address: string): string {
  const network = MassaConfig.network === "mainnet" ? "mainnet" : "testnet";
  return `https://explorer.massa.net/${network}/address/${address}`;
}

/**
 * Activity event types
 */
export interface ActivityEvent {
  type: "deposit" | "payout" | "created" | "activated" | "completed";
  timestamp: Date;
  amount?: bigint;
  from?: string;
  to?: string;
  round?: number;
  operationId?: string;
}

/**
 * Fetch contract events for a specific circle from Massa RPC
 */
export async function getCircleEvents(
  circleId: bigint
): Promise<ActivityEvent[]> {
  try {
    const response = await fetch(MassaConfig.rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "get_filtered_sc_output_event",
        params: [
          {
            emitter_address: MassaConfig.contractAddress,
            is_final: true,
          },
        ],
      }),
    });

    const data = await response.json();
    const events: ActivityEvent[] = [];

    if (data.result && Array.isArray(data.result)) {
      for (const event of data.result) {
        const eventData = event.data || "";

        // Parse events for this circle
        if (eventData.includes(`circleId=${circleId}`)) {
          const opId = event.context?.origin_operation_id || "";
          const slot = event.context?.slot;
          // Estimate timestamp from slot (slot.period * 16 seconds from genesis)
          const timestamp = slot?.period
            ? new Date(
                Date.now() - (Date.now() % 16000) + Number(slot.period) * 16000
              )
            : new Date();

          if (eventData.includes("DepositReceived:")) {
            // Parse: DepositReceived: circleId=X member=Y amount=Z
            const memberMatch = eventData.match(/member=([A-Za-z0-9]+)/);
            const amountMatch = eventData.match(/amount=(\d+)/);
            events.push({
              type: "deposit",
              timestamp,
              from: memberMatch?.[1] || "",
              amount: amountMatch ? BigInt(amountMatch[1]) : 0n,
              operationId: opId,
            });
          } else if (eventData.includes("PayoutSent:")) {
            // Parse: PayoutSent: circleId=X recipient=Y amount=Z
            const recipientMatch = eventData.match(/recipient=([A-Za-z0-9]+)/);
            const amountMatch = eventData.match(/amount=(\d+)/);
            const roundMatch = eventData.match(/round=(\d+)/);
            events.push({
              type: "payout",
              timestamp,
              to: recipientMatch?.[1] || "",
              amount: amountMatch ? BigInt(amountMatch[1]) : 0n,
              round: roundMatch ? parseInt(roundMatch[1]) : undefined,
              operationId: opId,
            });
          } else if (eventData.includes("RoundProcessed:")) {
            // Parse: RoundProcessed: circleId=X completedRound=Y recipient=Z amountPaid=W
            const recipientMatch = eventData.match(/recipient=([A-Za-z0-9]+)/);
            const amountMatch = eventData.match(/amountPaid=(\d+)/);
            const roundMatch = eventData.match(/completedRound=(\d+)/);
            if (amountMatch && BigInt(amountMatch[1]) > 0n) {
              events.push({
                type: "payout",
                timestamp,
                to: recipientMatch?.[1] || "",
                amount: amountMatch ? BigInt(amountMatch[1]) : 0n,
                round: roundMatch ? parseInt(roundMatch[1]) : undefined,
                operationId: opId,
              });
            }
          } else if (eventData.includes("CircleCreated:")) {
            events.push({
              type: "created",
              timestamp,
              operationId: opId,
            });
          } else if (eventData.includes("CircleActivated:")) {
            events.push({
              type: "activated",
              timestamp,
              operationId: opId,
            });
          } else if (eventData.includes("CircleCompleted:")) {
            events.push({
              type: "completed",
              timestamp,
              operationId: opId,
            });
          }
        }
      }
    }

    // Sort by timestamp descending (newest first)
    events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return events;
  } catch (error) {
    console.error("Failed to fetch circle events:", error);
    return [];
  }
}
