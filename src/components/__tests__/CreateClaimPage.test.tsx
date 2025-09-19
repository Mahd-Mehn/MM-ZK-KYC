import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CreateClaimPage } from '../pages/CreateClaimPage'
import { useWallet } from '../../hooks/use-wallet'

// Mock the useWallet hook
vi.mock('../../hooks/use-wallet')
const mockUseWallet = vi.mocked(useWallet)

describe('CreateClaimPage', () => {
  it('should render wallet connection when not connected', () => {
    mockUseWallet.mockReturnValue({
      address: undefined,
      isConnected: false,
      isConnecting: false,
      error: null,
      connectors: [],
      connect: vi.fn(),
      disconnect: vi.fn(),
    })

    render(<CreateClaimPage />)

    expect(screen.getByText('Create Identity Claim')).toBeInTheDocument()
    expect(screen.getByText('Connect Wallet')).toBeInTheDocument()
    expect(screen.queryByText(/Connected wallet:/)).not.toBeInTheDocument()
  })

  it('should show claim form placeholder when wallet is connected', () => {
    const testAddress = '0x1234567890123456789012345678901234567890' as `0x${string}`
    
    mockUseWallet.mockReturnValue({
      address: testAddress,
      isConnected: true,
      isConnecting: false,
      error: null,
      connectors: [],
      connect: vi.fn(),
      disconnect: vi.fn(),
    })

    render(<CreateClaimPage />)

    expect(screen.getByText('Create Identity Claim')).toBeInTheDocument()
    expect(screen.getByText('Wallet Connected')).toBeInTheDocument()
    expect(screen.getByText(/Connected wallet: 0x1234567890123456789012345678901234567890/)).toBeInTheDocument()
  })
})