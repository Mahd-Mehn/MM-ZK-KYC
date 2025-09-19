import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { useWalletStore } from './use-wallet-store'
import { useEffect } from 'react'

export function useWallet() {
  const { address, isConnected } = useAccount()
  const { connectors, connect, isPending, error } = useConnect()
  const { disconnect } = useDisconnect()
  
  const {
    setAddress,
    setConnected,
    setConnecting,
    setError,
    isConnecting,
    error: storeError,
    reset
  } = useWalletStore()

  // Sync wagmi state with zustand store
  useEffect(() => {
    setAddress(address || null)
    setConnected(isConnected)
    setConnecting(isPending)
    setError(error?.message || null)
  }, [address, isConnected, isPending, error, setAddress, setConnected, setConnecting, setError])

  const connectWallet = (connector: any) => {
    setError(null)
    connect({ connector })
  }

  const disconnectWallet = () => {
    disconnect()
    reset()
  }

  return {
    // Wallet state
    address,
    isConnected,
    isConnecting,
    error: error?.message || storeError,
    
    // Available connectors
    connectors,
    
    // Actions
    connect: connectWallet,
    disconnect: disconnectWallet,
  }
}