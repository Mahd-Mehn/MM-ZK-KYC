import { describe, it, expect, beforeEach } from 'vitest'
import { zkProofService } from '../services/zkProofService'
import type { ZKProof } from '../types'

describe('ZKProofService - Verification', () => {
  const validAgeProof: ZKProof = {
    proof: {
      pi_a: ["0x123456", "0x789abc", "1"],
      pi_b: [["0x111111", "0x222222"], ["0x333333", "0x444444"], ["1", "0"]],
      pi_c: ["0x555555", "0x666666", "1"],
      protocol: "groth16",
      curve: "bn128"
    },
    publicSignals: ["18", "2024", "12345", "1"],
    proofType: "age",
    timestamp: Date.now()
  }

  const validCountryProof: ZKProof = {
    proof: {
      pi_a: ["0x123456", "0x789abc", "1"],
      pi_b: [["0x111111", "0x222222"], ["0x333333", "0x444444"], ["1", "0"]],
      pi_c: ["0x555555", "0x666666", "1"],
      protocol: "groth16",
      curve: "bn128"
    },
    publicSignals: ["0", "12345", "1"], // US = index 0
    proofType: "country",
    timestamp: Date.now()
  }

  const validHumanityProof: ZKProof = {
    proof: {
      pi_a: ["0x123456", "0x789abc", "1"],
      pi_b: [["0x111111", "0x222222"], ["0x333333", "0x444444"], ["1", "0"]],
      pi_c: ["0x555555", "0x666666", "1"],
      protocol: "groth16",
      curve: "bn128"
    },
    publicSignals: ["12345", "1"],
    proofType: "humanity",
    timestamp: Date.now()
  }

  describe('verifyProof', () => {
    it('verifies valid age proof', async () => {
      const result = await zkProofService.verifyProof(validAgeProof)
      expect(result).toBe(true)
    })

    it('verifies valid country proof', async () => {
      const result = await zkProofService.verifyProof(validCountryProof)
      expect(result).toBe(true)
    })

    it('verifies valid humanity proof', async () => {
      const result = await zkProofService.verifyProof(validHumanityProof)
      expect(result).toBe(true)
    })

    it('rejects proof with invalid structure - missing proof field', async () => {
      const invalidProof = {
        ...validAgeProof,
        proof: undefined as any
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects proof with invalid structure - missing publicSignals', async () => {
      const invalidProof = {
        ...validAgeProof,
        publicSignals: undefined as any
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects proof with invalid structure - missing proofType', async () => {
      const invalidProof = {
        ...validAgeProof,
        proofType: undefined as any
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects proof with invalid pi_a structure', async () => {
      const invalidProof = {
        ...validAgeProof,
        proof: {
          ...validAgeProof.proof,
          pi_a: ["0x123456", "0x789abc"] // Missing third element
        }
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects proof with invalid pi_b structure', async () => {
      const invalidProof = {
        ...validAgeProof,
        proof: {
          ...validAgeProof.proof,
          pi_b: [["0x111111"], ["0x333333", "0x444444"], ["1", "0"]] // First array has wrong length
        }
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects proof with invalid protocol', async () => {
      const invalidProof = {
        ...validAgeProof,
        proof: {
          ...validAgeProof.proof,
          protocol: "invalid"
        }
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects proof with invalid curve', async () => {
      const invalidProof = {
        ...validAgeProof,
        proof: {
          ...validAgeProof.proof,
          curve: "invalid"
        }
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects proof with invalid proofType', async () => {
      const invalidProof = {
        ...validAgeProof,
        proofType: "invalid" as any
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects age proof with invalid validity flag', async () => {
      const invalidProof = {
        ...validAgeProof,
        publicSignals: ["18", "2024", "12345", "0"] // Invalid flag
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects age proof with insufficient public signals', async () => {
      const invalidProof = {
        ...validAgeProof,
        publicSignals: ["18", "2024"] // Missing wallet hash and validity flag
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects age proof with invalid minimum age', async () => {
      const invalidProof = {
        ...validAgeProof,
        publicSignals: ["200", "2024", "12345", "1"] // Age 200 is unreasonable
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects age proof with invalid current year', async () => {
      const currentYear = new Date().getFullYear()
      const invalidProof = {
        ...validAgeProof,
        publicSignals: ["18", (currentYear + 20).toString(), "12345", "1"] // Year too far in future
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects country proof with insufficient public signals', async () => {
      const invalidProof = {
        ...validCountryProof,
        publicSignals: ["0"] // Missing wallet hash and validity flag
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects country proof with invalid country code', async () => {
      const invalidProof = {
        ...validCountryProof,
        publicSignals: ["999", "12345", "1"] // Country code out of range
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('rejects humanity proof with insufficient public signals', async () => {
      const invalidProof = {
        ...validHumanityProof,
        publicSignals: ["12345"] // Missing validity flag
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })
  })

  describe('getVerificationResult', () => {
    it('returns detailed result for valid age proof', async () => {
      const result = await zkProofService.getVerificationResult(validAgeProof)
      
      expect(result).toEqual({
        isValid: true,
        requirementMet: true,
        proofType: 'age',
        details: 'Minimum age requirement: 18 years',
        error: undefined
      })
    })

    it('returns detailed result for valid country proof', async () => {
      const result = await zkProofService.getVerificationResult(validCountryProof)
      
      expect(result).toEqual({
        isValid: true,
        requirementMet: true,
        proofType: 'country',
        details: 'Required country: United States (US)',
        error: undefined
      })
    })

    it('returns detailed result for valid humanity proof', async () => {
      const result = await zkProofService.getVerificationResult(validHumanityProof)
      
      expect(result).toEqual({
        isValid: true,
        requirementMet: true,
        proofType: 'humanity',
        details: 'Humanity verification proof',
        error: undefined
      })
    })

    it('returns error result for invalid proof', async () => {
      const invalidProof = {
        ...validAgeProof,
        publicSignals: ["18", "2024", "12345", "0"] // Invalid flag
      }
      
      const result = await zkProofService.getVerificationResult(invalidProof)
      
      expect(result).toEqual({
        isValid: false,
        requirementMet: false,
        proofType: 'age',
        details: 'Minimum age requirement: 18 years',
        error: 'Proof verification failed'
      })
    })

    it('handles malformed proof gracefully', async () => {
      const malformedProof = {
        proof: null,
        publicSignals: null,
        proofType: 'age',
        timestamp: Date.now()
      } as any
      
      const result = await zkProofService.getVerificationResult(malformedProof)
      
      expect(result.isValid).toBe(false)
      expect(result.requirementMet).toBe(false)
      expect(result.error).toBeDefined()
    })
  })

  describe('edge cases', () => {
    it('handles empty public signals array', async () => {
      const invalidProof = {
        ...validAgeProof,
        publicSignals: []
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('handles non-string public signals', async () => {
      const invalidProof = {
        ...validAgeProof,
        publicSignals: [18, 2024, 12345, 1] as any // Numbers instead of strings
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false) // Should fail due to parseInt on numbers
    })

    it('handles negative age values', async () => {
      const invalidProof = {
        ...validAgeProof,
        publicSignals: ["-5", "2024", "12345", "1"]
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })

    it('handles negative country codes', async () => {
      const invalidProof = {
        ...validCountryProof,
        publicSignals: ["-1", "12345", "1"]
      }
      
      const result = await zkProofService.verifyProof(invalidProof)
      expect(result).toBe(false)
    })
  })
})