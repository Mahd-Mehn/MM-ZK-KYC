import { ProofGeneration } from '../ProofGeneration'

export function GenerateProofPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Generate ZK Proof</h1>
        <p className="text-muted-foreground">
          Generate zero-knowledge proofs from your signed identity claims without revealing personal data.
        </p>
      </div>
      
      <div className="flex justify-center">
        <ProofGeneration />
      </div>
    </div>
  );
}