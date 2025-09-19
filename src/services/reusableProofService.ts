import type { 
  IdentityClaim, 
  ProofRequest, 
  ReusableProof, 
  ProofTemplate
} from '../types'
import { ClaimsStorageService } from '../lib/storage'
import { zkProofService } from './zkProofService'
import { v4 as uuidv4 } from 'uuid'

/**
 * Service for managing reusable proofs, templates, and caching
 */
export class ReusableProofService {
  
  /**
   * Generate a hash for proof parameters to enable caching
   */
  private static generateProofHash(claimId: string, proofType: string, requirement: string): string {
    const data = `${claimId}:${proofType}:${requirement}`;
    // Simple hash function for demonstration
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }

  /**
   * Generate or retrieve cached proof
   */
  static async generateReusableProof(
    claim: IdentityClaim, 
    request: ProofRequest
  ): Promise<ReusableProof> {
    const proofHash = this.generateProofHash(request.claimId, request.type, request.requirement);
    
    // Check if proof is cached
    const cached = await ClaimsStorageService.getCachedProof(proofHash);
    if (cached) {
      console.log('Using cached proof');
      return {
        id: uuidv4(),
        claimId: request.claimId,
        requirement: request.requirement,
        proofHash,
        usageCount: cached.accessCount,
        lastUsed: new Date(),
        ...cached.proof
      };
    }

    // Generate new proof
    console.log('Generating new proof');
    const zkProof = await zkProofService.generateProof(claim, request);
    
    // Create reusable proof
    const reusableProof: ReusableProof = {
      id: uuidv4(),
      claimId: request.claimId,
      requirement: request.requirement,
      proofHash,
      usageCount: 1,
      lastUsed: new Date(),
      ...zkProof
    };

    // Cache the proof
    await ClaimsStorageService.cacheProof({
      proofHash,
      proof: zkProof,
      claimId: request.claimId,
      requirement: request.requirement,
      proofType: request.type,
      createdAt: new Date(),
      lastAccessed: new Date(),
      accessCount: 1
    });

    // Save as reusable proof
    await ClaimsStorageService.saveReusableProof({
      id: reusableProof.id,
      proof: zkProof,
      claimId: request.claimId,
      requirement: request.requirement,
      proofHash,
      usageCount: 1,
      lastUsed: new Date(),
      createdAt: new Date()
    });

    return reusableProof;
  }

  /**
   * Get proof history for a claim
   */
  static async getProofHistory(claimId: string): Promise<ReusableProof[]> {
    const storedProofs = await ClaimsStorageService.getReusableProofsByClaim(claimId);
    
    return storedProofs.map(stored => ({
      id: stored.id,
      claimId: stored.claimId,
      requirement: stored.requirement,
      proofHash: stored.proofHash,
      usageCount: stored.usageCount,
      lastUsed: stored.lastUsed,
      ...stored.proof
    }));
  }

  /**
   * Reuse an existing proof (increment usage count)
   */
  static async reuseProof(proofId: string): Promise<ReusableProof> {
    await ClaimsStorageService.updateProofUsage(proofId);
    
    // Get updated proof
    const storedProofs = await ClaimsStorageService.getAllReusableProofs();
    const proof = storedProofs.find(p => p.id === proofId);
    
    if (!proof) {
      throw new Error('Proof not found');
    }

    return {
      id: proof.id,
      claimId: proof.claimId,
      requirement: proof.requirement,
      proofHash: proof.proofHash,
      usageCount: proof.usageCount,
      lastUsed: proof.lastUsed,
      ...proof.proof
    };
  }

  /**
   * Create a proof template for common scenarios
   */
  static async createProofTemplate(
    name: string,
    description: string,
    proofType: 'age' | 'country' | 'humanity',
    requirement: string,
    isCommon: boolean = false
  ): Promise<ProofTemplate> {
    const template: ProofTemplate = {
      id: uuidv4(),
      name,
      description,
      proofType,
      requirement,
      isCommon,
      usageCount: 0,
      createdAt: new Date()
    };

    await ClaimsStorageService.saveProofTemplate({
      id: template.id,
      name,
      description,
      proofType,
      requirement,
      isCommon,
      usageCount: 0,
      createdAt: new Date()
    });

    return template;
  }

