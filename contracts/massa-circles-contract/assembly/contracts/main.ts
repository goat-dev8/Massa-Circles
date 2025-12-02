/**
 * Massa Circles - Trustless Savings Circle (ROSCA) Smart Contract
 *
 * Uses Autonomous Smart Contracts (ASC) + Deferred Calls for automated execution
 */

import {
  Args,
  bytesToU64,
  stringToBytes,
  u64ToBytes,
} from '@massalabs/as-types';
import {
  Address,
  Context,
  deferredCallQuote,
  deferredCallRegister,
  generateEvent,
  Slot,
  Storage,
  transferCoins,
} from '@massalabs/massa-as-sdk';

// ============================================================================
// CONSTANTS
// ============================================================================

const MAX_GAS_FOR_ROUND_EXECUTION: u64 = 50_000_000; // 50M gas for processing a round
const EXECUTION_RESERVE_PER_ROUND: u64 = 1_000_000_000; // 1.0 MAS reserve per round
const EXECUTION_BUFFER_PERIODS: u64 = 1; // Execute 1 period after scheduled time
const MIN_MEMBERS: u8 = 2;
const MAX_MEMBERS: u8 = 50;
const MIN_CONTRIBUTION: u64 = 100_000_000; // 0.1 MAS minimum

// Storage keys
const NEXT_CIRCLE_ID_KEY = stringToBytes('nextCircleId');
const TOTAL_CIRCLES_KEY = stringToBytes('totalCircles');

// ============================================================================
// ENUMS
// ============================================================================

enum CircleStatus {
  Active = 0,
  Completed = 1,
  Cancelled = 2,
}

// ============================================================================
// DATA STRUCTURES
// ============================================================================

class Member {
  address: string;
  hasReceivedPayout: bool;
  hasPaidCurrentRound: bool;

  constructor(address: string) {
    this.address = address;
    this.hasReceivedPayout = false;
    this.hasPaidCurrentRound = false;
  }

  serialize(): StaticArray<u8> {
    return new Args()
      .add(this.address)
      .add(this.hasReceivedPayout)
      .add(this.hasPaidCurrentRound)
      .serialize();
  }

  static deserialize(data: StaticArray<u8>): Member {
    const args = new Args(data);
    const member = new Member(args.nextString().unwrap());
    member.hasReceivedPayout = args.nextBool().unwrap();
    member.hasPaidCurrentRound = args.nextBool().unwrap();
    return member;
  }
}

class Circle {
  id: u64;
  creator: string;
  members: Member[];
  contributionAmount: u64; // Amount in nanoMAS
  currentRound: u32;
  totalRounds: u32;
  frequencyInPeriods: u64; // How many periods between rounds
  nextRoundPeriod: u64; // When the next round should execute
  status: CircleStatus;
  createdAtPeriod: u64;
  deferredCallId: string; // ID of the scheduled deferred call

  constructor(
    id: u64,
    creator: string,
    members: Member[],
    contributionAmount: u64,
    totalRounds: u32,
    frequencyInPeriods: u64,
    startPeriod: u64,
  ) {
    this.id = id;
    this.creator = creator;
    this.members = members;
    this.contributionAmount = contributionAmount;
    this.currentRound = 0;
    this.totalRounds = totalRounds;
    this.frequencyInPeriods = frequencyInPeriods;
    this.nextRoundPeriod = startPeriod;
    this.status = CircleStatus.Active;
    this.createdAtPeriod = Context.currentPeriod();
    this.deferredCallId = '';
  }

  serialize(): StaticArray<u8> {
    const args = new Args()
      .add(this.id)
      .add(this.creator)
      .add(u32(this.members.length))
      .add(this.contributionAmount)
      .add(this.currentRound)
      .add(this.totalRounds)
      .add(this.frequencyInPeriods)
      .add(this.nextRoundPeriod)
      .add(u8(this.status))
      .add(this.createdAtPeriod)
      .add(this.deferredCallId);

    // Serialize members array
    for (let i = 0; i < this.members.length; i++) {
      args.add(this.members[i].serialize());
    }

    return args.serialize();
  }

