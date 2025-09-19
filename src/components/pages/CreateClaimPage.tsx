import { WalletConnection } from '../WalletConnection';
import { ClaimCreation } from '../ClaimCreation';
import type { IdentityClaim } from '../../types';

export function CreateClaimPage() {

  const handleWalletConnect = (address: `0x${string}`) => {
    console.log('Wallet connected:', address);
  };

  const handleWalletDisconnect = () => {
    console.log('Wallet disconnected');
  };

  const handleClaimCreated = (claim: IdentityClaim) => {
    console.log('Identity claim created:', claim);
    // TODO: Store claim locally (will be implemented in task 4)
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Create Identity Claim</h1>
      <p className="text-muted-foreground mb-8">
        Create and sign your identity attestations with your crypto wallet.
      </p>
      
      <div className="space-y-6">
        <WalletConnection 
          onConnect={handleWalletConnect}
          onDisconnect={handleWalletDisconnect}
        />
        
        <ClaimCreation onClaimCreated={handleClaimCreated} />
      </div>
    </div>
  );
}