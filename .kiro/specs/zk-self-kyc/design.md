# Design Document

## Overview

The ZK Self-KYC platform is a single-page application (SPA) built with React, TypeScript, and shadcn/ui components. It operates entirely client-side, using Web3 wallet integration for identity attestation and zero-knowledge proof libraries for privacy-preserving verification. The application stores user data locally in browser storage and generates cryptographic proofs that can be verified without revealing underlying personal information.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    A[User Browser] --> B[React SPA]
    B --> C[Wallet Integration]
    B --> D[ZK Proof Engine]
    B --> E[Local Storage]
    B --> F[Verification Module]
    
    C --> G[MetaMask/WalletConnect]
    D --> H[snarkjs Library]
    E --> I[Browser IndexedDB]
    F --> J[Proof Validator]
    
    K[External Services] --> F
```

### Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **UI Components**: shadcn/ui with Tailwind CSS
- **Wallet Integration**: wagmi + viem for Ethereum wallet connectivity
- **ZK Proofs**: snarkjs for zero-knowledge proof generation and verification
- **State Management**: Zustand for lightweight state management
- **Local Storage**: IndexedDB via Dexie.js for persistent claim storage
- **Build Tool**: Vite for fast development and optimized builds

## Components and Interfaces

### Core Components

#### 1. WalletConnection Component
```typescript
interface WalletConnectionProps {
  onConnect: (address: string) => void;
  onDisconnect: () => void;
}
```
- Handles wallet connection/disconnection
- Displays connection status and user address
- Supports multiple wallet providers (MetaMask, WalletConnect, etc.)

#### 2. ClaimCreation Component
```typescript
interface IdentityClaim {
  birthYear: number;
  country: string;
  isHuman: boolean;
  timestamp: number;
  signature: string;
  walletAddress: string;
}
```
- Form for creating identity attestations
- Validates input data
- Generates wallet signature for claims
- Stores signed claims locally

#### 3. ProofGeneration Component
```typescript
interface ProofRequest {
  type: 'age' | 'country' | 'humanity';
  requirement: string; // e.g., ">=18", "CA", "true"
  claimId: string;
}

interface ZKProof {
  proof: any; // snarkjs proof object
  publicSignals: string[];
  proofType: string;
  timestamp: number;
}
```
- Generates ZK proofs from signed claims
- Supports multiple proof types
- Creates shareable proof tokens

#### 4. ProofVerification Component
```typescript
interface VerificationResult {
  isValid: boolean;
  proofType: string;
  requirementMet: boolean;
  timestamp: number;
  error?: string;
}
```
- Verifies submitted ZK proofs
- Displays verification results
- Provides integration examples

### Data Models

#### Identity Claim Structure
```typescript
interface StoredClaim {
  id: string;
  claim: IdentityClaim;
  createdAt: Date;
  lastUsed: Date;
}
```

#### Proof Circuit Inputs
```typescript
interface CircuitInputs {
  // Private inputs (not revealed)
  birthYear: number;
  countryCode: number;
  isHuman: number;
  signature: string[];
  
  // Public inputs (revealed in proof)
  minAge: number;
  requiredCountry: number;
  walletAddress: string;
  timestamp: number;
}
```

## Architecture

### ZK Circuit Design

The system uses three main circuits for different proof types:

1. **Age Verification Circuit**
   - Private: actual birth year, signature
   - Public: minimum age requirement, current year, wallet address
   - Constraint: currentYear - birthYear >= minAge

2. **Country Verification Circuit**
   - Private: actual country code, signature
   - Public: required country code, wallet address
   - Constraint: actualCountry == requiredCountry

3. **Humanity Verification Circuit**
   - Private: humanity flag, signature
   - Public: wallet address
   - Constraint: isHuman == 1

### Wallet Integration Flow

```mermaid
sequenceDiagram
    participant U as User
    participant W as Wallet
    participant A as App
    participant S as Storage
    
    U->>A: Connect Wallet
    A->>W: Request Connection
    W->>A: Return Address
    U->>A: Create Claim
    A->>W: Sign Claim Data
    W->>A: Return Signature
    A->>S: Store Signed Claim
    U->>A: Generate Proof
    A->>A: Create ZK Proof
    A->>U: Return Proof Token
```

### Local Storage Schema

```typescript
interface LocalStorageSchema {
  claims: {
    id: string;
    data: StoredClaim;
  }[];
  
  proofs: {
    id: string;
    proof: ZKProof;
    claimId: string;
    createdAt: Date;
  }[];
  
  settings: {
    preferredWallet: string;
    theme: 'light' | 'dark';
    autoConnect: boolean;
  };
}
```

## Error Handling

### Wallet Connection Errors
- Network mismatch handling
- Wallet rejection scenarios
- Connection timeout management
- Fallback wallet options

### ZK Proof Generation Errors
- Invalid claim data validation
- Circuit compilation failures
- Proof generation timeouts
- Memory limitations handling

### Verification Errors
- Malformed proof handling
- Invalid signature detection
- Expired proof management
- Network verification failures

### User Experience Error Handling
- Clear error messages with suggested actions
- Graceful degradation for unsupported features
- Retry mechanisms for transient failures
- Help documentation links

## Testing Strategy

### Unit Testing
- Component rendering and interaction tests
- ZK proof generation and verification logic
- Wallet integration mock testing
- Local storage operations testing
- Form validation and error handling

### Integration Testing
- End-to-end user flows (claim creation → proof generation → verification)
- Wallet connection across different providers
- Cross-browser compatibility testing
- Mobile responsiveness testing

### ZK Circuit Testing
- Circuit constraint verification
- Proof generation with various inputs
- Verification with valid/invalid proofs
- Performance benchmarking for proof generation times

### Security Testing
- Signature validation testing
- Proof tampering detection
- Local storage security validation
- Input sanitization testing

### Performance Testing
- Proof generation time optimization
- Memory usage during circuit operations
- Bundle size optimization
- Loading time measurements

## Implementation Considerations

### Privacy and Security
- All sensitive data remains client-side
- ZK proofs reveal no personal information
- Wallet signatures provide authenticity
- Local storage encryption for sensitive claims

### Scalability
- Modular circuit design for easy extension
- Efficient proof caching mechanisms
- Optimized bundle splitting for faster loads
- Progressive web app capabilities

### User Experience
- Intuitive onboarding flow
- Clear visual feedback for all operations
- Mobile-first responsive design
- Accessibility compliance (WCAG 2.1)

### Developer Experience
- Comprehensive TypeScript types
- Clear API documentation
- Integration examples and SDKs
- Testing utilities and mock data