  static deserialize(data: StaticArray<u8>): Circle {
    const args = new Args(data);

    const id = args.nextU64().unwrap();
    const creator = args.nextString().unwrap();
    const memberCount = args.nextU32().unwrap();
    const contributionAmount = args.nextU64().unwrap();
    const currentRound = args.nextU32().unwrap();
    const totalRounds = args.nextU32().unwrap();
    const frequencyInPeriods = args.nextU64().unwrap();
    const nextRoundPeriod = args.nextU64().unwrap();
    const status = args.nextU8().unwrap() as CircleStatus;
    const createdAtPeriod = args.nextU64().unwrap();
    const deferredCallId = args.nextString().unwrap();

    // Deserialize members
    const members: Member[] = [];
    for (let i: u32 = 0; i < memberCount; i++) {
      const memberData = args.nextBytes().unwrap();
      members.push(Member.deserialize(memberData));
    }

    const circle = new Circle(
      id,
      creator,
      members,
      contributionAmount,
      totalRounds,
      frequencyInPeriods,
      nextRoundPeriod,
    );
    circle.currentRound = currentRound;
    circle.status = status;
    circle.createdAtPeriod = createdAtPeriod;
    circle.deferredCallId = deferredCallId;

    return circle;
  }
}

// ============================================================================
// STORAGE HELPERS
// ============================================================================

function getNextCircleId(): u64 {
  if (!Storage.has(NEXT_CIRCLE_ID_KEY)) {
    return 1;
  }
  return bytesToU64(Storage.get(NEXT_CIRCLE_ID_KEY));
}

function setNextCircleId(id: u64): void {
  Storage.set(NEXT_CIRCLE_ID_KEY, u64ToBytes(id));
}

function getTotalCircles(): u64 {
  if (!Storage.has(TOTAL_CIRCLES_KEY)) {
    return 0;
  }
  return bytesToU64(Storage.get(TOTAL_CIRCLES_KEY));
}

function setTotalCircles(count: u64): void {
  Storage.set(TOTAL_CIRCLES_KEY, u64ToBytes(count));
}

function getCircleKey(id: u64): StaticArray<u8> {
  return stringToBytes('circle_' + id.toString());
}

function getMemberCirclesKey(address: string): StaticArray<u8> {
  return stringToBytes('member_' + address + '_circles');
}

function getCreatorCirclesKey(address: string): StaticArray<u8> {
  return stringToBytes('creator_' + address + '_circles');
}

function saveCircle(circle: Circle): void {
  Storage.set(getCircleKey(circle.id), circle.serialize());
}

function loadCircle(id: u64): Circle {
  const key = getCircleKey(id);
  assert(Storage.has(key), 'Circle does not exist');
  return Circle.deserialize(Storage.get(key));
}

function addCircleToMember(memberAddress: string, circleId: u64): void {
  const key = getMemberCirclesKey(memberAddress);
  let circleIds: u64[] = [];

  if (Storage.has(key)) {
    const data = Storage.get(key);
    const args = new Args(data);
    const count = args.nextU32().unwrap();
    for (let i: u32 = 0; i < count; i++) {
      circleIds.push(args.nextU64().unwrap());
    }
  }

  circleIds.push(circleId);

  const argsOut = new Args().add(u32(circleIds.length));
  for (let i = 0; i < circleIds.length; i++) {
    argsOut.add(circleIds[i]);
  }
  Storage.set(key, argsOut.serialize());
}

function addCircleToCreator(creatorAddress: string, circleId: u64): void {
  const key = getCreatorCirclesKey(creatorAddress);
  let circleIds: u64[] = [];

  if (Storage.has(key)) {
    const data = Storage.get(key);
    const args = new Args(data);
    const count = args.nextU32().unwrap();
    for (let i: u32 = 0; i < count; i++) {
      circleIds.push(args.nextU64().unwrap());
    }
  }

  circleIds.push(circleId);

  const argsOut = new Args().add(u32(circleIds.length));
  for (let i = 0; i < circleIds.length; i++) {
    argsOut.add(circleIds[i]);
  }
  Storage.set(key, argsOut.serialize());
}

// ============================================================================
// CONSTRUCTOR
// ============================================================================

/**
 * Called once when contract is deployed
 */
export function constructor(_: StaticArray<u8>): void {
  assert(Context.isDeployingContract(), 'Not deploying context');

  // Initialize contract state
  setNextCircleId(1);
  setTotalCircles(0);

  generateEvent('MassaCircles contract deployed');
}

// ============================================================================
// PUBLIC FUNCTIONS
// ============================================================================

/**
 * Create a new savings circle with automatic round execution
 *
 * @param binaryArgs - Serialized arguments:
 *   - memberCount: u32 - Number of members
 *   - memberAddresses: string[] - Array of member addresses (including creator)
 *   - contributionAmount: u64 - Amount each member contributes per round (nanoMAS)
 *   - frequencyInPeriods: u64 - Number of periods between rounds
 *   - startPeriod: u64 - Period number when first round should execute
 */
