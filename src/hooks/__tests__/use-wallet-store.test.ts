import { describe, it, expect, beforeEach } from 'vitest'
import { useWalletStore } from '../use-wallet-store'

describe('useWalletStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useWalletStore.getState().reset()
  })

  it('should initialize with default state', () => {
    const state = useWalletStore.getState()
    
    expect(state.address).toBe(null)
    expect(state.isConnected).toBe(false)
    expect(state.isConnecting).toBe(false)
    expect(state.error).toBe(null)
  })

  it('should set address correctly', () => {
    const { setAddress } = useWalletStore.getState()
    const testAddress = '0x1234567890123456789012345678901234567890'
    
    setAddress(testAddress)
    
    expect(useWalletStore.getState().address).toBe(testAddress)
  })

  it('should set connected state correctly', () => {
    const { setConnected } = useWalletStore.getState()
    
    setConnected(true)
    
    expect(useWalletStore.getState().isConnected).toBe(true)
  })

  it('should set connecting state correctly', () => {
    const { setConnecting } = useWalletStore.getState()
    
    setConnecting(true)
    
    expect(useWalletStore.getState().isConnecting).toBe(true)
  })

  it('should set error correctly', () => {
    const { setError } = useWalletStore.getState()
    const testError = 'Connection failed'
    
    setError(testError)
    
    expect(useWalletStore.getState().error).toBe(testError)
  })

  it('should reset state correctly', () => {
    const { setAddress, setConnected, setConnecting, setError, reset } = useWalletStore.getState()
    
    // Set some state
    setAddress('0x1234567890123456789012345678901234567890')
    setConnected(true)
    setConnecting(true)
    setError('Some error')
    
    // Reset
    reset()
    
    const state = useWalletStore.getState()
    expect(state.address).toBe(null)
    expect(state.isConnected).toBe(false)
    expect(state.isConnecting).toBe(false)
    expect(state.error).toBe(null)
  })

  it('should handle null address correctly', () => {
    const { setAddress } = useWalletStore.getState()
    
    // First set an address
    setAddress('0x1234567890123456789012345678901234567890')
    expect(useWalletStore.getState().address).toBe('0x1234567890123456789012345678901234567890')
    
    // Then set to null
    setAddress(null)
    expect(useWalletStore.getState().address).toBe(null)
  })

  it('should handle null error correctly', () => {
    const { setError } = useWalletStore.getState()
    
    // First set an error
    setError('Some error')
    expect(useWalletStore.getState().error).toBe('Some error')
    
    // Then clear error
    setError(null)
    expect(useWalletStore.getState().error).toBe(null)
  })
})