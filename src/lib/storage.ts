import Dexie, { type Table } from 'dexie';
import type { StoredClaim, ZKProof } from '../types';

// Database schema interface
export interface ClaimsDatabase extends Dexie {
  claims: Table<StoredClaim>;
  proofs: Table<StoredProof>;
  settings: Table<AppSettings>;
}

// Additional types for storage
export interface StoredProof {
  id: string;
  proof: ZKProof;
  claimId: string;
  createdAt: Date;
}

export interface AppSettings {
  id: string;
  preferredWallet?: string;
  theme?: 'light' | 'dark';
  autoConnect?: boolean;
}

// Database instance
class ClaimsDB extends Dexie implements ClaimsDatabase {
  claims!: Table<StoredClaim>;
  proofs!: Table<StoredProof>;
  settings!: Table<AppSettings>;

  constructor() {
    super('ZKSelfKYCDB');
    
    this.version(1).stores({
      claims: 'id, claim.walletAddress, createdAt, lastUsed',
      proofs: 'id, claimId, createdAt, proof.proofType',
      settings: 'id'
    });
  }
}

// Create database instance
export const db = new ClaimsDB();

// Storage service class
export class ClaimsStorageService {
  /**
   * Save a new claim to storage
   */
  static async saveClaim(claim: StoredClaim): Promise<string> {
    try {
      await db.claims.put(claim);
      return claim.id;
    } catch (error) {
      console.error('Failed to save claim:', error);
      throw new Error('Failed to save claim to storage');
    }
  }

  /**
   * Retrieve a claim by ID
   */
  static async getClaim(id: string): Promise<StoredClaim | undefined> {
    try {
      return await db.claims.get(id);
    } catch (error) {
      console.error('Failed to retrieve claim:', error);
      throw new Error('Failed to retrieve claim from storage');
    }
  }

  /**
   * Get all claims for a specific wallet address
   */
  static async getClaimsByWallet(walletAddress: string): Promise<StoredClaim[]> {
    try {
      return await db.claims
        .where('claim.walletAddress')
        .equals(walletAddress)
        .toArray();
    } catch (error) {
      console.error('Failed to retrieve claims by wallet:', error);
      throw new Error('Failed to retrieve claims from storage');
    }
  }

  /**
   * Get all claims
   */
  static async getAllClaims(): Promise<StoredClaim[]> {
    try {
      return await db.claims.toArray();
    } catch (error) {
      console.error('Failed to retrieve all claims:', error);
      throw new Error('Failed to retrieve claims from storage');
    }
  }

  /**
   * Update a claim's last used timestamp
   */
  static async updateClaimLastUsed(id: string): Promise<void> {
    try {
      await db.claims.update(id, { lastUsed: new Date() });
    } catch (error) {
      console.error('Failed to update claim last used:', error);
      throw new Error('Failed to update claim');
    }
  }

  /**
   * Delete a claim by ID
   */
  static async deleteClaim(id: string): Promise<void> {
    try {
      await db.transaction('rw', [db.claims, db.proofs], async () => {
        // Delete the claim
        await db.claims.delete(id);
        // Delete associated proofs
        await db.proofs.where('claimId').equals(id).delete();
      });
    } catch (error) {
      console.error('Failed to delete claim:', error);
      throw new Error('Failed to delete claim from storage');
    }
  }

  /**
   * Save a proof to storage
   */
  static async saveProof(proof: StoredProof): Promise<string> {
    try {
      await db.proofs.put(proof);
      return proof.id;
    } catch (error) {
      console.error('Failed to save proof:', error);
      throw new Error('Failed to save proof to storage');
    }
  }

  /**
   * Get proofs for a specific claim
   */
  static async getProofsByClaim(claimId: string): Promise<StoredProof[]> {
    try {
      return await db.proofs
        .where('claimId')
        .equals(claimId)
        .toArray();
    } catch (error) {
      console.error('Failed to retrieve proofs by claim:', error);
      throw new Error('Failed to retrieve proofs from storage');
    }
  }

  /**
   * Delete a proof by ID
   */
  static async deleteProof(id: string): Promise<void> {
    try {
      await db.proofs.delete(id);
    } catch (error) {
      console.error('Failed to delete proof:', error);
      throw new Error('Failed to delete proof from storage');
    }
  }

  /**
   * Clear all data (for testing or reset purposes)
   */
  static async clearAllData(): Promise<void> {
    try {
      await db.transaction('rw', [db.claims, db.proofs, db.settings], async () => {
        await db.claims.clear();
        await db.proofs.clear();
        await db.settings.clear();
      });
    } catch (error) {
      console.error('Failed to clear all data:', error);
      throw new Error('Failed to clear storage');
    }
  }

  /**
   * Get storage statistics
   */
  static async getStorageStats(): Promise<{
    claimsCount: number;
    proofsCount: number;
  }> {
    try {
      const [claimsCount, proofsCount] = await Promise.all([
        db.claims.count(),
        db.proofs.count()
      ]);
      
      return { claimsCount, proofsCount };
    } catch (error) {
      console.error('Failed to get storage stats:', error);
      throw new Error('Failed to get storage statistics');
    }
  }

  /**
   * Save app settings
   */
  static async saveSettings(settings: Omit<AppSettings, 'id'>): Promise<void> {
    try {
      await db.settings.put({ id: 'app-settings', ...settings });
    } catch (error) {
      console.error('Failed to save settings:', error);
      throw new Error('Failed to save settings');
    }
  }

  /**
   * Get app settings
   */
  static async getSettings(): Promise<AppSettings | undefined> {
    try {
      return await db.settings.get('app-settings');
    } catch (error) {
      console.error('Failed to get settings:', error);
      throw new Error('Failed to retrieve settings');
    }
  }
}