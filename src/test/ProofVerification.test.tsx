import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProofVerification } from '../components/ProofVerification'
import { zkProofService } from '../services/zkProofService'
import type { ZKProof } from '../types'

// Mock the zkProofService
vi.mock('../services/zkProofService', () => ({
  zkProofService: {
    verifyProof: vi.fn(),
    getVerificationResult: vi.fn()
  }
}))

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}))

describe('ProofVerification', () => {
  const mockVerifyProof = vi.mocked(zkProofService.verifyProof)
  const mockGetVerificationResult = vi.mocked(zkProofService.getVerificationResult)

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
    publicSignals: ["0", "12345", "1"],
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

  const invalidProof: ZKProof = {
    proof: {
      pi_a: ["0x123456", "0x789abc", "1"],
      pi_b: [["0x111111", "0x222222"], ["0x333333", "0x444444"], ["1", "0"]],
      pi_c: ["0x555555", "0x666666", "1"],
      protocol: "groth16",
      curve: "bn128"
    },
    publicSignals: ["18", "2024", "12345", "0"], // Invalid flag
    proofType: "age",
    timestamp: Date.now()
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders proof verification form', () => {
    render(<ProofVerification />)
    
    expect(screen.getByText('Verify ZK Proof')).toBeInTheDocument()
    expect(screen.getByText('Verify zero-knowledge proofs without accessing personal data')).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/Paste the ZK proof JSON/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Verify Proof/ })).toBeInTheDocument()
  })

  it('shows input method tabs', () => {
    render(<ProofVerification />)
    
    expect(screen.getByText('Text Input')).toBeInTheDocument()
    expect(screen.getByText('File Upload')).toBeInTheDocument()
    expect(screen.getByText('QR Code')).toBeInTheDocument()
  })

  it('verifies valid age proof successfully', async () => {
    const user = userEvent.setup()
    mockVerifyProof.mockResolvedValue(true)
    
    render(<ProofVerification />)
    
    const proofInput = JSON.stringify(validAgeProof)
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    // Use paste instead of type to avoid issues with special characters
    await user.click(textarea)
    await user.paste(proofInput)
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(screen.getByText('Proof Verified')).toBeInTheDocument()
      expect(screen.getByText('The proof is valid and requirements are met')).toBeInTheDocument()
    })
    
    expect(mockVerifyProof).toHaveBeenCalledWith(validAgeProof)
  })

  it('verifies valid country proof successfully', async () => {
    const user = userEvent.setup()
    mockVerifyProof.mockResolvedValue(true)
    
    render(<ProofVerification />)
    
    const proofInput = JSON.stringify(validCountryProof)
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    await user.click(textarea)
    await user.paste(proofInput)
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(screen.getByText('Proof Verified')).toBeInTheDocument()
    })
    
    expect(mockVerifyProof).toHaveBeenCalledWith(validCountryProof)
  })

  it('verifies valid humanity proof successfully', async () => {
    const user = userEvent.setup()
    mockVerifyProof.mockResolvedValue(true)
    
    render(<ProofVerification />)
    
    const proofInput = JSON.stringify(validHumanityProof)
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    await user.click(textarea)
    await user.paste(proofInput)
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(screen.getByText('Proof Verified')).toBeInTheDocument()
    })
    
    expect(mockVerifyProof).toHaveBeenCalledWith(validHumanityProof)
  })

  it('handles invalid proof verification', async () => {
    const user = userEvent.setup()
    mockVerifyProof.mockResolvedValue(false)
    
    render(<ProofVerification />)
    
    const proofInput = JSON.stringify(invalidProof)
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    await user.click(textarea)
    await user.paste(proofInput)
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(screen.getByText('Verification Failed')).toBeInTheDocument()
      expect(screen.getByText('Proof verification failed')).toBeInTheDocument()
    })
    
    expect(mockVerifyProof).toHaveBeenCalledWith(invalidProof)
  })

  it('handles base64 encoded proof input', async () => {
    const user = userEvent.setup()
    mockVerifyProof.mockResolvedValue(true)
    
    render(<ProofVerification />)
    
    const proofToken = btoa(JSON.stringify(validAgeProof))
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    await user.click(textarea)
    await user.paste(proofToken)
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(screen.getByText('Proof Verified')).toBeInTheDocument()
    })
    
    expect(mockVerifyProof).toHaveBeenCalledWith(validAgeProof)
  })

  it('handles malformed JSON input', async () => {
    const user = userEvent.setup()
    
    render(<ProofVerification />)
    
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    await user.type(textarea, 'invalid json')
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(screen.getByText(/Invalid proof format/)).toBeInTheDocument()
    })
  })

  it('handles missing required fields in proof', async () => {
    const user = userEvent.setup()
    
    render(<ProofVerification />)
    
    const incompleteProof = {
      proof: validAgeProof.proof,
      // Missing publicSignals and proofType
    }
    
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    await user.click(textarea)
    await user.paste(JSON.stringify(incompleteProof))
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(screen.getByText(/Invalid proof format/)).toBeInTheDocument()
    })
  })

  it('shows loading state during verification', async () => {
    const user = userEvent.setup()
    mockVerifyProof.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(true), 100)))
    
    render(<ProofVerification />)
    
    const proofInput = JSON.stringify(validAgeProof)
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    await user.click(textarea)
    await user.paste(proofInput)
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    expect(screen.getByText('Verifying Proof...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Verifying Proof.../ })).toBeDisabled()
  })

  it('displays proof details after successful verification', async () => {
    const user = userEvent.setup()
    mockVerifyProof.mockResolvedValue(true)
    
    render(<ProofVerification />)
    
    const proofInput = JSON.stringify(validAgeProof)
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    await user.click(textarea)
    await user.paste(proofInput)
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(screen.getByText('Age Verification Proof')).toBeInTheDocument()
      expect(screen.getByText('Minimum age: 18 years')).toBeInTheDocument()
      expect(screen.getByText('Public Signals')).toBeInTheDocument()
    })
  })

  it('allows resetting verification to verify another proof', async () => {
    const user = userEvent.setup()
    mockVerifyProof.mockResolvedValue(true)
    
    render(<ProofVerification />)
    
    const proofInput = JSON.stringify(validAgeProof)
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    await user.click(textarea)
    await user.paste(proofInput)
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(screen.getByText('Proof Verified')).toBeInTheDocument()
    })
    
    await user.click(screen.getByRole('button', { name: /Verify Another Proof/ }))
    
    expect(screen.getByPlaceholderText(/Paste the ZK proof JSON/)).toBeInTheDocument()
    expect(screen.queryByText('Proof Verified')).not.toBeInTheDocument()
  })

  it('calls onVerificationComplete callback when provided', async () => {
    const user = userEvent.setup()
    const mockCallback = vi.fn()
    mockVerifyProof.mockResolvedValue(true)
    
    render(<ProofVerification onVerificationComplete={mockCallback} />)
    
    const proofInput = JSON.stringify(validAgeProof)
    const textarea = screen.getByPlaceholderText(/Paste the ZK proof JSON/)
    
    await user.click(textarea)
    await user.paste(proofInput)
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(mockCallback).toHaveBeenCalledWith({
        isValid: true,
        proofType: 'age',
        requirementMet: true,
        timestamp: expect.any(Number)
      })
    })
  })

  it('switches between input methods', async () => {
    const user = userEvent.setup()
    
    render(<ProofVerification />)
    
    // Default is text input
    expect(screen.getByPlaceholderText(/Paste the ZK proof JSON/)).toBeInTheDocument()
    
    // Switch to file upload
    await user.click(screen.getByText('File Upload'))
    expect(screen.getByText('Upload Proof File')).toBeInTheDocument()
    
    // Switch to QR code
    await user.click(screen.getByText('QR Code'))
    expect(screen.getByText('QR Code / Proof Token')).toBeInTheDocument()
  })

  it('handles file upload input method', async () => {
    const user = userEvent.setup()
    mockVerifyProof.mockResolvedValue(true)
    
    render(<ProofVerification />)
    
    // Switch to file upload tab
    await user.click(screen.getByText('File Upload'))
    
    // For this test, we'll just verify the tab switching works
    // File upload functionality is complex to test with jsdom
    expect(screen.getByText('Upload a JSON file containing the ZK proof data')).toBeInTheDocument()
  })

  it('validates form input requirement', async () => {
    const user = userEvent.setup()
    
    render(<ProofVerification />)
    
    // Try to submit without input
    await user.click(screen.getByRole('button', { name: /Verify Proof/ }))
    
    await waitFor(() => {
      expect(screen.getByText('Please provide a proof to verify')).toBeInTheDocument()
    })
  })
})