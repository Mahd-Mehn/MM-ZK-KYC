import Dexie, { type Table } from 'dexie';
import type { StoredClaim, ZKProof } from '../types';

// Database schema interface
export interface ClaimsDatabase extends Dexie {
  claims: Table<StoredClaim>;
  proofs: Table<StoredProof>;
  reusableProofs: Table<StoredReusableProof>;
  proofTemplates: Table<StoredProofTemplate>;
  proofCache: Table<StoredProofCache>;
  settings: Table<AppSettings>;
}

// Additional types for storage
export interface StoredProof {
  id: string;
  proof: ZKProof;
  claimId: string;
  createdAt: Date;
}

// Enhanced proof storage with reusability features
export interface StoredReusableProof {
  id: string;
  proof: ZKProof;
  claimId: string;
  requirement: string;
  proofHash: string;
  usageCount: number;
  lastUsed: Date;
  createdAt: Date;
}

// Proof template storage
export interface StoredProofTemplate {
  id: string;
  name: string;
  description: string;
  proofType: 'age' | 'country' | 'humanity';
  requirement: string;
  isCommon: boolean;
  usageCount: number;
  createdAt: Date;
}

// Proof cache storage
export interface StoredProofCache {
  proofHash: string;
  proof: ZKProof;
  claimId: string;
  requirement: string;
  proofType: string;
  createdAt: Date;
  lastAccessed: Date;
  accessCount: number;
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
  reusableProofs!: Table<StoredReusableProof>;
  proofTemplates!: Table<StoredProofTemplate>;
  proofCache!: Table<StoredProofCache>;
  settings!: Table<AppSettings>;

