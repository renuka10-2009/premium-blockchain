# CertiChain — Premium Blockchain Certificate Verification

A full-stack-ready academic project using **Solidity + Ethereum + MetaMask + ethers.js + Vite**.

## What is genuinely on-chain?
- The Solidity contract stores a SHA-256 fingerprint, issuer wallet, issue timestamp and revocation status.
- Certificate ID is converted to a hash before being sent to the contract.
- The browser recomputes the certificate fingerprint and compares it with the value read from Ethereum.
- Only the institution wallet that deployed the contract can issue or revoke records.
- Student name, course, institution and other personal details are **not written to the blockchain**.

## Requirements
- Node.js 20 or newer
- MetaMask browser extension
- For public deployment: Sepolia test ETH and an RPC endpoint

## 1. Install dependencies
```bash
npm install
```

## 2. Start a local Ethereum blockchain (terminal 1)
```bash
npm run chain
```
Keep this terminal running. Hardhat prints test accounts. Import one of the test accounts into a separate MetaMask development profile. Never use a real wallet or mainnet funds for local testing.

## 3. Compile and deploy (terminal 2)
```bash
npm run compile
npm run deploy:local
```
The deployed address is written to `deployments/31337.json`.

## 4. Configure the frontend
Edit `src/config.js`:
- Set `CONTRACT_ADDRESS` to the address printed by the deploy command.
- Set `CHAIN_ID` to `31337` for the local Hardhat network.

In MetaMask, add a network:
- Network name: Hardhat Local
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Currency symbol: `ETH`

Connect the same deployer account used by Hardhat. This account is the contract owner/admin.

## 5. Start the website
```bash
npm run dev
```
Open the local URL printed by Vite. Connect MetaMask, issue a certificate, then verify it from the public verification page.

## Sepolia testnet deployment
1. Create a dedicated test wallet. Fund it with Sepolia test ETH.
2. Copy `.env.example` to `.env` and fill `SEPOLIA_RPC_URL` and `DEPLOYER_PRIVATE_KEY`.
3. Never share or commit `.env`; `.gitignore` excludes it.
4. Deploy:
```bash
npm run compile
npm run deploy:sepolia
```
5. Copy the deployed contract address into `src/config.js`, set `CHAIN_ID = 11155111`, and set MetaMask to Sepolia.
6. Run `npm run dev` or build with `npm run build`.

## Project structure
```
contracts/CertificateRegistry.sol   Solidity smart contract
scripts/deploy.js                   Deployment script
src/main.js                          Frontend and wallet interaction
src/config.js                        Contract address, chain ID and ABI
src/style.css                        Premium responsive UI
hardhat.config.cjs                   Hardhat networks and compiler
```

## Important production notes
- This is a deployable project source, not a claim that a contract has already been deployed. A real on-chain deployment requires your wallet approval, gas and RPC configuration.
- Local Hardhat chain is for development; Sepolia is a public Ethereum test network. Mainnet deployment requires a security review and real gas funds.
- The initial contract owner is the deploying wallet. Protect that wallet; consider multisig governance for a real institution.
- On-chain data is public and permanent. This design stores hashes, not student personal data. Keep the original certificate document and its metadata in a secure institutional system.
- Before real institutional use, add role-based access control, audit logging, backups, privacy/legal review, smart-contract audit and secure hosting.
- Hash canonicalization must remain identical between issue and verification. The UI uses normalized Certificate ID (lowercase) and fixed JSON field ordering.
