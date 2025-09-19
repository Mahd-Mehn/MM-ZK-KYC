import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <div className="max-w-4xl mx-auto text-center">
      <h1 className="text-4xl font-bold mb-6">
        Privacy-First Identity Verification
      </h1>
      <p className="text-xl text-muted-foreground mb-8">
        Create self-attested identity claims and generate zero-knowledge proofs 
        without revealing your personal data.
      </p>
      
      <div className="grid md:grid-cols-3 gap-6 mt-12">
        <div className="p-6 border rounded-lg">
          <h3 className="text-xl font-semibold mb-3">1. Create Claims</h3>
          <p className="text-muted-foreground mb-4">
            Sign your identity attestations with your crypto wallet
          </p>
          <Link 
            to="/create-claim" 
            className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
          >
            Get Started
          </Link>
        </div>
        
        <div className="p-6 border rounded-lg">
          <h3 className="text-xl font-semibold mb-3">2. Generate Proofs</h3>
          <p className="text-muted-foreground mb-4">
            Create zero-knowledge proofs from your signed claims
          </p>
          <Link 
            to="/generate-proof" 
            className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
          >
            Generate
          </Link>
        </div>
        
        <div className="p-6 border rounded-lg">
          <h3 className="text-xl font-semibold mb-3">3. Verify Proofs</h3>
          <p className="text-muted-foreground mb-4">
            Validate proofs without accessing personal data
          </p>
          <Link 
            to="/verify-proof" 
            className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
          >
            Verify
          </Link>
        </div>
      </div>
    </div>
  );
}