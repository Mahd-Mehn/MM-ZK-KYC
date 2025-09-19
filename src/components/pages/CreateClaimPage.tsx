import { WalletConnection } from '../WalletConnection';
import { ClaimCreation } from '../ClaimCreation';
import { ClaimsManagement } from '../ClaimsManagement';
import type { IdentityClaim, StoredClaim } from '../../types';

export function CreateClaimPage() {

  const handleWalletConnect = (address: `0x${string}`) => {
    console.log('Wallet connected:', address);
  };

  const handleWalletDisconnect = () => {
    console.log('Wallet disconnected');
  };

  const handleClaimCreated = (claim: IdentityClaim) => {
    console.log('Identity claim created:', claim);
    // Claim is now automatically stored via the useClaims hook in ClaimCreation
  };

  const handleClaimSelect = (claim: StoredClaim) => {
    console.log('Claim selected for viewing:', claim);
    // TODO: Could open a modal or navigate to a detail view
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Create Identity Claim</h1>
      <p className="text-muted-foreground mb-8">
        Create and sign your identity attestations with your crypto wallet.
      </p>
      
      <div className="space-y-8">
        <WalletConnection 
          onConnect={handleWalletConnect}
          onDisconnect={handleWalletDisconnect}
        />
        
        <ClaimCreation onClaimCreated={handleClaimCreated} />
        
        <ClaimsManagement onClaimSelect={handleClaimSelect} />
      </div>
    </div>
  );
}