  constructor() {
    super('ZKSelfKYCDB');
    
    this.version(1).stores({
      claims: 'id, claim.walletAddress, createdAt, lastUsed',
      proofs: 'id, claimId, createdAt, proof.proofType',
      settings: 'id'
    });

    // Version 2: Add reusable proof features
    this.version(2).stores({
      claims: 'id, claim.walletAddress, createdAt, lastUsed',
      proofs: 'id, claimId, createdAt, proof.proofType',
      reusableProofs: 'id, claimId, proofHash, proofType, lastUsed, createdAt',
      proofTemplates: 'id, proofType, isCommon, usageCount, createdAt',
      proofCache: 'proofHash, claimId, proofType, lastAccessed, createdAt',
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

  // ===== REUSABLE PROOF METHODS =====

  /**
   * Save a reusable proof
   */
  static async saveReusableProof(proof: StoredReusableProof): Promise<string> {
    try {
      await db.reusableProofs.put(proof);
      return proof.id;
    } catch (error) {
      console.error('Failed to save reusable proof:', error);
      throw new Error('Failed to save reusable proof to storage');
    }
  }

  /**
   * Get reusable proofs for a claim
   */
  static async getReusableProofsByClaim(claimId: string): Promise<StoredReusableProof[]> {
    try {
      return await db.reusableProofs
        .where('claimId')
        .equals(claimId)
        .reverse()
        .sortBy('lastUsed');
    } catch (error) {
      console.error('Failed to retrieve reusable proofs by claim:', error);
      throw new Error('Failed to retrieve reusable proofs from storage');
    }
  }

  /**
   * Get all reusable proofs
   */
  static async getAllReusableProofs(): Promise<StoredReusableProof[]> {
    try {
      return await db.reusableProofs
        .orderBy('lastUsed')
        .reverse()
        .toArray();
    } catch (error) {
      console.error('Failed to retrieve all reusable proofs:', error);
      throw new Error('Failed to retrieve reusable proofs from storage');
    }
  }

  /**
   * Update proof usage statistics
   */
  static async updateProofUsage(proofId: string): Promise<void> {
    try {
      const proof = await db.reusableProofs.get(proofId);
      if (proof) {
        await db.reusableProofs.update(proofId, {
          usageCount: proof.usageCount + 1,
          lastUsed: new Date()
        });
      }
    } catch (error) {
      console.error('Failed to update proof usage:', error);
      throw new Error('Failed to update proof usage');
    }
  }

  /**
   * Delete a reusable proof
   */
  static async deleteReusableProof(proofId: string): Promise<void> {
    try {
      await db.reusableProofs.delete(proofId);
    } catch (error) {
      console.error('Failed to delete reusable proof:', error);
      throw new Error('Failed to delete reusable proof from storage');
    }
  }

  // ===== PROOF TEMPLATE METHODS =====

  /**
   * Save a proof template
   */
  static async saveProofTemplate(template: StoredProofTemplate): Promise<string> {
    try {
      await db.proofTemplates.put(template);
      return template.id;
    } catch (error) {
      console.error('Failed to save proof template:', error);
      throw new Error('Failed to save proof template to storage');
    }
  }

  /**
   * Get all proof templates
   */
  static async getAllProofTemplates(): Promise<StoredProofTemplate[]> {
    try {
      return await db.proofTemplates
        .orderBy('usageCount')
        .reverse()
        .toArray();
    } catch (error) {
      console.error('Failed to retrieve proof templates:', error);
      throw new Error('Failed to retrieve proof templates from storage');
    }
  }

  /**
   * Get common proof templates
   */
  static async getCommonProofTemplates(): Promise<StoredProofTemplate[]> {
    try {
      return await db.proofTemplates
        .where('isCommon')
        .equals(1)
        .sortBy('usageCount');
    } catch (error) {
      console.error('Failed to retrieve common proof templates:', error);
      throw new Error('Failed to retrieve common proof templates from storage');
    }
  }

  /**
   * Update template usage count
   */
  static async updateTemplateUsage(templateId: string): Promise<void> {
    try {
      const template = await db.proofTemplates.get(templateId);
      if (template) {
        await db.proofTemplates.update(templateId, {
          usageCount: template.usageCount + 1
        });
      }
    } catch (error) {
      console.error('Failed to update template usage:', error);
      throw new Error('Failed to update template usage');
    }
  }

  /**
   * Delete a proof template
   */
  static async deleteProofTemplate(templateId: string): Promise<void> {
    try {
      await db.proofTemplates.delete(templateId);
    } catch (error) {
      console.error('Failed to delete proof template:', error);
      throw new Error('Failed to delete proof template from storage');
    }
  }

  // ===== PROOF CACHE METHODS =====

  /**
   * Get cached proof by hash
   */
  static async getCachedProof(proofHash: string): Promise<StoredProofCache | undefined> {
    try {
      const cached = await db.proofCache.get(proofHash);
      if (cached) {
        // Update access statistics
        await db.proofCache.update(proofHash, {
          lastAccessed: new Date(),
          accessCount: cached.accessCount + 1
        });
      }
      return cached;
    } catch (error) {
      console.error('Failed to retrieve cached proof:', error);
      throw new Error('Failed to retrieve cached proof from storage');
    }
  }

  /**
   * Cache a proof
   */
  static async cacheProof(cacheEntry: StoredProofCache): Promise<void> {
    try {
      await db.proofCache.put(cacheEntry);
    } catch (error) {
      console.error('Failed to cache proof:', error);
      throw new Error('Failed to cache proof');
    }
  }

  /**
   * Clear old cache entries (keep only recent ones)
   */
  static async clearOldCache(maxAge: number = 7 * 24 * 60 * 60 * 1000): Promise<void> {
    try {
      const cutoffDate = new Date(Date.now() - maxAge);
      await db.proofCache
        .where('lastAccessed')
        .below(cutoffDate)
        .delete();
    } catch (error) {
      console.error('Failed to clear old cache:', error);
      throw new Error('Failed to clear old cache entries');
    }
  }

  /**
   * Get cache statistics
   */
  static async getCacheStats(): Promise<{
    totalEntries: number;
    totalHits: number;
    oldestEntry: Date | null;
    newestEntry: Date | null;
  }> {
    try {
      const entries = await db.proofCache.toArray();
      const totalEntries = entries.length;
      const totalHits = entries.reduce((sum, entry) => sum + entry.accessCount, 0);
      
      const dates = entries.map(e => e.createdAt).sort();
      const oldestEntry = dates.length > 0 ? dates[0] : null;
      const newestEntry = dates.length > 0 ? dates[dates.length - 1] : null;

      return {
        totalEntries,
        totalHits,
        oldestEntry,
        newestEntry
      };
    } catch (error) {
      console.error('Failed to get cache stats:', error);
      throw new Error('Failed to get cache statistics');
    }
  }
}