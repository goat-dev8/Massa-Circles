<p align="center">
  <img src="https://img.shields.io/badge/Massa-Mainnet-00D4FF?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxNiIgZmlsbD0iIzAwRDRGRiIvPjwvc3ZnPg==" alt="Massa Mainnet"/>
  <img src="https://img.shields.io/badge/Smart%20Contracts-AssemblyScript-007ACC?style=for-the-badge&logo=assemblyscript" alt="AssemblyScript"/>
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB?style=for-the-badge&logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/Status-Live%20on%20Mainnet-00C853?style=for-the-badge" alt="Live"/>
</p>

<h1 align="center">
  🔄 Massa Circles
</h1>

<h3 align="center">
  <em>Autonomous Rotating Savings on Massa Blockchain</em>
</h3>

<p align="center">
  The first ROSCA (Rotating Savings and Credit Association) dApp powered by<br/>
  <strong>Massa's Autonomous Smart Contracts (ASC)</strong> - No bots, no servers, just blockchain magic! ✨
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-how-it-works">How It Works</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-smart-contract">Smart Contract</a> •
  <a href="#-testing">Testing</a>
</p>

---

## 🌟 What Makes This Special?

<table>
<tr>
<td width="50%">

### 🤖 True Autonomy

Unlike other blockchains that need external bots or keepers, Massa Circles uses **Deferred Calls** to schedule payouts automatically. Once a circle starts, everything happens on-chain!

</td>
<td width="50%">

### 💰 Trustless Savings

Pool funds with friends or strangers. Smart contract guarantees fair distribution. No middlemen, no banks, no trust required.

</td>
</tr>
<tr>
<td width="50%">

### ⚡ Guaranteed Execution

Massa validators execute scheduled calls automatically. Your payout will happen even if you're offline!

</td>
<td width="50%">

### 🔗 Fully On-Chain

All logic runs on Massa blockchain. Verify everything on the explorer. Complete transparency.

</td>
</tr>
</table>

---

## 🎯 Features

- ✅ **Create Savings Circles** - Set contribution amount, frequency, and members
- ✅ **Automatic Payouts** - ASC executes rounds without manual triggers
- ✅ **Wallet Integration** - Connect with Massa Station wallet
- ✅ **Real-time Updates** - Live balance and status tracking
- ✅ **Activity Log** - Track all deposits and payouts with explorer links
- ✅ **Automation Dashboard** - Monitor scheduled executions
- ✅ **Quick Start Mode** - Test with 1-2 minute delays

---

## 🔄 How It Works

### The ROSCA Model