export function createCircle(binaryArgs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(binaryArgs);

  // Parse arguments
  const memberCount = args.nextU32().unwrap();
  assert(memberCount >= u32(MIN_MEMBERS), 'Too few members');
  assert(memberCount <= u32(MAX_MEMBERS), 'Too many members');

  const memberAddresses: string[] = [];
  for (let i: u32 = 0; i < memberCount; i++) {
    memberAddresses.push(args.nextString().unwrap());
  }

  const contributionAmount = args.nextU64().unwrap();
  assert(contributionAmount >= MIN_CONTRIBUTION, 'Contribution too low');

  const frequencyInPeriods = args.nextU64().unwrap();
  assert(frequencyInPeriods > 0, 'Frequency must be positive');

  const startPeriod = args.nextU64().unwrap();
  const currentPeriod = Context.currentPeriod();
  assert(startPeriod > currentPeriod, 'Start period must be in future');

  const creator = Context.caller().toString();

  // Validate creator is in member list
  let creatorInList = false;
  for (let i = 0; i < memberAddresses.length; i++) {
    if (memberAddresses[i] == creator) {
      creatorInList = true;
      break;
    }
  }
  assert(creatorInList, 'Creator must be a member');

  // Calculate total execution reserve needed
  const totalRounds: u32 = memberCount;
  const totalReserve = EXECUTION_RESERVE_PER_ROUND * u64(totalRounds);
  const coinsReceived = Context.transferredCoins();

  assert(
    coinsReceived >= totalReserve,
    'Insufficient coins for execution reserve. Need ' +
      totalReserve.toString() +
      ' nanoMAS',
  );

  // Create circle
  const circleId = getNextCircleId();
  const members: Member[] = [];
  for (let i = 0; i < memberAddresses.length; i++) {
    members.push(new Member(memberAddresses[i]));
  }

  const circle = new Circle(
    circleId,
    creator,
    members,
    contributionAmount,
    totalRounds,
    frequencyInPeriods,
    startPeriod,
  );

  // Schedule first round execution using deferred calls
  const executionPeriod = startPeriod + EXECUTION_BUFFER_PERIODS;
  const currentThread = Context.currentThread(); // Use current thread for proper execution
  const targetSlot = new Slot(executionPeriod, currentThread);

  // Prepare parameters for deferred call
  const roundParams = new Args().add(circleId).serialize();
  const paramsSize = u64(roundParams.length);

  // Get quote for booking fee
  const bookingFee = deferredCallQuote(
    targetSlot,
    MAX_GAS_FOR_ROUND_EXECUTION,
    paramsSize,
  );

  // Verify booking fee is within budget
  assert(
    bookingFee <= EXECUTION_RESERVE_PER_ROUND,
    'Booking fee (' +
      bookingFee.toString() +
      ') exceeds reserve (' +
      EXECUTION_RESERVE_PER_ROUND.toString() +
      ')',
  );

  generateEvent(
    'DeferredCallQuote: fee=' +
      bookingFee.toString() +
      ' slot=(' +
      executionPeriod.toString() +
      ',' +
      currentThread.toString() +
      ')',
  );

  // Register the deferred call (GUARANTEED EXECUTION)
  const deferredCallId = deferredCallRegister(
    Context.callee().toString(), // This contract
    'processRound', // Function to call
    targetSlot,
    MAX_GAS_FOR_ROUND_EXECUTION,
    roundParams,
    0, // No coins to transfer
  );

  circle.deferredCallId = deferredCallId;

  // Save circle
  saveCircle(circle);

  // Update indexes
  setNextCircleId(circleId + 1);
  setTotalCircles(getTotalCircles() + 1);

  // Add to member and creator indexes
  addCircleToCreator(creator, circleId);
  for (let i = 0; i < memberAddresses.length; i++) {
    addCircleToMember(memberAddresses[i], circleId);
  }

  generateEvent(
    'CircleCreated: id=' +
      circleId.toString() +
      ' members=' +
      memberCount.toString() +
      ' contribution=' +
      contributionAmount.toString() +
      ' deferredCallId=' +
      deferredCallId,
  );

  return new Args().add(circleId).serialize();
}

/**
 * Process a round - called automatically by deferred calls (ASC)
 *
 * Flow:
 * 1. First call (currentRound=0): Activates the circle, sets currentRound=1, schedules payout
 * 2. Subsequent calls: Distributes deposited funds to recipient, advances round
 *
 * @param binaryArgs - Serialized arguments containing circle ID
 */
