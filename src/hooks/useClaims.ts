import { useState, useEffect, useCallback } from 'react';
import type { StoredClaim, IdentityClaim } from '../types';
import { ClaimsStorageService } from '../lib/storage';
import { useAccount } from 'wagmi';

export interface UseClaimsReturn {
  claims: StoredClaim[];
  loading: boolean;
  error: string | null;
  saveClaim: (claim: IdentityClaim) => Promise<string>;
  deleteClaim: (id: string) => Promise<void>;
  refreshClaims: () => Promise<void>;
  getClaimById: (id: string) => StoredClaim | undefined;
}

/**
 * Hook for managing claims storage and operations
 */
export function useClaims(): UseClaimsReturn {
  const [claims, setClaims] = useState<StoredClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { address } = useAccount();

  /**
   * Load claims from storage
   */
  const loadClaims = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      let loadedClaims: StoredClaim[];
      
      if (address) {
        // Load claims for connected wallet
        loadedClaims = await ClaimsStorageService.getClaimsByWallet(address);
      } else {
        // Load all claims if no wallet connected
        loadedClaims = await ClaimsStorageService.getAllClaims();
      }
      
      // Sort by creation date (newest first)
      loadedClaims.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      
      setClaims(loadedClaims);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load claims';
      setError(errorMessage);
      console.error('Error loading claims:', err);
    } finally {
      setLoading(false);
    }
  }, [address]);

  /**
   * Save a new claim
   */
  const saveClaim = useCallback(async (claim: IdentityClaim): Promise<string> => {
    try {
      setError(null);
      
      const storedClaim: StoredClaim = {
        id: `claim_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
        claim,
        createdAt: new Date(),
        lastUsed: new Date()
      };
      
      const claimId = await ClaimsStorageService.saveClaim(storedClaim);
      
      // Refresh claims list
      await loadClaims();
      
      return claimId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save claim';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [loadClaims]);

  /**
   * Delete a claim
   */
  const deleteClaim = useCallback(async (id: string): Promise<void> => {
    try {
      setError(null);
      
      await ClaimsStorageService.deleteClaim(id);
      
      // Refresh claims list
      await loadClaims();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete claim';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [loadClaims]);

  /**
   * Refresh claims from storage
   */
  const refreshClaims = useCallback(async (): Promise<void> => {
    await loadClaims();
  }, [loadClaims]);

  /**
   * Get a claim by ID from the current claims list
   */
  const getClaimById = useCallback((id: string): StoredClaim | undefined => {
    return claims.find(claim => claim.id === id);
  }, [claims]);

  // Load claims on mount and when wallet address changes
  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  return {
    claims,
    loading,
    error,
    saveClaim,
    deleteClaim,
    refreshClaims,
    getClaimById
  };
}

/**
 * Hook for updating claim last used timestamp
 */
export function useClaimUsage() {
  const updateClaimUsage = useCallback(async (claimId: string): Promise<void> => {
    try {
      await ClaimsStorageService.updateClaimLastUsed(claimId);
    } catch (error) {
      console.error('Failed to update claim usage:', error);
      // Don't throw here as this is not critical functionality
    }
  }, []);

  return { updateClaimUsage };
}