```
┌─────────────────────────────────────────────────────────────────┐
│                    MASSA CIRCLES FLOW                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   👤 Alice    👤 Bob    👤 Carol                                │
│      │          │          │                                    │
│      └────┬─────┴────┬─────┘                                    │
│           │          │                                          │
│           ▼          ▼                                          │
│   ┌───────────────────────┐                                     │
│   │   CREATE CIRCLE       │                                     │
│   │   5 MAS × 3 members   │                                     │
│   │   = 15 MAS per round  │                                     │
│   └───────────┬───────────┘                                     │
│               │                                                 │
│   ════════════╪══════════════════════════════════════════       │
│               │                                                 │
│   ROUND 1     │    Everyone deposits 5 MAS                      │
│               ▼    Alice receives 15 MAS! 🎉                    │
│   ════════════╪══════════════════════════════════════════       │
│               │                                                 │
│   ROUND 2     │    Everyone deposits 5 MAS                      │
│               ▼    Bob receives 15 MAS! 🎉                      │
│   ════════════╪══════════════════════════════════════════       │
│               │                                                 │
│   ROUND 3     │    Everyone deposits 5 MAS                      │
│               ▼    Carol receives 15 MAS! 🎉                    │
│                                                                 │
│   ✅ COMPLETED - Everyone contributed 15 MAS, received 15 MAS   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Autonomous Execution Magic ✨

```
┌─────────────────────────────────────────────────────────────────┐
│                AUTONOMOUS SMART CONTRACT                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   1️⃣ CREATE CIRCLE                                              │
│      │                                                          │
│      └──► Schedules: processRound() at Period X                 │
│                         │                                       │
│   2️⃣ PERIOD X ARRIVES   │                                       │
│      │                   ▼                                      │
│      │   ┌─────────────────────────┐                            │
│      └──►│ MASSA VALIDATORS        │                            │
│          │ Auto-execute processRound│                            │
│          └───────────┬─────────────┘                            │
│                      │                                          │
│   3️⃣ PROCESS ROUND   ▼                                          │
│      ┌─────────────────────────────┐                            │
│      │ • Count deposits            │                            │
│      │ • Transfer to recipient     │                            │
│      │ • Schedule NEXT round       │──► Deferred Call           │
│      └─────────────────────────────┘                            │
│                      │                                          │
│   4️⃣ REPEAT          │                                          │
│      │               ▼                                          │
│      └──► Until all rounds complete                             │
│                                                                 │
│   🎯 NO BOTS • NO SERVERS • NO MANUAL TRIGGERS                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Massa Station Wallet](https://station.massa.net/)
- MAS tokens for transactions

### Installation

```bash
# Clone the repository
git clone https://github.com/goat-dev8/Massa-Circles.git
cd Massa-Circles

# Install frontend dependencies
cd front
npm install

# Start development server
npm run dev
```

### Environment Setup

Create `front/.env`:

```env
VITE_MASSA_RPC_URL=https://mainnet.massa.net/api/v2
VITE_CONTRACT_ADDRESS=AS1QYixVbgKKAqi5Lw4XVrcS4t2MZsfDKQkp8p6p1tuSzfFWZ4sr
```

---

## 🏗️ Architecture

```
MassaCircles/
├── 📁 contracts/                    # Smart Contract
│   └── massa-circles-contract/
│       └── assembly/
│           └── contracts/
│               └── main.ts          # AssemblyScript contract
│
├── 📁 front/                        # Frontend Application
│   └── src/
│       ├── 📁 components/           # React Components
│       │   ├── CircleCard.tsx       # Circle display card
│       │   ├── WalletModal.tsx      # Wallet connection
│       │   └── layout/              # App layout
│       │
│       ├── 📁 contexts/
│       │   └── WalletContext.tsx    # Wallet state management
│       │
│       ├── 📁 lib/massa/            # Blockchain Integration
│       │   ├── client.ts            # RPC client
│       │   ├── config.ts            # Network config
│       │   ├── contracts.ts         # Contract interactions
│       │   └── utils.ts             # Helpers
│       │
│       ├── 📁 pages/                # App Pages
│       │   ├── Index.tsx            # Dashboard
│       │   ├── CirclesExplorer.tsx  # Browse circles
│       │   ├── CircleDetail.tsx     # Circle details
│       │   ├── CreateCircle.tsx     # Create circle
│       │   ├── MyCircles.tsx        # User's circles
│       │   ├── Automation.tsx       # ASC monitoring
│       │   └── Learn.tsx            # Educational
│       │
│       └── 📁 types/
│           └── circle.ts            # TypeScript types
│
└── 📄 README.md
```

---

## 📜 Smart Contract

### Deployed Contract (Mainnet)

```
AS1QYixVbgKKAqi5Lw4XVrcS4t2MZsfDKQkp8p6p1tuSzfFWZ4sr
```

[View on Explorer →](https://explorer.massa.net/mainnet/address/AS1QYixVbgKKAqi5Lw4XVrcS4t2MZsfDKQkp8p6p1tuSzfFWZ4sr)

### Core Functions

| Function               | Description                                       |
| ---------------------- | ------------------------------------------------- |
| `createCircle()`       | Create a new savings circle with members          |
| `depositForRound()`    | Deposit contribution for current round            |
| `processRound()`       | **[AUTONOMOUS]** Execute payout and schedule next |
| `getCircle()`          | Get circle details                                |
| `getCirclesByMember()` | Get user's circles                                |

### Data Structures

```typescript
// Circle Status
enum CircleStatus {
  Active = 0, // Running
  Completed = 1, // All rounds done
  Cancelled = 2, // Cancelled
}

// Circle Data
class Circle {
  id: u64; // Unique ID
  creator: string; // Creator address
  members: Member[]; // Participants
  contributionAmount: u64; // Amount per round (nanoMAS)
  currentRound: u32; // Current round
  totalRounds: u32; // Total rounds
  frequencyInPeriods: u64; // Periods between rounds
  nextRoundPeriod: u64; // Next execution time
  status: CircleStatus; // Circle status
  deferredCallId: string; // Scheduled call ID
}
```

### ASC Implementation

```typescript
// Schedule next round payout
const targetSlot = new Slot(executionPeriod, Context.currentThread());

const deferredCallId = deferredCallRegister(
  Context.callee().toString(), // This contract
  "processRound", // Function to call
  targetSlot, // When to execute
  MAX_GAS, // Gas limit
  parameters, // Circle ID
  0 // No coins needed
);
```

---

## 🧪 Testing

### Mainnet Test Results ✅

| Test                | Status  | Details                         |
| ------------------- | ------- | ------------------------------- |
| Contract Deployment | ✅ Pass | Deployed to mainnet             |
| Circle Creation     | ✅ Pass | 2 members, 2 rounds, 5 MAS each |
| Deposit Round 1     | ✅ Pass | Both members deposited          |
| **Auto Payout R1**  | ✅ Pass | 10 MAS → Member 1 (autonomous!) |
| Deposit Round 2     | ✅ Pass | Both members deposited          |
| **Auto Payout R2**  | ✅ Pass | 10 MAS → Member 2 (autonomous!) |
| Circle Completion   | ✅ Pass | Status = Completed              |

### Test Circle Details

```
Circle ID: 1
Members: AU1bz3...Sct7, AU1ut2...d5dW
Contribution: 5 MAS per round
Rounds: 2
Total Deposited: 20 MAS
Total Paid Out: 20 MAS
Status: ✅ Completed
```

---

## 🎨 Screenshots

<table>
<tr>
<td width="50%">

### Dashboard

View your circles and upcoming payouts

</td>
<td width="50%">

### Create Circle

Set up a new savings group

</td>
</tr>
<tr>
<td width="50%">

### Circle Details

Track progress and activity

</td>
<td width="50%">

### Automation

Monitor autonomous executions

</td>
</tr>
</table>

---

## 🔧 Development

### Build Contract

```bash
cd contracts/massa-circles-contract
npm install
npm run build
```

### Deploy Contract

```bash
npm run deploy
```

### Run Frontend

```bash
cd front
npm install
npm run dev
```

### Build for Production

```bash
cd front
npm run build
```

---

## 📚 Learn More

- [Massa Documentation](https://docs.massa.net/)
- [Autonomous Smart Contracts](https://docs.massa.net/docs/build/asc)
- [Deferred Calls](https://docs.massa.net/docs/build/asc/deferred-calls)
- [massa-web3 SDK](https://www.npmjs.com/package/@massalabs/massa-web3)

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  <strong>Built with ❤️ on Massa Blockchain</strong>
</p>

<p align="center">
  <a href="https://massa.net">Massa</a> •
  <a href="https://docs.massa.net">Docs</a> •
  <a href="https://explorer.massa.net">Explorer</a>
</p>

<p align="center">
  <sub>🔄 Autonomous Savings for Everyone</sub>
</p>
