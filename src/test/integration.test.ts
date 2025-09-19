import { describe, it, expect } from 'vitest';
import { ClaimsStorageService } from '../lib/storage';
import type { StoredClaim, IdentityClaim } from '../types';

describe('Storage Integration', () => {
  it('should be able to import storage service', () => {
    expect(ClaimsStorageService).toBeDefined();
    expect(typeof ClaimsStorageService.saveClaim).toBe('function');
    expect(typeof ClaimsStorageService.getClaim).toBe('function');
    expect(typeof ClaimsStorageService.getAllClaims).toBe('function');
  });

  it('should have proper type definitions', () => {
    const mockClaim: IdentityClaim = {
      birthYear: 1990,
      country: 'US',
      isHuman: true,
      timestamp: Date.now(),
      signature: '0xmocksignature',
      walletAddress: '0x1234567890123456789012345678901234567890',
    };

    const mockStoredClaim: StoredClaim = {
      id: 'test-claim-1',
      claim: mockClaim,
      createdAt: new Date(),
      lastUsed: new Date(),
    };

    expect(mockStoredClaim.id).toBe('test-claim-1');
    expect(mockStoredClaim.claim.walletAddress).toBe('0x1234567890123456789012345678901234567890');
  });
});