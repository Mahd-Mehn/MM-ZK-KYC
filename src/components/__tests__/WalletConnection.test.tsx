import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { WalletConnection } from '../WalletConnection'
import { useWallet } from '../../hooks/use-wallet'

// Mock the useWallet hook
vi.mock('../../hooks/use-wallet')

const mockUseWallet = vi.mocked(useWallet)

// Mock connector type for testing
const createMockConnector = (uid: string, name: string) => ({
  uid,
  name,
} as any)

describe('WalletConnection', () => {
  const mockConnect = vi.fn()
  const mockDisconnect = vi.fn()
  const mockOnConnect = vi.fn()
  const mockOnDisconnect = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render connect state when wallet is not connected', () => {
    mockUseWallet.mockReturnValue({
      address: undefined,
      isConnected: false,
      isConnecting: false,
      error: null,
      connectors: [
        createMockConnector('injected', 'MetaMask'),
        createMockConnector('walletConnect', 'WalletConnect')
      ],
      connect: mockConnect,
      disconnect: mockDisconnect,
    })

    render(<WalletConnection onConnect={mockOnConnect} onDisconnect={mockOnDisconnect} />)

    expect(screen.getByText('Connect Wallet')).toBeInTheDocument()
    expect(screen.getByText('Connect your crypto wallet to create identity claims')).toBeInTheDocument()
    expect(screen.getByText('MetaMask')).toBeInTheDocument()
    expect(screen.getByText('WalletConnect')).toBeInTheDocument()
  })

  it('should render connected state when wallet is connected', () => {
    const testAddress = '0x1234567890123456789012345678901234567890' as `0x${string}`
    
    mockUseWallet.mockReturnValue({
      address: testAddress,
      isConnected: true,
      isConnecting: false,
      error: null,
      connectors: [],
      connect: mockConnect,
      disconnect: mockDisconnect,
    })

    render(<WalletConnection onConnect={mockOnConnect} onDisconnect={mockOnDisconnect} />)

    expect(screen.getByText('Wallet Connected')).toBeInTheDocument()
    expect(screen.getByText('Your wallet is successfully connected')).toBeInTheDocument()
    expect(screen.getByText('0x1234...7890')).toBeInTheDocument()
    expect(screen.getByText('Disconnect Wallet')).toBeInTheDocument()
  })

  it('should show loading state when connecting', () => {
    mockUseWallet.mockReturnValue({
      address: undefined,
      isConnected: false,
      isConnecting: true,
      error: null,
      connectors: [
        createMockConnector('injected', 'MetaMask')
      ],
      connect: mockConnect,
      disconnect: mockDisconnect,
    })

    render(<WalletConnection />)

    const connectButton = screen.getByRole('button', { name: /MetaMask/i })
    expect(connectButton).toBeDisabled()
  })

  it('should display error message when there is an error', () => {
    const testError = 'Connection failed'
    
    mockUseWallet.mockReturnValue({
      address: undefined,
      isConnected: false,
      isConnecting: false,
      error: testError,
      connectors: [
        createMockConnector('injected', 'MetaMask')
      ],
      connect: mockConnect,
      disconnect: mockDisconnect,
    })

    render(<WalletConnection />)

    expect(screen.getByText(testError)).toBeInTheDocument()
  })

  it('should call connect when connector button is clicked', () => {
    const mockConnector = createMockConnector('injected', 'MetaMask')
    
    mockUseWallet.mockReturnValue({
      address: undefined,
      isConnected: false,
      isConnecting: false,
      error: null,
      connectors: [mockConnector],
      connect: mockConnect,
      disconnect: mockDisconnect,
    })

    render(<WalletConnection />)

    const connectButton = screen.getByRole('button', { name: /MetaMask/i })
    fireEvent.click(connectButton)

    expect(mockConnect).toHaveBeenCalledWith(mockConnector)
  })

  it('should call disconnect when disconnect button is clicked', () => {
    const testAddress = '0x1234567890123456789012345678901234567890' as `0x${string}`
    
    mockUseWallet.mockReturnValue({
      address: testAddress,
      isConnected: true,
      isConnecting: false,
      error: null,
      connectors: [],
      connect: mockConnect,
      disconnect: mockDisconnect,
    })

    render(<WalletConnection onDisconnect={mockOnDisconnect} />)

    const disconnectButton = screen.getByRole('button', { name: /Disconnect Wallet/i })
    fireEvent.click(disconnectButton)

    expect(mockDisconnect).toHaveBeenCalled()
    expect(mockOnDisconnect).toHaveBeenCalled()
  })

  it('should call onConnect callback when wallet connects', () => {
    const testAddress = '0x1234567890123456789012345678901234567890' as `0x${string}`
    
    // First render with disconnected state
    const { rerender } = render(<WalletConnection onConnect={mockOnConnect} />)
    
    mockUseWallet.mockReturnValue({
      address: undefined,
      isConnected: false,
      isConnecting: false,
      error: null,
      connectors: [],
      connect: mockConnect,
      disconnect: mockDisconnect,
    })

    rerender(<WalletConnection onConnect={mockOnConnect} />)

    // Then update to connected state
    mockUseWallet.mockReturnValue({
      address: testAddress,
      isConnected: true,
      isConnecting: false,
      error: null,
      connectors: [],
      connect: mockConnect,
      disconnect: mockDisconnect,
    })

    rerender(<WalletConnection onConnect={mockOnConnect} />)

    expect(mockOnConnect).toHaveBeenCalledWith(testAddress)
  })

  it('should format address correctly', () => {
    const testAddress = '0x1234567890123456789012345678901234567890' as `0x${string}`
    
    mockUseWallet.mockReturnValue({
      address: testAddress,
      isConnected: true,
      isConnecting: false,
      error: null,
      connectors: [],
      connect: mockConnect,
      disconnect: mockDisconnect,
    })

    render(<WalletConnection />)

    expect(screen.getByText('0x1234...7890')).toBeInTheDocument()
  })
})