import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProofGeneration } from '../components/ProofGeneration'
import { useClaims } from '../hooks/useClaims'
import type { StoredClaim } from '../types'

// Mock the hooks and services
vi.mock('../hooks/useClaims')
vi.mock('../services/zkProofService')
vi.mock('qrcode')

const mockUseClaims = vi.mocked(useClaims)

describe('ProofGeneration Component', () => {
  const mockClaims: StoredClaim[] = [
    {
      id: 'claim-1',
      claim: {
        birthYear: 1990,
        country: 'US',
        isHuman: true,
        timestamp: Date.now(),
        signature: '0x123456789abcdef',
        walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96590c4C87'
      },
      createdAt: new Date(),
      lastUsed: new Date()
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render loading state when claims are loading', () => {
    mockUseClaims.mockReturnValue({
      claims: [],
      loading: true,
      saveClaim: vi.fn(),
      deleteClaim: vi.fn(),
      getClaim: vi.fn()
    })

    render(<ProofGeneration />)
    
    expect(screen.getByText('Loading your claims...')).toBeInTheDocument()
  })

  it('should render no claims message when no claims available', () => {
    mockUseClaims.mockReturnValue({
      claims: [],
      loading: false,
      saveClaim: vi.fn(),
      deleteClaim: vi.fn(),
      getClaim: vi.fn()
    })

    render(<ProofGeneration />)
    
    expect(screen.getByText(/No claims found/)).toBeInTheDocument()
  })

  it('should render proof generation form when claims are available', () => {
    mockUseClaims.mockReturnValue({
      claims: mockClaims,
      loading: false,
      saveClaim: vi.fn(),
      deleteClaim: vi.fn(),
      getClaim: vi.fn()
    })

    render(<ProofGeneration />)
    
    expect(screen.getByText('Generate ZK Proof')).toBeInTheDocument()
    expect(screen.getByText('Select Claim')).toBeInTheDocument()
  })
})