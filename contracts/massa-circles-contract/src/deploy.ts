import {
  Account,
  Args,
  JsonRpcProvider,
  Mas,
  SmartContract,
} from '@massalabs/massa-web3';
import 'dotenv/config';
import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { getScByteCode } from './utils';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Deploying Massa Circles Contract to Mainnet...\n');

// Load account from environment
const account = await Account.fromEnv();

// Connect to MAINNET
const provider = JsonRpcProvider.mainnet(account);

console.log('📍 Deployer Address:', account.address);

// Get balance
try {
  const accountInfo = await provider.getAddresses([account.address]);
  if (accountInfo && accountInfo.length > 0) {
    console.log(
      '💰 Deployer Balance:',
      accountInfo[0].candidate_balance,
      'nanoMAS\n',
    );
  }
} catch (e) {
  console.log('💰 Balance check skipped\n');
}

console.log('🔨 Deploying contract...');

// Load compiled WASM
const byteCode = getScByteCode('build', 'main.wasm');

// Constructor doesn't need arguments (we initialize internally)
const constructorArgs = new Args();

// Deploy contract
const contract = await SmartContract.deploy(
  provider,
  byteCode,
  constructorArgs,
  {
    coins: Mas.fromString('0.01'),
    maxGas: 2_000_000_000n, // 2B gas for deployment (large contract)
  },
);
console.log('✅ Contract deployed successfully!');
console.log('📍 Contract Address:', contract.address);
console.log('');

// Get deployment events
const events = await provider.getEvents({
  smartContractAddress: contract.address,
});

console.log('📋 Deployment Events:');
for (const event of events) {
  console.log('  -', event.data);
}
console.log('');

// Save deployment info
const deploymentInfo = {
  contractAddress: contract.address,
  network: 'mainnet',
  deployerAddress: account.address,
  timestamp: new Date().toISOString(),
  blockHeight: 'check explorer',
};

const deploymentsDir = join(__dirname, '..', 'deployments');
mkdirSync(deploymentsDir, { recursive: true });

const deploymentPath = join(deploymentsDir, 'massa-mainnet.json');
writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));

console.log('💾 Deployment info saved to:', deploymentPath);
console.log('');
console.log('🎉 Deployment complete!');
console.log(
  '🔍 View on Explorer: https://explorer.massa.net/mainnet/address/' +
    contract.address,
);
