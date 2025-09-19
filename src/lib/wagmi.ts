import { createConfig, http } from 'wagmi'
import { mainnet, sepolia } from 'wagmi/chains'
import { injected, walletConnect } from 'wagmi/connectors'

// WalletConnect project ID - in a real app, this should be from environment variables
const projectId = 'your-walletconnect-project-id'

export const config = createConfig({
  chains: [mainnet, sepolia],
  connectors: [
    injected(),
    walletConnect({ 
      projectId,
      metadata: {
        name: 'ZK Self-KYC',
        description: 'Privacy-first self-sovereign identity verification',
        url: 'https://zk-self-kyc.app',
        icons: ['https://zk-self-kyc.app/icon.png']
      }
    }),
  ],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
  },
})

declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}