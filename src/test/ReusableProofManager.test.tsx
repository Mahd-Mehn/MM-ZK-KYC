import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ReusableProofManager } from '../components/ReusableProofManager'
import { reusableProofService } from '../services/reusableProofService'
import { useClaims } from '../hooks/useClaims'
import type { ReusableProof, ProofTemplate } from '../types'

// Mock dependencies
vi.mock('../services/reusableProofService')
vi.mock('../hooks/useClaims')
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}))

const mockReusableProof: ReusableProof = {
  id: 'proof-1',
  claimId: 'claim-1',
  requirement: '>=18',
  proofHash: 'hash-1',
  usageCount: 3,
  lastUsed: new Date('2024-01-15'),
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

const mockTemplate: ProofTemplate = {
  id: 'template-1',
  name: 'Adult Verification',
  description: 'Prove you are 18 or older',
  proofType: 'age',
  requirement: '>=18',
  isCommon: true,
  usageCount: 10,
  createdAt: new Date('2024-01-01')
}

const mockClaim = {
  id: 'claim-1',
  claim: {
    birthYear: 1990,
    country: 'US',
    isHuman: true,
    timestamp: Date.now(),
    signature: 'mock-signature',
    walletAddress: '0x1234567890123456789012345678901234567890'
  },
  createdAt: new Date(),
  lastUsed: new Date()
}

const mockStatistics = {
  totalReusableProofs: 5,
  totalTemplates: 3,
  cacheStats: {
    totalEntries: 10,
    totalHits: 25,
    oldestEntry: new Date('2024-01-01'),
    newestEntry: new Date('2024-01-15')
  }
}

describe('ReusableProofManager', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    
    // Mock useClaims hook
    vi.mocked(useClaims).mockReturnValue({
      claims: [mockClaim],
      loading: false,
      error: null,
      loadClaims: vi.fn(),
      createClaim: vi.fn(),
      deleteClaim: vi.fn()
    })

    // Mock reusableProofService methods
    vi.mocked(reusableProofService.getProofHistory).mockResolvedValue([mockReusableProof])
    vi.mocked(reusableProofService.getProofTemplates).mockResolvedValue([mockTemplate])
    vi.mocked(reusableProofService.getStatistics).mockResolvedValue(mockStatistics)
  })

  describe('Rendering', () => {
    it('should render loading state initially', () => {
      render(<ReusableProofManager />)
      
      expect(screen.getByText('Reusable Proof Manager')).toBeInTheDocument()
      expect(screen.getByRole('generic', { name: /loading/i })).toBeInTheDocument()
    })

    it('should render tabs after loading', async () => {
      render(<ReusableProofManager selectedClaimId="claim-1" />)
      
      await waitFor(() => {
        expect(screen.getByRole('tab', { name: /history/i })).toBeInTheDocument()
        expect(screen.getByRole('tab', { name: /templates/i })).toBeInTheDocument()
        expect(screen.getByRole('tab', { name: /statistics/i })).toBeInTheDocument()
      })
    })

    it('should show message when no claim is selected', async () => {
      render(<ReusableProofManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Select a claim to view its proof history')).toBeInTheDocument()
      })
    })
  })

  describe('Proof History Tab', () => {
    it('should display proof history for selected claim', async () => {
      render(<ReusableProofManager selectedClaimId="claim-1" />)
      
      await waitFor(() => {
        expect(screen.getByText('Age')).toBeInTheDocument()
        expect(screen.getByText('Age >=18')).toBeInTheDocument()
        expect(screen.getByText('Used 3 times')).toBeInTheDocument()
      })
    })

    it('should show reuse and copy buttons for each proof', async () => {
      render(<ReusableProofManager selectedClaimId="claim-1" />)
      
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /copy/i })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /reuse/i })).toBeInTheDocument()
      })
    })

    it('should handle proof reuse', async () => {
      const mockOnProofReused = vi.fn()
      vi.mocked(reusableProofService.reuseProof).mockResolvedValue(mockReusableProof)
      
      render(
        <ReusableProofManager 
          selectedClaimId="claim-1" 
          onProofReused={mockOnProofReused}
        />
      )
      
      await waitFor(() => {
        const reuseButton = screen.getByRole('button', { name: /reuse/i })
        fireEvent.click(reuseButton)
      })
      
      await waitFor(() => {
        expect(reusableProofService.reuseProof).toHaveBeenCalledWith('proof-1')
        expect(mockOnProofReused).toHaveBeenCalledWith(mockReusableProof)
      })
    })

    it('should handle copy proof token', async () => {
      // Mock clipboard API
      Object.assign(navigator, {
        clipboard: {
          writeText: vi.fn().mockResolvedValue(undefined)
        }
      })
      
      render(<ReusableProofManager selectedClaimId="claim-1" />)
      
      await waitFor(() => {
        const copyButton = screen.getByRole('button', { name: /copy/i })
        fireEvent.click(copyButton)
      })
      
      expect(navigator.clipboard.writeText).toHaveBeenCalled()
    })
  })

  describe('Templates Tab', () => {
    it('should display available templates', async () => {
      render(<ReusableProofManager selectedClaimId="claim-1" />)
      
      // Switch to templates tab
      await waitFor(() => {
        const templatesTab = screen.getByRole('tab', { name: /templates/i })
        fireEvent.click(templatesTab)
      })
      
      await waitFor(() => {
        expect(screen.getByText('Adult Verification')).toBeInTheDocument()
        expect(screen.getByText('Prove you are 18 or older')).toBeInTheDocument()
        expect(screen.getByText('Common')).toBeInTheDocument()
        expect(screen.getByText('Used 10 times')).toBeInTheDocument()
      })
    })

    it('should handle template usage', async () => {
      const mockOnProofReused = vi.fn()
      vi.mocked(reusableProofService.useTemplate).mockResolvedValue(mockReusableProof)
      
      render(
        <ReusableProofManager 
          selectedClaimId="claim-1" 
          onProofReused={mockOnProofReused}
        />
      )
      
      // Switch to templates tab
      await waitFor(() => {
        const templatesTab = screen.getByRole('tab', { name: /templates/i })
        fireEvent.click(templatesTab)
      })
      
      await waitFor(() => {
        const useTemplateButton = screen.getByRole('button', { name: /use template/i })
        fireEvent.click(useTemplateButton)
      })
      
      await waitFor(() => {
        expect(reusableProofService.useTemplate).toHaveBeenCalledWith(
          'template-1',
          mockClaim.claim,
          'claim-1'
        )
        expect(mockOnProofReused).toHaveBeenCalledWith(mockReusableProof)
      })
    })

    it('should disable template usage when no claim selected', async () => {
      render(<ReusableProofManager />)
      
      // Switch to templates tab
      await waitFor(() => {
        const templatesTab = screen.getByRole('tab', { name: /templates/i })
        fireEvent.click(templatesTab)
      })
      
      await waitFor(() => {
        const useTemplateButton = screen.getByRole('button', { name: /use template/i })
        expect(useTemplateButton).toBeDisabled()
      })
    })
  })

  describe('Statistics Tab', () => {
    it('should display statistics', async () => {
      render(<ReusableProofManager />)
      
      // Switch to statistics tab
      await waitFor(() => {
        const statsTab = screen.getByRole('tab', { name: /statistics/i })
        fireEvent.click(statsTab)
      })
      
      await waitFor(() => {
        expect(screen.getByText('5')).toBeInTheDocument() // totalReusableProofs
        expect(screen.getByText('3')).toBeInTheDocument() // totalTemplates
        expect(screen.getByText('10')).toBeInTheDocument() // cache entries
        expect(screen.getByText('25')).toBeInTheDocument() // cache hits
      })
    })
  })

  describe('Error Handling', () => {
    it('should handle proof reuse errors', async () => {
      vi.mocked(reusableProofService.reuseProof).mockRejectedValue(new Error('Reuse failed'))
      
      render(<ReusableProofManager selectedClaimId="claim-1" />)
      
      await waitFor(() => {
        const reuseButton = screen.getByRole('button', { name: /reuse/i })
        fireEvent.click(reuseButton)
      })
      
      // Error should be handled gracefully
      await waitFor(() => {
        expect(reusableProofService.reuseProof).toHaveBeenCalled()
      })
    })

    it('should handle template usage errors', async () => {
      vi.mocked(reusableProofService.useTemplate).mockRejectedValue(new Error('Template failed'))
      
      render(<ReusableProofManager selectedClaimId="claim-1" />)
      
      // Switch to templates tab
      await waitFor(() => {
        const templatesTab = screen.getByRole('tab', { name: /templates/i })
        fireEvent.click(templatesTab)
      })
      
      await waitFor(() => {
        const useTemplateButton = screen.getByRole('button', { name: /use template/i })
        fireEvent.click(useTemplateButton)
      })
      
      // Error should be handled gracefully
      await waitFor(() => {
        expect(reusableProofService.useTemplate).toHaveBeenCalled()
      })
    })

    it('should handle data loading errors', async () => {
      vi.mocked(reusableProofService.getProofHistory).mockRejectedValue(new Error('Load failed'))
      
      render(<ReusableProofManager selectedClaimId="claim-1" />)
      
      // Component should still render despite error
      await waitFor(() => {
        expect(screen.getByText('Reusable Proof Manager')).toBeInTheDocument()
      })
    })
  })

  describe('Data Refresh', () => {
    it('should reload data when selectedClaimId changes', async () => {
      const { rerender } = render(<ReusableProofManager selectedClaimId="claim-1" />)
      
      await waitFor(() => {
        expect(reusableProofService.getProofHistory).toHaveBeenCalledWith('claim-1')
      })
      
      // Change claim ID
      rerender(<ReusableProofManager selectedClaimId="claim-2" />)
      
      await waitFor(() => {
        expect(reusableProofService.getProofHistory).toHaveBeenCalledWith('claim-2')
      })
    })
  })
})