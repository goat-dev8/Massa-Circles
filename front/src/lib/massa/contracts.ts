/**
 * Typed wrappers for Massa Circles contract interactions
 */

import {
  Circle,
  CircleStatus,
  Member,
  type CircleFormData,
} from "@/types/circle";
import { Args, Provider } from "@massalabs/massa-web3";
import { createCirclesContract, createPublicClient } from "./client";
import { MassaConfig } from "./config";
import { masToNanoMas } from "./utils";

// ============================================================================
// READ FUNCTIONS (No wallet needed)
// ============================================================================

/**
 * Get circle details by ID
 */
export async function getCircle(circleId: bigint): Promise<Circle> {
  const client = createPublicClient();
  const contract = createCirclesContract(client);

  const args = new Args().addU64(circleId);

  const result = await contract.read("getCircle", args);

  return deserializeCircle(result.value);
}

/**
 * Get all circle IDs for a member address
 */
export async function getCirclesByMember(
  memberAddress: string
): Promise<bigint[]> {
  const client = createPublicClient();
  const contract = createCirclesContract(client);

  const args = new Args().addString(memberAddress);

  const result = await contract.read("getCirclesByMember", args);

  return deserializeCircleIdArray(result.value);
}

/**
 * Get all circle IDs created by an address
 */
export async function getCirclesByCreator(
  creatorAddress: string
): Promise<bigint[]> {
  const client = createPublicClient();
  const contract = createCirclesContract(client);

  const args = new Args().addString(creatorAddress);

  const result = await contract.read("getCirclesByCreator", args);

  return deserializeCircleIdArray(result.value);
}

/**
 * Get all circles (returns limited list of IDs)
 */
export async function getAllCircles(): Promise<{
  total: bigint;
  circleIds: bigint[];
}> {
  const client = createPublicClient();
  const contract = createCirclesContract(client);

  const args = new Args();

  const result = await contract.read("getAllCircles", args);

  const deserArgs = new Args(result.value);
  const total = deserArgs.nextU64();
  const count = deserArgs.nextU32();

  const circleIds: bigint[] = [];
  for (let i = 0; i < count; i++) {
    circleIds.push(deserArgs.nextU64());
  }

  return { total, circleIds };
}

/**
 * Get total number of circles
 */
export async function getTotalCirclesCount(): Promise<bigint> {
  const client = createPublicClient();
  const contract = createCirclesContract(client);

  const args = new Args();

  const result = await contract.read("getTotalCirclesCount", args);

  const deserArgs = new Args(result.value);
  return deserArgs.nextU64();
}

// ============================================================================
// WRITE FUNCTIONS (Requires wallet)
// ============================================================================

/**
 * Create a new savings circle
 */
export async function createCircle(
  walletProvider: Provider,
  formData: CircleFormData
): Promise<bigint> {
  const contract = createCirclesContract(walletProvider);

  // Calculate total reserve needed
  const memberCount = formData.memberAddresses.length;
  const totalReserve =
    MassaConfig.executionReservePerRound * BigInt(memberCount);

  // Build arguments
  const args = new Args().addU32(BigInt(memberCount));

  // Add all member addresses
  for (const address of formData.memberAddresses) {
    args.addString(address);
  }

  const contributionNanoMas = masToNanoMas(formData.contributionAmount);

  args
    .addU64(contributionNanoMas)
    .addU64(formData.frequencyInPeriods)
    .addU64(formData.startPeriod);

  // Call contract
  const operation = await contract.call("createCircle", args, {
    coins: totalReserve, // Send execution reserve
    maxGas: 150_000_000n, // 150M gas as bigint
  });

  // Wait for execution with retry logic for network issues
  let events: any[] = [];
  let retries = 3;

  while (retries > 0) {
    try {
      await operation.waitFinalExecution();
      events = await operation.getFinalEvents();
      break; // Success, exit retry loop
    } catch (error: any) {
      retries--;
      if (retries === 0) {
        // Last retry failed - check if we can get events anyway
        try {
          events = await operation.getFinalEvents();
          if (events.length > 0) {
            console.log("Got events despite waitFinalExecution error");
            break;
          }
        } catch {
          // Ignore secondary error
        }
        throw new Error(
          `Transaction may have succeeded but confirmation failed: ${error.message}. Check your wallet history.`
        );
      }
      console.warn(`Retry ${3 - retries}/3: ${error.message}`);
      // Wait before retry
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  // Get events to extract circle ID

  // Parse circle ID from events
  // Event format: "CircleCreated: id=1 members=2 contribution=20000000000 deferredCallId=..."
  if (events.length > 0) {
    for (const event of events) {
      const eventData = event.data;
      // Look for CircleCreated event
      if (eventData.includes("CircleCreated:")) {
        // Parse id=X from the event string
        const idMatch = eventData.match(/id=(\d+)/);
        if (idMatch && idMatch[1]) {
          const circleId = BigInt(idMatch[1]);
          console.log("Circle created successfully with ID:", circleId);
          return circleId;
        }
      }
    }
    console.warn("Could not find CircleCreated event in:", events);
  }

  // Fallback: return 0 (needs proper implementation based on contract)
  return 0n;
}

/**
 * Deposit contribution for current round
 */
export async function depositForRound(
  walletProvider: Provider,
  circleId: bigint,
  amount: bigint
): Promise<void> {
  const contract = createCirclesContract(walletProvider);

  const args = new Args().addU64(circleId);

  const operation = await contract.call("depositForRound", args, {
    coins: amount,
    maxGas: BigInt(50_000_000), // 50M gas
  });

  await operation.waitFinalExecution();
}

// ============================================================================
// DESERIALIZATION HELPERS
// ============================================================================

function deserializeCircle(data: Uint8Array): Circle {
  const args = new Args(data);

  const id = args.nextU64();
  const creator = args.nextString();
  const memberCount = args.nextU32();
  const contributionAmount = args.nextU64();
  const currentRound = args.nextU32();
  const totalRounds = args.nextU32();
  const frequencyInPeriods = args.nextU64();
  const nextRoundPeriod = args.nextU64();
  const status = args.nextU8() as unknown as CircleStatus;
  const createdAtPeriod = args.nextU64();
  const deferredCallId = args.nextString();

  const members: Member[] = [];
  for (let i = 0; i < memberCount; i++) {
    // Members are serialized as bytes in the contract
    const memberBytes = args.nextUint8Array();
    const memberArgs = new Args(memberBytes);
    const memberAddress = memberArgs.nextString();
    const hasReceivedPayout = memberArgs.nextBool();
    const hasPaidCurrentRound = memberArgs.nextBool();
    members.push({
      address: memberAddress,
      hasReceivedPayout,
      hasPaidCurrentRound,
    });
  }

  return {
    id,
    creator,
    members,
    contributionAmount,
    currentRound: Number(currentRound),
    totalRounds: Number(totalRounds),
    frequencyInPeriods,
    nextRoundPeriod,
    status,
    createdAtPeriod,
    deferredCallId,
  };
}

function deserializeMember(data: Uint8Array): Member {
  const args = new Args(data);

  return {
    address: args.nextString(),
    hasReceivedPayout: args.nextBool(),
    hasPaidCurrentRound: args.nextBool(),
  };
}

function deserializeCircleIdArray(data: Uint8Array): bigint[] {
  const args = new Args(data);
  const count = args.nextU32();

  const circleIds: bigint[] = [];
  for (let i = 0; i < count; i++) {
    circleIds.push(args.nextU64());
  }

  return circleIds;
}
