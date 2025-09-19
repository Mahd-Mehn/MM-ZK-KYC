import { z } from 'zod'

// Validation schemas for identity claims
export const claimValidationSchema = z.object({
  birthYear: z
    .number()
    .min(1900, 'Birth year must be after 1900')
    .max(new Date().getFullYear(), 'Birth year cannot be in the future'),
  country: z
    .string()
    .min(1, 'Please select a country')
    .max(3, 'Invalid country code'),
  isHuman: z
    .boolean()
    .refine(val => val === true, {
      message: 'You must confirm that you are human'
    })
})

// Helper function to validate claim data
export function validateClaimData(data: unknown) {
  return claimValidationSchema.safeParse(data)
}

// Helper function to calculate age from birth year
export function calculateAge(birthYear: number): number {
  const currentYear = new Date().getFullYear()
  return currentYear - birthYear
}

// Helper function to validate age requirement
export function meetsAgeRequirement(birthYear: number, minAge: number): boolean {
  const age = calculateAge(birthYear)
  return age >= minAge
}

// Helper function to format claim data for signing
export function formatClaimForSigning(claimData: {
  birthYear: number
  country: string
  isHuman: boolean
  timestamp: number
  walletAddress: string
}): string {
  return JSON.stringify(claimData, null, 2)
}

// Helper function to generate claim ID
export function generateClaimId(walletAddress: string, timestamp: number): string {
  return `claim_${walletAddress.slice(2, 8)}_${timestamp}`
}

// Country validation
export const SUPPORTED_COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'JP', name: 'Japan' },
  { code: 'AU', name: 'Australia' },
  { code: 'BR', name: 'Brazil' },
  { code: 'IN', name: 'India' },
  { code: 'CN', name: 'China' },
  { code: 'MX', name: 'Mexico' },
  { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'SE', name: 'Sweden' },
  { code: 'NO', name: 'Norway' },
  { code: 'DK', name: 'Denmark' },
  { code: 'FI', name: 'Finland' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'AT', name: 'Austria' }
] as const

export type SupportedCountryCode = typeof SUPPORTED_COUNTRIES[number]['code']

export function isValidCountryCode(code: string): code is SupportedCountryCode {
  return SUPPORTED_COUNTRIES.some(country => country.code === code)
}

export function getCountryName(code: SupportedCountryCode): string {
  const country = SUPPORTED_COUNTRIES.find(c => c.code === code)
  return country?.name || code
}