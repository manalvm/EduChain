# EduChain — Web3 Exam & Soulbound NFT Certification System

## Overview

EduChain is a decentralized Web3-based examination and certification platform built on Ethereum Sepolia.

The system allows students to:

* Connect their MetaMask wallet
* Pay an on-chain exam fee
* Take a blockchain-based assessment
* Receive a Soulbound NFT certificate after passing
* Verify certificates directly from the blockchain

The platform combines:

* Smart Contracts (Solidity)
* React Frontend
* MetaMask Integration
* Ethers.js
* AI-based feedback analysis
* ERC-721 Soulbound NFTs
* Signature verification using ECDSA

---

# Main Features

## Secure Wallet Authentication

Students authenticate using MetaMask wallets.

## Blockchain-Based Exam Sessions

Every paid exam creates a secure session stored on-chain.

## Soulbound NFT Certificates

Passed students receive non-transferable ERC-721 certificates.

## Anti-Cheat Protection

The system uses:

* Session validation
* Signature verification
* Session expiration
* Attempt limitations
* Wallet banning after repeated failures

## AI Performance Analysis

After the quiz, students receive automated performance feedback.

## Certificate Verification

Anyone can verify certificate ownership using wallet addresses.

---

# Tech Stack

## Frontend

* React.js
* Ethers.js
* Axios
* Inline CSS Styling

## Blockchain

* Solidity
* OpenZeppelin Contracts
* Ethereum Sepolia Testnet

## Security

* ReentrancyGuard
* ECDSA Signature Verification
* Access Control Modifiers
* Soulbound NFT Restrictions

---

# Smart Contract Architecture

## Main Contract

Contract Name:

```solidity
EduChain
```

### Core Functionalities

* Pay exam fee
* Start exam sessions
* Submit signed results
* Mint NFT certificates
* Ban failed students
* Verify certification status

---

# Contract Security Features

## Reentrancy Protection

The contract uses:

```solidity
ReentrancyGuard
```

To protect payment and minting operations.

---

## Access Control

Critical functions use modifiers:

```solidity
onlyOwner
onlyValidator
```

This prevents unauthorized access.

---

## Signature Verification

Exam results are validated using:

```solidity
ECDSA.recover()
```

This ensures results are approved by the validator.

---

## Soulbound NFT Logic

Transfers and approvals are disabled:

```solidity
revert("EduChain: non-transferable")
```

Certificates cannot be sold or transferred.

---

# Frontend Pages

## Assessment Page

Allows students to:

* Connect wallet
* Pay exam fee
* Start quiz
* View results
* Mint NFT certificate

---

## Result Page

Displays:

* Score
* Attempts
* Completion time
* AI analysis
* NFT minting section

---

## Verify Page

Used to:

* Verify NFT certificate ownership
* Display blockchain certification status

---

# Project Flow

## Step 1 — Connect Wallet

Student connects MetaMask.

## Step 2 — Pay Exam Fee

Student pays 0.01 ETH.

## Step 3 — Start Session

Blockchain creates secure session.

## Step 4 — Take Quiz

Student completes assessment.

## Step 5 — Submit Result

Validator signs and submits results.

## Step 6 — NFT Minting

Passed students receive Soulbound NFT certificate.

---

# Folder Structure

```bash
src/
 ├── components/
 │    ├── Navbar.jsx
 │    ├── Quiz.jsx
 │    ├── Result.jsx
 │    ├── Verify.jsx
 │
 ├── App.jsx
 ├── main.jsx

contracts/
 ├── EduChain.sol
```

---

# Important Files Explanation

## EduChain.sol

Main smart contract containing:

* Payment logic
* Session management
* NFT minting
* Security validation
* Soulbound implementation

---

## App.jsx

Controls:

* Navigation
* Wallet state
* Blockchain status
* Quiz flow
* Result flow

---

## Quiz.jsx

Handles:

* Questions
* Timer
* Answer validation
* Quiz completion

---

## Result.jsx

Displays:

* Final score
* AI analysis
* NFT minting UI
* Etherscan transaction links

---

## Verify.jsx

Checks blockchain data to verify certificates.

---

# Deployment Information

## Network

Ethereum Sepolia Testnet

## Wallet Integration

MetaMask

## Blockchain Explorer

Sepolia Etherscan

---

# Gas & Performance Considerations

The project minimizes unnecessary blockchain storage and transactions by:

* Using compact student structs
* Limiting writes to essential data
* Preventing duplicate sessions
* Avoiding unnecessary NFT transfers

---

# Future Improvements

Potential future upgrades:

* IPFS metadata storage
* Dynamic NFT certificates
* Multi-course support
* DAO-based validators
* On-chain leaderboard system
* zkProof-based anti-cheat systems

---

# Conclusion

EduChain demonstrates how blockchain technology can improve educational certification systems using:

* Decentralization
* Transparency
* Security
* Immutable certification
* Web3 identity verification

The project combines smart contract security with a modern React frontend to create a complete decentralized certification ecosystem.

---

# Authors

Manal Mahmoud || Shahd Ibrahim 
