/**
 * TypeScript types matching the Massa Circles smart contract structures
 */

export enum CircleStatus {
  Active = 0,
  Completed = 1,
  Cancelled = 2,
}

export interface Member {
  address: string;
  hasReceivedPayout: boolean;
  hasPaidCurrentRound: boolean;
}

export interface Circle {
  id: bigint;
  creator: string;
  members: Member[];
  contributionAmount: bigint; // nanoMAS
  currentRound: number;
  totalRounds: number;
  frequencyInPeriods: bigint;
  nextRoundPeriod: bigint;
  status: CircleStatus;
  createdAtPeriod: bigint;
  deferredCallId: string;
}

export interface CircleFormData {
  memberAddresses: string[];
  contributionAmount: string; // MAS as string
  frequencyInPeriods: bigint;
  startPeriod: bigint;
}

export interface NetworkTime {
  currentPeriod: bigint;
  t0Ms: number;
}
