import { useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Wallet, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useWallet } from '../hooks/use-wallet'
import { Alert, AlertDescription } from './ui/alert'

interface WalletConnectionProps {
  onConnect?: (address: `0x${string}`) => void
  onDisconnect?: () => void
}

export function WalletConnection({ onConnect, onDisconnect }: WalletConnectionProps) {
  const {
    address,
    isConnected,
    isConnecting,
    error,
    connectors,
    connect,
    disconnect
  } = useWallet()

  // Call callbacks when connection state changes
  useEffect(() => {
    if (isConnected && address && onConnect) {
      onConnect(address)
    }
  }, [isConnected, address, onConnect])

  const handleConnect = (connector: any) => {
    connect(connector)
  }

  const handleDisconnect = () => {
    disconnect()
    if (onDisconnect) {
      onDisconnect()
    }
  }

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  if (isConnected && address) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            Wallet Connected
          </CardTitle>
          <CardDescription>
            Your wallet is successfully connected
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Address:</span>
            <Badge variant="secondary" className="font-mono">
              {formatAddress(address)}
            </Badge>
          </div>
          <Button
            onClick={handleDisconnect}
            variant="default"
            className="w-full bg-red-600 hover:bg-red-700 text-white border-0"
          >
            Disconnect Wallet
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Connect Wallet
        </CardTitle>
        <CardDescription>
          Connect your crypto wallet to create identity claims
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          {connectors.map((connector) => (
            <Button
              key={connector.uid}
              onClick={() => handleConnect(connector)}
              disabled={isConnecting}
              variant="default"
              className="w-full justify-start bg-blue-600 hover:bg-blue-700 text-white border-0"
            >
              {isConnecting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wallet className="mr-2 h-4 w-4" />
              )}
              {connector.name}
            </Button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">
          By connecting your wallet, you agree to sign identity claims that will be stored locally in your browser.
        </p>
      </CardContent>
    </Card>
  )
}