export function processRound(binaryArgs: StaticArray<u8>): void {
  const args = new Args(binaryArgs);
  const circleId = args.nextU64().unwrap();

  generateEvent(
    'ProcessRoundStarted: circleId=' +
      circleId.toString() +
      ' currentPeriod=' +
      Context.currentPeriod().toString(),
  );

  const circle = loadCircle(circleId);

  generateEvent(
    'ProcessRoundDebug: circleId=' +
      circleId.toString() +
      ' status=' +
      circle.status.toString() +
      ' currentRound=' +
      circle.currentRound.toString() +
      ' totalRounds=' +
      circle.totalRounds.toString(),
  );

  // Don't use assert - use graceful handling to avoid reverting the deferred call
  if (circle.status != CircleStatus.Active) {
    generateEvent(
      'ProcessRoundSkipped: circleId=' +
        circleId.toString() +
        ' reason=notActive status=' +
        circle.status.toString(),
    );
    return;
  }

  // Check if circle is already completed (currentRound > totalRounds means all done)
  if (circle.currentRound > circle.totalRounds) {
    generateEvent(
      'ProcessRoundSkipped: circleId=' +
        circleId.toString() +
        ' reason=allRoundsCompleted currentRound=' +
        circle.currentRound.toString() +
        ' totalRounds=' +
        circle.totalRounds.toString(),
    );
    circle.status = CircleStatus.Completed;
    saveCircle(circle);
    return;
  }

  // PHASE 1: First execution - activate the circle (Round 0 -> Round 1)
  if (circle.currentRound == 0) {
    circle.currentRound = 1;

    // Schedule the payout execution after frequency period (gives members time to deposit)
    const nextExecutionPeriod =
      Context.currentPeriod() + circle.frequencyInPeriods;
    circle.nextRoundPeriod = nextExecutionPeriod;

    const executionPeriod = nextExecutionPeriod + EXECUTION_BUFFER_PERIODS;
    const currentThread = Context.currentThread();
    const targetSlot = new Slot(executionPeriod, currentThread);

    const roundParams = new Args().add(circleId).serialize();

    const deferredCallId = deferredCallRegister(
      Context.callee().toString(),
      'processRound',
      targetSlot,
      MAX_GAS_FOR_ROUND_EXECUTION,
      roundParams,
      0,
    );

    circle.deferredCallId = deferredCallId;
    saveCircle(circle);

    generateEvent(
      'CircleActivated: circleId=' +
        circleId.toString() +
        ' round=1 nextPayoutPeriod=' +
        nextExecutionPeriod.toString() +
        ' deferredCallId=' +
        deferredCallId,
    );
    return;
  }

  // PHASE 2: Process payout for current round
  // Count deposits and calculate total deposited
  let paidCount: u32 = 0;
  let totalDeposited: u64 = 0;
  for (let i = 0; i < circle.members.length; i++) {
    if (circle.members[i].hasPaidCurrentRound) {
      paidCount += 1;
      totalDeposited += circle.contributionAmount;
    }
  }

  generateEvent(
    'ProcessRoundPayoutCheck: circleId=' +
      circleId.toString() +
      ' round=' +
      circle.currentRound.toString() +
      ' paidCount=' +
      paidCount.toString() +
      ' totalMembers=' +
      circle.members.length.toString() +
      ' totalDeposited=' +
      totalDeposited.toString(),
  );

  // Get current recipient (round 1 = member 0, round 2 = member 1, etc.)
  const recipientIndex = (circle.currentRound - 1) % u32(circle.members.length);
  const recipientMember = circle.members[recipientIndex];
  const recipientAddress = recipientMember.address;

  // Transfer deposited funds to recipient (only what was actually deposited)
  if (totalDeposited > 0) {
    transferCoins(new Address(recipientAddress), totalDeposited);
    generateEvent(
      'PayoutSent: circleId=' +
        circleId.toString() +
        ' recipient=' +
        recipientAddress +
        ' amount=' +
        totalDeposited.toString(),
    );
  } else {
    generateEvent(
      'PayoutSkipped: circleId=' +
        circleId.toString() +
        ' reason=noDeposits recipient=' +
        recipientAddress,
    );
  }

  // Mark recipient as having received payout
  recipientMember.hasReceivedPayout = true;

  // Reset all members' payment status for next round
  for (let i = 0; i < circle.members.length; i++) {
    circle.members[i].hasPaidCurrentRound = false;
  }

  // Advance round
  circle.currentRound += 1;

  // Check if circle is complete
  if (circle.currentRound > circle.totalRounds) {
    circle.status = CircleStatus.Completed;
    saveCircle(circle);

    generateEvent(
      'CircleCompleted: circleId=' +
        circleId.toString() +
        ' totalRoundsCompleted=' +
        circle.totalRounds.toString(),
    );
    return;
  }

  // Schedule next round payout
  const nextRoundPeriod = Context.currentPeriod() + circle.frequencyInPeriods;
  circle.nextRoundPeriod = nextRoundPeriod;

  const executionPeriod = nextRoundPeriod + EXECUTION_BUFFER_PERIODS;
  const currentThread = Context.currentThread();
  const targetSlot = new Slot(executionPeriod, currentThread);

  const roundParams = new Args().add(circleId).serialize();

  const deferredCallId = deferredCallRegister(
    Context.callee().toString(),
    'processRound',
    targetSlot,
    MAX_GAS_FOR_ROUND_EXECUTION,
    roundParams,
    0,
  );

  circle.deferredCallId = deferredCallId;
  saveCircle(circle);

  generateEvent(
    'RoundProcessed: circleId=' +
      circleId.toString() +
      ' completedRound=' +
      (circle.currentRound - 1).toString() +
      ' recipient=' +
      recipientAddress +
      ' amountPaid=' +
      totalDeposited.toString() +
      ' paidMembers=' +
      paidCount.toString() +
      ' nextRound=' +
      circle.currentRound.toString() +
      ' nextDeferredCallId=' +
      deferredCallId,
  );
}

