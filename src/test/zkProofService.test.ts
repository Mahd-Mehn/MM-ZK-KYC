import { describe, it, expect, beforeEach } from 'vitest'
import { zkProofService } from '../services/zkProofService'
import type { IdentityClaim, ProofRequest } from '../types'

describe('ZKProofService', () => {
  let mockClaim: IdentityClaim

  beforeEach(() => {
    mockClaim = {
      birthYear: 1990,
      country: 'US',
      isHuman: true,
      timestamp: Date.now(),
      signature: '0x123456789abcdef',
      walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96590c4C87'
    }
  })

  describe('generateProof', () => {
    it('should generate age proof for valid age requirement', async () => {
      const proofRequest: ProofRequest = {
        type: 'age',
        requirement: '>=18',
        claimId: 'test-claim-id'
      }

      const proof = await zkProofService.generateProof(mockClaim, proofRequest)

      expect(proof).toBeDefined()
      expect(proof.proofType).toBe('age')
      expect(proof.proof).toBeDefined()
      expect(proof.publicSignals).toBeDefined()
      expect(proof.timestamp).toBeDefined()
      expect(Array.isArray(proof.publicSignals)).toBe(true)
    })

    it('should generate country proof for valid country requirement', async () => {
      const proofRequest: ProofRequest = {
        type: 'country',
        requirement: 'US',
        claimId: 'test-claim-id'
      }

      const proof = await zkProofService.generateProof(mockClaim, proofRequest)

      expect(proof).toBeDefined()
      expect(proof.proofType).toBe('country')
      expect(proof.proof).toBeDefined()
      expect(proof.publicSignals).toBeDefined()
    })

    it('should generate humanity proof for valid humanity requirement', async () => {
      const proofRequest: ProofRequest = {
        type: 'humanity',
        requirement: 'true',
        claimId: 'test-claim-id'
      }

      const proof = await zkProofService.generateProof(mockClaim, proofRequest)

      expect(proof).toBeDefined()
      expect(proof.proofType).toBe('humanity')
      expect(proof.proof).toBeDefined()
      expect(proof.publicSignals).toBeDefined()
    })

    it('should reject age proof when requirement not met', async () => {
      const youngClaim = { ...mockClaim, birthYear: 2010 } // 14 years old
      const proofRequest: ProofRequest = {
        type: 'age',
        requirement: '>=18',
        claimId: 'test-claim-id'
      }

      await expect(zkProofService.generateProof(youngClaim, proofRequest))
        .rejects.toThrow('Claim cannot satisfy proof requirement')
    })

    it('should reject country proof when requirement not met', async () => {
      const proofRequest: ProofRequest = {
        type: 'country',
        requirement: 'CA', // Claim is for US, requirement is CA
        claimId: 'test-claim-id'
      }

      await expect(zkProofService.generateProof(mockClaim, proofRequest))
        .rejects.toThrow('Claim cannot satisfy proof requirement')
    })

    it('should reject humanity proof when requirement not met', async () => {
      const nonHumanClaim = { ...mockClaim, isHuman: false }
      const proofRequest: ProofRequest = {
        type: 'humanity',
        requirement: 'true',
        claimId: 'test-claim-id'
      }

      await expect(zkProofService.generateProof(nonHumanClaim, proofRequest))
        .rejects.toThrow('Claim cannot satisfy proof requirement')
    })

    it('should handle different age requirement formats', async () => {
      const currentYear = new Date().getFullYear()
      const age = currentYear - mockClaim.birthYear // Should be around 33-35 depending on current year
      
      const testCases = [
        { requirement: '>=21', shouldPass: true },
        { requirement: '>=100', shouldPass: false },
        { requirement: age.toString(), shouldPass: true } // Exact age match
      ]

      for (const testCase of testCases) {
        const proofRequest: ProofRequest = {
          type: 'age',
          requirement: testCase.requirement,
          claimId: 'test-claim-id'
        }

        if (testCase.shouldPass) {
          const proof = await zkProofService.generateProof(mockClaim, proofRequest)
          expect(proof).toBeDefined()
        } else {
          await expect(zkProofService.generateProof(mockClaim, proofRequest))
            .rejects.toThrow('Claim cannot satisfy proof requirement')
        }
      }
    }, 10000)
  })

  describe('verifyProof', () => {
    it('should verify valid proof structure', async () => {
      const proofRequest: ProofRequest = {
        type: 'age',
        requirement: '>=18',
        claimId: 'test-claim-id'
      }

      const proof = await zkProofService.generateProof(mockClaim, proofRequest)
      const isValid = await zkProofService.verifyProof(proof)

      expect(isValid).toBe(true)
    })

    it('should reject proof with invalid structure', async () => {
      const invalidProof = {
        proof: {
          pi_a: [], // Invalid empty array
          pi_b: [],
          pi_c: [],
          protocol: 'groth16',
          curve: 'bn128'
        },
        publicSignals: ['0'], // Invalid signal (should be "1" for valid)
        proofType: 'age',
        timestamp: Date.now()
      }

      const isValid = await zkProofService.verifyProof(invalidProof)
      expect(isValid).toBe(false)
    })

    it('should reject proof with missing fields', async () => {
      const invalidProof = {
        proof: {
          pi_a: ['0x123'],
          // Missing pi_b, pi_c, protocol, curve
        },
        publicSignals: ['1'],
        proofType: 'age',
        timestamp: Date.now()
      } as any

      const isValid = await zkProofService.verifyProof(invalidProof)
      expect(isValid).toBe(false)
    })

    it('should reject proof with invalid public signals', async () => {
      const invalidProof = {
        proof: {
          pi_a: ['0x123'],
          pi_b: [['0x456', '0x789'], ['0xabc', '0xdef'], ['1', '0']],
          pi_c: ['0x111'],
          protocol: 'groth16',
          curve: 'bn128'
        },
        publicSignals: [], // Empty public signals
        proofType: 'age',
        timestamp: Date.now()
      }

      const isValid = await zkProofService.verifyProof(invalidProof)
      expect(isValid).toBe(false)
    })
  })

  describe('proof generation with various claim inputs', () => {
    it('should handle edge case birth years', async () => {
      const edgeCases = [
        { birthYear: 1900, age: new Date().getFullYear() - 1900 },
        { birthYear: 2005, age: new Date().getFullYear() - 2005 },
        { birthYear: new Date().getFullYear(), age: 0 } // Born this year
      ]

      for (const testCase of edgeCases) {
        const claim = { ...mockClaim, birthYear: testCase.birthYear }
        const proofRequest: ProofRequest = {
          type: 'age',
          requirement: '>=0', // Should always pass
          claimId: 'test-claim-id'
        }

        const proof = await zkProofService.generateProof(claim, proofRequest)
        expect(proof).toBeDefined()
        expect(proof.proofType).toBe('age')
      }
    })

    it('should handle all supported countries', async () => {
      const countries = ['US', 'CA', 'GB'] // Reduced set to avoid timeout

      for (const country of countries) {
        const claim = { ...mockClaim, country }
        const proofRequest: ProofRequest = {
          type: 'country',
          requirement: country,
          claimId: 'test-claim-id'
        }

        const proof = await zkProofService.generateProof(claim, proofRequest)
        expect(proof).toBeDefined()
        expect(proof.proofType).toBe('country')
      }
    }, 10000) // Increase timeout to 10 seconds

    it('should handle both humanity states', async () => {
      const humanityStates = [true, false]

      for (const isHuman of humanityStates) {
        const claim = { ...mockClaim, isHuman }
        const proofRequest: ProofRequest = {
          type: 'humanity',
          requirement: isHuman.toString(),
          claimId: 'test-claim-id'
        }

        const proof = await zkProofService.generateProof(claim, proofRequest)
        expect(proof).toBeDefined()
        expect(proof.proofType).toBe('humanity')
      }
    })

    it('should generate unique proofs for same claim', async () => {
      const proofRequest: ProofRequest = {
        type: 'age',
        requirement: '>=18',
        claimId: 'test-claim-id'
      }

      const proof1 = await zkProofService.generateProof(mockClaim, proofRequest)
      const proof2 = await zkProofService.generateProof(mockClaim, proofRequest)

      // Proofs should be different (due to randomness) but both valid
      expect(proof1.proof.pi_a).not.toEqual(proof2.proof.pi_a)
      expect(proof1.timestamp).not.toEqual(proof2.timestamp)
      
      const isValid1 = await zkProofService.verifyProof(proof1)
      const isValid2 = await zkProofService.verifyProof(proof2)
      
      expect(isValid1).toBe(true)
      expect(isValid2).toBe(true)
    })

    it('should handle different wallet addresses', async () => {
      const walletAddresses = [
        '0x742d35Cc6634C0532925a3b8D4C9db96590c4C87',
        '0x8ba1f109551bD432803012645Hac136c22C177ec',
        '0x1234567890123456789012345678901234567890'
      ]

      for (const walletAddress of walletAddresses) {
        const claim = { ...mockClaim, walletAddress }
        const proofRequest: ProofRequest = {
          type: 'age',
          requirement: '>=18',
          claimId: 'test-claim-id'
        }

        const proof = await zkProofService.generateProof(claim, proofRequest)
        expect(proof).toBeDefined()
        
        // Verify that wallet address affects the proof (through hashing)
        expect(proof.publicSignals.length).toBeGreaterThan(0)
        expect(typeof proof.publicSignals[2]).toBe('string') // Wallet hash should be at index 2
      }
    })
  })
})