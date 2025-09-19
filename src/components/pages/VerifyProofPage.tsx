import { ProofVerification } from '../ProofVerification'
import type { VerificationResult } from '../../types'

export function VerifyProofPage() {
  const handleVerificationComplete = (result: VerificationResult) => {
    console.log('Verification completed:', result)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Verify ZK Proof</h1>
      <p className="text-muted-foreground mb-8">
        Verify zero-knowledge proofs without accessing personal data.
      </p>
      
      <ProofVerification onVerificationComplete={handleVerificationComplete} />
    </div>
  );
}