/**
 * Deposit contribution for current round
 * Note: In this simple version, funds are sent directly when calling processRound.
 * This function can be used to pre-fund the contract if needed.
 *
 * @param binaryArgs - Serialized arguments containing circle ID
 */
export function depositForRound(binaryArgs: StaticArray<u8>): void {
  const args = new Args(binaryArgs);
  const circleId = args.nextU64().unwrap();

  const circle = loadCircle(circleId);
  const caller = Context.caller().toString();

  // Find member
  let memberIndex = -1;
  for (let i = 0; i < circle.members.length; i++) {
    if (circle.members[i].address == caller) {
      memberIndex = i;
      break;
    }
  }

  assert(memberIndex >= 0, 'Not a member of this circle');

  const coinsReceived = Context.transferredCoins();
  assert(
    coinsReceived >= circle.contributionAmount,
    'Insufficient contribution amount',
  );

  circle.members[memberIndex].hasPaidCurrentRound = true;
  saveCircle(circle);

  generateEvent(
    'DepositReceived: circleId=' +
      circleId.toString() +
      ' member=' +
      caller +
      ' amount=' +
      coinsReceived.toString(),
  );
}

// ============================================================================
// VIEW FUNCTIONS (READ-ONLY)
// ============================================================================

/**
 * Get circle details by ID
 */
export function getCircle(binaryArgs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(binaryArgs);
  const circleId = args.nextU64().unwrap();

  const circle = loadCircle(circleId);
  return circle.serialize();
}

/**
 * Get all circle IDs for a member
 */
export function getCirclesByMember(
  binaryArgs: StaticArray<u8>,
): StaticArray<u8> {
  const args = new Args(binaryArgs);
  const memberAddress = args.nextString().unwrap();

  const key = getMemberCirclesKey(memberAddress);

  if (!Storage.has(key)) {
    return new Args().add(u32(0)).serialize();
  }

  return Storage.get(key);
}

/**
 * Get all circle IDs created by an address
 */
export function getCirclesByCreator(
  binaryArgs: StaticArray<u8>,
): StaticArray<u8> {
  const args = new Args(binaryArgs);
  const creatorAddress = args.nextString().unwrap();

  const key = getCreatorCirclesKey(creatorAddress);

  if (!Storage.has(key)) {
    return new Args().add(u32(0)).serialize();
  }

  return Storage.get(key);
}

/**
 * Get all circles (returns array of IDs up to a limit)
 */
export function getAllCircles(_: StaticArray<u8>): StaticArray<u8> {
  const totalCircles = getTotalCircles();
  const limit = totalCircles > 100 ? 100 : totalCircles; // Max 100 circles

  const argsOut = new Args().add(totalCircles).add(u32(limit));

  for (let i: u64 = 1; i <= limit; i++) {
    if (Storage.has(getCircleKey(i))) {
      argsOut.add(i);
    }
  }

  return argsOut.serialize();
}

/**
 * Get total number of circles
 */
export function getTotalCirclesCount(_: StaticArray<u8>): StaticArray<u8> {
  return new Args().add(getTotalCircles()).serialize();
}