  /**
   * Get all proof templates
   */
  static async getProofTemplates(): Promise<ProofTemplate[]> {
    const stored = await ClaimsStorageService.getAllProofTemplates();
    
    return stored.map(template => ({
      id: template.id,
      name: template.name,
      description: template.description,
      proofType: template.proofType,
      requirement: template.requirement,
      isCommon: template.isCommon,
      usageCount: template.usageCount,
      createdAt: template.createdAt
    }));
  }

  /**
   * Get common proof templates
   */
  static async getCommonTemplates(): Promise<ProofTemplate[]> {
    const stored = await ClaimsStorageService.getCommonProofTemplates();
    
    return stored.map(template => ({
      id: template.id,
      name: template.name,
      description: template.description,
      proofType: template.proofType,
      requirement: template.requirement,
      isCommon: template.isCommon,
      usageCount: template.usageCount,
      createdAt: template.createdAt
    }));
  }

  /**
   * Use a proof template to generate proof
   */
  static async useTemplate(
    templateId: string, 
    claim: IdentityClaim, 
    claimId: string
  ): Promise<ReusableProof> {
    const templates = await this.getProofTemplates();
    const template = templates.find(t => t.id === templateId);
    
    if (!template) {
      throw new Error('Template not found');
    }

    // Update template usage
    await ClaimsStorageService.updateTemplateUsage(templateId);

    // Generate proof using template
    const request: ProofRequest = {
      type: template.proofType,
      requirement: template.requirement,
      claimId
    };

    return this.generateReusableProof(claim, request);
  }

  /**
   * Initialize common proof templates
   */
  static async initializeCommonTemplates(): Promise<void> {
    const existingTemplates = await this.getCommonTemplates();
    
    // Only create if no common templates exist
    if (existingTemplates.length === 0) {
      const commonTemplates = [
        {
          name: 'Adult Verification',
          description: 'Prove you are 18 years or older',
          proofType: 'age' as const,
          requirement: '>=18',
          isCommon: true
        },
        {
          name: 'Senior Verification',
          description: 'Prove you are 65 years or older',
          proofType: 'age' as const,
          requirement: '>=65',
          isCommon: true
        },
        {
          name: 'US Resident',
          description: 'Prove you are a US resident',
          proofType: 'country' as const,
          requirement: 'US',
          isCommon: true
        },
        {
          name: 'EU Resident',
          description: 'Prove you are an EU resident',
          proofType: 'country' as const,
          requirement: 'DE', // Example EU country
          isCommon: true
        },
        {
          name: 'Humanity Proof',
          description: 'Prove you are a human',
          proofType: 'humanity' as const,
          requirement: 'true',
          isCommon: true
        }
      ];

      for (const template of commonTemplates) {
        await this.createProofTemplate(
          template.name,
          template.description,
          template.proofType,
          template.requirement,
          template.isCommon
        );
      }
    }
  }

  /**
   * Get proof switching options for a claim
   */
  static async getProofSwitchingOptions(claimId: string): Promise<{
    availableTypes: Array<{
      type: 'age' | 'country' | 'humanity';
      canGenerate: boolean;
      reason?: string;
    }>;
    existingProofs: ReusableProof[];
  }> {
    // Get existing proofs for this claim
    const existingProofs = await this.getProofHistory(claimId);
    
    // For now, assume all types are available
    // In a real implementation, this would check claim data
    const availableTypes = [
      { type: 'age' as const, canGenerate: true },
      { type: 'country' as const, canGenerate: true },
      { type: 'humanity' as const, canGenerate: true }
    ];

    return {
      availableTypes,
      existingProofs
    };
  }

  /**
   * Clean up old cached proofs
   */
  static async cleanupCache(maxAge: number = 7 * 24 * 60 * 60 * 1000): Promise<void> {
    await ClaimsStorageService.clearOldCache(maxAge);
  }

  /**
   * Get cache and usage statistics
   */
  static async getStatistics(): Promise<{
    totalReusableProofs: number;
    totalTemplates: number;
    cacheStats: {
      totalEntries: number;
      totalHits: number;
      oldestEntry: Date | null;
      newestEntry: Date | null;
    };
  }> {
    const [reusableProofs, templates, cacheStats] = await Promise.all([
      ClaimsStorageService.getAllReusableProofs(),
      ClaimsStorageService.getAllProofTemplates(),
      ClaimsStorageService.getCacheStats()
    ]);

    return {
      totalReusableProofs: reusableProofs.length,
      totalTemplates: templates.length,
      cacheStats
    };
  }
}

// Export singleton instance
export const reusableProofService = ReusableProofService;