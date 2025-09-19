import { describe, it, expect } from 'vitest'
import {
  validateClaimData,
  calculateAge,
  meetsAgeRequirement,
  formatClaimForSigning,
  generateClaimId,
  isValidCountryCode,
  getCountryName,
  SUPPORTED_COUNTRIES
} from '../validation'

describe('validation utilities', () => {
  describe('validateClaimData', () => {
    it('should validate correct claim data', () => {
      const validData = {
        birthYear: 1990,
        country: 'US',
        isHuman: true
      }

      const result = validateClaimData(validData)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(validData)
      }
    })

    it('should reject birth year before 1900', () => {
      const invalidData = {
        birthYear: 1800,
        country: 'US',
        isHuman: true
      }

      const result = validateClaimData(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Birth year must be after 1900')
      }
    })

    it('should reject future birth year', () => {
      const futureYear = new Date().getFullYear() + 1
      const invalidData = {
        birthYear: futureYear,
        country: 'US',
        isHuman: true
      }

      const result = validateClaimData(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Birth year cannot be in the future')
      }
    })

    it('should reject empty country', () => {
      const invalidData = {
        birthYear: 1990,
        country: '',
        isHuman: true
      }

      const result = validateClaimData(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Please select a country')
      }
    })

    it('should reject false humanity attestation', () => {
      const invalidData = {
        birthYear: 1990,
        country: 'US',
        isHuman: false
      }

      const result = validateClaimData(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('You must confirm that you are human')
      }
    })

    it('should accept current year as birth year', () => {
      const currentYear = new Date().getFullYear()
      const validData = {
        birthYear: currentYear,
        country: 'US',
        isHuman: true
      }

      const result = validateClaimData(validData)
      expect(result.success).toBe(true)
    })
  })

  describe('calculateAge', () => {
    it('should calculate correct age', () => {
      const currentYear = new Date().getFullYear()
      const birthYear = currentYear - 25
      
      const age = calculateAge(birthYear)
      expect(age).toBe(25)
    })

    it('should handle birth year equal to current year', () => {
      const currentYear = new Date().getFullYear()
      
      const age = calculateAge(currentYear)
      expect(age).toBe(0)
    })

    it('should handle very old birth years', () => {
      const age = calculateAge(1950)
      const expectedAge = new Date().getFullYear() - 1950
      expect(age).toBe(expectedAge)
    })
  })

  describe('meetsAgeRequirement', () => {
    it('should return true when age meets requirement', () => {
      const currentYear = new Date().getFullYear()
      const birthYear = currentYear - 25 // 25 years old
      
      expect(meetsAgeRequirement(birthYear, 18)).toBe(true)
      expect(meetsAgeRequirement(birthYear, 25)).toBe(true)
    })

    it('should return false when age does not meet requirement', () => {
      const currentYear = new Date().getFullYear()
      const birthYear = currentYear - 16 // 16 years old
      
      expect(meetsAgeRequirement(birthYear, 18)).toBe(false)
      expect(meetsAgeRequirement(birthYear, 21)).toBe(false)
    })

    it('should handle exact age match', () => {
      const currentYear = new Date().getFullYear()
      const birthYear = currentYear - 18 // exactly 18 years old
      
      expect(meetsAgeRequirement(birthYear, 18)).toBe(true)
    })
  })

  describe('formatClaimForSigning', () => {
    it('should format claim data as JSON string', () => {
      const claimData = {
        birthYear: 1990,
        country: 'US',
        isHuman: true,
        timestamp: 1234567890,
        walletAddress: '0x1234567890123456789012345678901234567890'
      }

      const formatted = formatClaimForSigning(claimData)
      expect(formatted).toBe(JSON.stringify(claimData, null, 2))
      expect(typeof formatted).toBe('string')
      
      // Should be valid JSON
      expect(() => JSON.parse(formatted)).not.toThrow()
    })

    it('should produce consistent output for same input', () => {
      const claimData = {
        birthYear: 1990,
        country: 'US',
        isHuman: true,
        timestamp: 1234567890,
        walletAddress: '0x1234567890123456789012345678901234567890'
      }

      const formatted1 = formatClaimForSigning(claimData)
      const formatted2 = formatClaimForSigning(claimData)
      expect(formatted1).toBe(formatted2)
    })
  })

  describe('generateClaimId', () => {
    it('should generate unique claim ID', () => {
      const walletAddress = '0x1234567890123456789012345678901234567890'
      const timestamp = 1234567890

      const claimId = generateClaimId(walletAddress, timestamp)
      expect(claimId).toBe('claim_123456_1234567890')
    })

    it('should generate different IDs for different timestamps', () => {
      const walletAddress = '0x1234567890123456789012345678901234567890'
      
      const id1 = generateClaimId(walletAddress, 1234567890)
      const id2 = generateClaimId(walletAddress, 1234567891)
      
      expect(id1).not.toBe(id2)
    })

    it('should generate different IDs for different wallet addresses', () => {
      const timestamp = 1234567890
      
      const id1 = generateClaimId('0x1234567890123456789012345678901234567890', timestamp)
      const id2 = generateClaimId('0xabcdef1234567890123456789012345678901234', timestamp)
      
      expect(id1).not.toBe(id2)
    })

    it('should handle short wallet addresses', () => {
      const walletAddress = '0x123456'
      const timestamp = 1234567890

      const claimId = generateClaimId(walletAddress, timestamp)
      expect(claimId).toBe('claim_123456_1234567890')
    })
  })

  describe('country validation', () => {
    describe('isValidCountryCode', () => {
      it('should return true for valid country codes', () => {
        expect(isValidCountryCode('US')).toBe(true)
        expect(isValidCountryCode('CA')).toBe(true)
        expect(isValidCountryCode('GB')).toBe(true)
        expect(isValidCountryCode('DE')).toBe(true)
      })

      it('should return false for invalid country codes', () => {
        expect(isValidCountryCode('XX')).toBe(false)
        expect(isValidCountryCode('ZZ')).toBe(false)
        expect(isValidCountryCode('')).toBe(false)
        expect(isValidCountryCode('USA')).toBe(false) // Too long
      })

      it('should be case sensitive', () => {
        expect(isValidCountryCode('us')).toBe(false)
        expect(isValidCountryCode('Us')).toBe(false)
        expect(isValidCountryCode('US')).toBe(true)
      })
    })

    describe('getCountryName', () => {
      it('should return correct country names', () => {
        expect(getCountryName('US')).toBe('United States')
        expect(getCountryName('CA')).toBe('Canada')
        expect(getCountryName('GB')).toBe('United Kingdom')
        expect(getCountryName('DE')).toBe('Germany')
      })

      it('should return code if country not found', () => {
        // This test assumes the function falls back to the code
        // if the country is not in the list (though TypeScript should prevent this)
        const result = getCountryName('XX' as any)
        expect(result).toBe('XX')
      })
    })

    describe('SUPPORTED_COUNTRIES', () => {
      it('should contain expected countries', () => {
        const countryCodes = SUPPORTED_COUNTRIES.map(c => c.code)
        
        expect(countryCodes).toContain('US')
        expect(countryCodes).toContain('CA')
        expect(countryCodes).toContain('GB')
        expect(countryCodes).toContain('DE')
        expect(countryCodes).toContain('FR')
        expect(countryCodes).toContain('JP')
      })

      it('should have unique country codes', () => {
        const countryCodes = SUPPORTED_COUNTRIES.map(c => c.code)
        const uniqueCodes = [...new Set(countryCodes)]
        
        expect(countryCodes.length).toBe(uniqueCodes.length)
      })

      it('should have non-empty names for all countries', () => {
        SUPPORTED_COUNTRIES.forEach(country => {
          expect(country.name).toBeTruthy()
          expect(country.name.length).toBeGreaterThan(0)
        })
      })

      it('should have valid 2-letter country codes', () => {
        SUPPORTED_COUNTRIES.forEach(country => {
          expect(country.code).toMatch(/^[A-Z]{2}$/)
        })
      })
    })
  })

  describe('edge cases', () => {
    it('should handle invalid data types in validateClaimData', () => {
      const invalidData = {
        birthYear: 'not a number',
        country: 123,
        isHuman: 'not a boolean'
      }

      const result = validateClaimData(invalidData)
      expect(result.success).toBe(false)
    })

    it('should handle missing fields in validateClaimData', () => {
      const incompleteData = {
        birthYear: 1990
        // missing country and isHuman
      }

      const result = validateClaimData(incompleteData)
      expect(result.success).toBe(false)
    })

    it('should handle null and undefined in validateClaimData', () => {
      expect(validateClaimData(null).success).toBe(false)
      expect(validateClaimData(undefined).success).toBe(false)
      expect(validateClaimData({}).success).toBe(false)
    })
  })
})