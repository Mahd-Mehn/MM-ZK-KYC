// Core type definitions for the ZK Self-KYC platform

export interface IdentityClaim {
  birthYear: number;
  country: string;
  isHuman: boolean;
  timestamp: number;
  signature: string;
  walletAddress: string;
}

export interface StoredClaim {
  id: string;
  claim: IdentityClaim;
  createdAt: Date;
  lastUsed: Date;
}

export interface ProofRequest {
  type: 'age' | 'country' | 'humanity';
  requirement: string; // e.g., ">=18", "CA", "true"
  claimId: string;
}

export interface ZKProof {
  proof: {
    pi_a: string[];
    pi_b: string[][];
    pi_c: string[];
    protocol: string;
    curve: string;
  };
  publicSignals: string[];
  proofType: string;
  timestamp: number;
}

// Enhanced proof with metadata for reusability
export interface ReusableProof extends ZKProof {
  id: string;
  claimId: string;
  requirement: string;
  proofHash: string; // Hash of proof parameters for caching
  usageCount: number;
  lastUsed: Date;
}

// Proof template for common scenarios
export interface ProofTemplate {
  id: string;
  name: string;
  description: string;
  proofType: 'age' | 'country' | 'humanity';
  requirement: string;
  isCommon: boolean;
  usageCount: number;
  createdAt: Date;
}

// Proof cache entry
export interface ProofCacheEntry {
  proofHash: string;
  proof: ZKProof;
  claimId: string;
  requirement: string;
  proofType: string;
  createdAt: Date;
  lastAccessed: Date;
  accessCount: number;
}

export interface VerificationResult {
  isValid: boolean;
  proofType: string;
  requirementMet: boolean;
  timestamp: number;
  error?: string;
}

export interface WalletState {
  address: `0x${string}` | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
}

// Form data types for claim creation
export interface ClaimFormData {
  birthYear: number;
  country: string;
  isHuman: boolean;
}

// Component prop types
export interface ClaimCreationProps {
  onClaimCreated?: (claim: IdentityClaim) => void;
}

// Country definition
export interface Country {
  code: string;
  name: string;
}