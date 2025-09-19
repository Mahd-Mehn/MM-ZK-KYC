import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ReusableProofService } from '../services/reusableProofService'
import { ClaimsStorageService } from '../lib/storage'
import { zkProofService } from '../services/zkProofService'
import type { IdentityClaim, ProofRequest } from '../types'

// Mock dependencies
vi.mock('../lib/storage')
vi.mock('../services/zkProofService')

const mockClaim: IdentityClaim = {
  birthYear: 1990,
  country: 'US',
  isHuman: true,
  timestamp: Date.now(),
  signature: 'mock-signature',
  walletAddress: '0x1234567890123456789012345678901234567890'
}

const mockProofRequest: ProofRequest = {
  type: 'age',
  requirement: '>=18',
  claimId: 'test-claim-id'
}

const mockZKProof = {
  proof: {
    pi_a: ['0x1', '0x2', '1'],
    pi_b: [['0x3', '0x4'], ['0x5', '0x6'], ['1', '0']],
    pi_c: ['0x7', '0x8', '1'],
    protocol: 'groth16',
    curve: 'bn128'
  },
  publicSignals: ['18', '2024', '123456', '1'],
  proofType: 'age',
  timestamp: Date.now()
}

describe('ReusableProofService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('generateReusableProof', () => {
    it('should generate new proof when not cached', async () => {
      // Mock no cached proof
      vi.mocked(ClaimsStorageService.getCachedProof).mockResolvedValue(undefined)
      vi.mocked(zkProofService.generateProof).mockResolvedValue(mockZKProof)
      vi.mocked(ClaimsStorageService.cacheProof).mockResolvedValue()
      vi.mocked(ClaimsStorageService.saveReusableProof).mockResolvedValue('proof-id')

      const result = await ReusableProofService.generateReusableProof(mockClaim, mockProofRequest)

      expect(zkProofService.generateProof).toHaveBeenCalledWith(mockClaim, mockProofRequest)
      expect(ClaimsStorageService.cacheProof).toHaveBeenCalled()
      expect(ClaimsStorageService.saveReusableProof).toHaveBeenCalled()
      expect(result.claimId).toBe(mockProofRequest.claimId)
      expect(result.requirement).toBe(mockProofRequest.requirement)
      expect(result.usageCount).toBe(1)
    })

    it('should use cached proof when available', async () => {
      const cachedProof = {
        proofHash: 'test-hash',
        proof: mockZKProof,
        claimId: 'test-claim-id',
        requirement: '>=18',
        proofType: 'age',
        createdAt: new Date(),
        lastAccessed: new Date(),
        accessCount: 5
      }

      vi.mocked(ClaimsStorageService.getCachedProof).mockResolvedValue(cachedProof)

      const result = await ReusableProofService.generateReusableProof(mockClaim, mockProofRequest)

      expect(zkProofService.generateProof).not.toHaveBeenCalled()
      expect(result.usageCount).toBe(5)
      expect(result.proofType).toBe('age')
    })

    it('should generate correct proof hash', async () => {
      vi.mocked(ClaimsStorageService.getCachedProof).mockResolvedValue(undefined)
      vi.mocked(zkProofService.generateProof).mockResolvedValue(mockZKProof)
      vi.mocked(ClaimsStorageService.cacheProof).mockResolvedValue()
      vi.mocked(ClaimsStorageService.saveReusableProof).mockResolvedValue('proof-id')

      const result = await ReusableProofService.generateReusableProof(mockClaim, mockProofRequest)

      expect(result.proofHash).toBeDefined()
      expect(typeof result.proofHash).toBe('string')
      expect(result.proofHash.length).toBeGreaterThan(0)
    })
  })

  describe('getProofHistory', () => {
    it('should return formatted proof history', async () => {
      const storedProofs = [
        {
          id: 'proof-1',
          proof: mockZKProof,
          claimId: 'test-claim-id',
          requirement: '>=18',
          proofHash: 'hash-1',
          usageCount: 3,
          lastUsed: new Date(),
          createdAt: new Date()
        }
      ]

      vi.mocked(ClaimsStorageService.getReusableProofsByClaim).mockResolvedValue(storedProofs)

      const result = await ReusableProofService.getProofHistory('test-claim-id')

      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('proof-1')
      expect(result[0].usageCount).toBe(3)
      expect(result[0].proofType).toBe('age')
    })

    it('should return empty array for claim with no proofs', async () => {
      vi.mocked(ClaimsStorageService.getReusableProofsByClaim).mockResolvedValue([])

      const result = await ReusableProofService.getProofHistory('nonexistent-claim')

      expect(result).toHaveLength(0)
    })
  })

  describe('reuseProof', () => {
    it('should increment usage count and return updated proof', async () => {
      const storedProof = {
        id: 'proof-1',
        proof: mockZKProof,
        claimId: 'test-claim-id',
        requirement: '>=18',
        proofHash: 'hash-1',
        usageCount: 5,
        lastUsed: new Date(),
        createdAt: new Date()
      }

      vi.mocked(ClaimsStorageService.updateProofUsage).mockResolvedValue()
      vi.mocked(ClaimsStorageService.getAllReusableProofs).mockResolvedValue([storedProof])

      const result = await ReusableProofService.reuseProof('proof-1')

      expect(ClaimsStorageService.updateProofUsage).toHaveBeenCalledWith('proof-1')
      expect(result.id).toBe('proof-1')
      expect(result.usageCount).toBe(5)
    })

    it('should throw error for nonexistent proof', async () => {
      vi.mocked(ClaimsStorageService.updateProofUsage).mockResolvedValue()
      vi.mocked(ClaimsStorageService.getAllReusableProofs).mockResolvedValue([])

      await expect(ReusableProofService.reuseProof('nonexistent-proof')).rejects.toThrow('Proof not found')
    })
  })

  describe('createProofTemplate', () => {
    it('should create and save new template', async () => {
      vi.mocked(ClaimsStorageService.saveProofTemplate).mockResolvedValue('template-id')

      const result = await ReusableProofService.createProofTemplate(
        'Adult Verification',
        'Prove you are 18 or older',
        'age',
        '>=18',
        true
      )

      expect(result.name).toBe('Adult Verification')
      expect(result.proofType).toBe('age')
      expect(result.requirement).toBe('>=18')
      expect(result.isCommon).toBe(true)
      expect(result.usageCount).toBe(0)
      expect(ClaimsStorageService.saveProofTemplate).toHaveBeenCalled()
    })
  })

  describe('useTemplate', () => {
    it('should generate proof using template and update usage', async () => {
      const template = {
        id: 'template-1',
        name: 'Adult Verification',
        description: 'Prove you are 18 or older',
        proofType: 'age' as const,
        requirement: '>=18',
        isCommon: true,
        usageCount: 0,
        createdAt: new Date()
      }

      vi.mocked(ClaimsStorageService.getAllProofTemplates).mockResolvedValue([
        {
          id: 'template-1',
          name: 'Adult Verification',
          description: 'Prove you are 18 or older',
          proofType: 'age',
          requirement: '>=18',
          isCommon: true,
          usageCount: 0,
          createdAt: new Date()
        }
      ])
      vi.mocked(ClaimsStorageService.updateTemplateUsage).mockResolvedValue()
      vi.mocked(ClaimsStorageService.getCachedProof).mockResolvedValue(undefined)
      vi.mocked(zkProofService.generateProof).mockResolvedValue(mockZKProof)
      vi.mocked(ClaimsStorageService.cacheProof).mockResolvedValue()
      vi.mocked(ClaimsStorageService.saveReusableProof).mockResolvedValue('proof-id')

      const result = await ReusableProofService.useTemplate('template-1', mockClaim, 'test-claim-id')

      expect(ClaimsStorageService.updateTemplateUsage).toHaveBeenCalledWith('template-1')
      expect(result.requirement).toBe('>=18')
      expect(result.proofType).toBe('age')
    })

    it('should throw error for nonexistent template', async () => {
      vi.mocked(ClaimsStorageService.getAllProofTemplates).mockResolvedValue([])

      await expect(
        ReusableProofService.useTemplate('nonexistent-template', mockClaim, 'test-claim-id')
      ).rejects.toThrow('Template not found')
    })
  })

  describe('initializeCommonTemplates', () => {
    it('should create common templates when none exist', async () => {
      vi.mocked(ClaimsStorageService.getCommonProofTemplates).mockResolvedValue([])
      vi.mocked(ClaimsStorageService.saveProofTemplate).mockResolvedValue('template-id')

      await ReusableProofService.initializeCommonTemplates()

      // Should create multiple common templates
      expect(ClaimsStorageService.saveProofTemplate).toHaveBeenCalledTimes(5)
    })

    it('should not create templates when they already exist', async () => {
      const existingTemplate = {
        id: 'existing-template',
        name: 'Adult Verification',
        description: 'Prove you are 18 or older',
        proofType: 'age' as const,
        requirement: '>=18',
        isCommon: true,
        usageCount: 0,
        createdAt: new Date()
      }

      vi.mocked(ClaimsStorageService.getCommonProofTemplates).mockResolvedValue([existingTemplate])

      await ReusableProofService.initializeCommonTemplates()

      expect(ClaimsStorageService.saveProofTemplate).not.toHaveBeenCalled()
    })
  })

  describe('getProofSwitchingOptions', () => {
    it('should return available proof types and existing proofs', async () => {
      const existingProofs = [
        {
          id: 'proof-1',
          proof: mockZKProof,
          claimId: 'test-claim-id',
          requirement: '>=18',
          proofHash: 'hash-1',
          usageCount: 1,
          lastUsed: new Date(),
          createdAt: new Date()
        }
      ]

      vi.mocked(ClaimsStorageService.getReusableProofsByClaim).mockResolvedValue(existingProofs)

      const result = await ReusableProofService.getProofSwitchingOptions('test-claim-id')

      expect(result.availableTypes).toHaveLength(3)
      expect(result.availableTypes.every(type => type.canGenerate)).toBe(true)
      expect(result.existingProofs).toHaveLength(1)
    })
  })

  describe('getStatistics', () => {
    it('should return comprehensive statistics', async () => {
      const mockStats = {
        totalEntries: 10,
        totalHits: 25,
        oldestEntry: new Date('2024-01-01'),
        newestEntry: new Date('2024-01-15')
      }

      vi.mocked(ClaimsStorageService.getAllReusableProofs).mockResolvedValue([])
      vi.mocked(ClaimsStorageService.getAllProofTemplates).mockResolvedValue([])
      vi.mocked(ClaimsStorageService.getCacheStats).mockResolvedValue(mockStats)

      const result = await ReusableProofService.getStatistics()

      expect(result.totalReusableProofs).toBe(0)
      expect(result.totalTemplates).toBe(0)
      expect(result.cacheStats).toEqual(mockStats)
    })
  })

  describe('cleanupCache', () => {
    it('should call storage cleanup with default max age', async () => {
      vi.mocked(ClaimsStorageService.clearOldCache).mockResolvedValue()

      await ReusableProofService.cleanupCache()

      expect(ClaimsStorageService.clearOldCache).toHaveBeenCalledWith(7 * 24 * 60 * 60 * 1000)
    })

    it('should call storage cleanup with custom max age', async () => {
      vi.mocked(ClaimsStorageService.clearOldCache).mockResolvedValue()

      const customMaxAge = 24 * 60 * 60 * 1000 // 1 day
      await ReusableProofService.cleanupCache(customMaxAge)

      expect(ClaimsStorageService.clearOldCache).toHaveBeenCalledWith(customMaxAge)
    })
  })
})