import { Link } from 'react-router-dom';
import { Badge } from '../ui/badge';
import { useWallet } from '../../hooks/use-wallet';

export function Header() {
  const { isConnected, address } = useWallet();

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold">
            ZK Self-KYC
          </Link>
          <div className="flex items-center space-x-6">
            <Link to="/create-claim" className="hover:text-primary transition-colors">
              Create Claim
            </Link>
            <Link to="/generate-proof" className="hover:text-primary transition-colors">
              Generate Proof
            </Link>
            <Link to="/verify-proof" className="hover:text-primary transition-colors">
              Verify Proof
            </Link>
            <Link to="/docs" className="hover:text-primary transition-colors">
              Documentation
            </Link>
            {isConnected && address && (
              <Badge variant="secondary" className="font-mono text-xs">
                {address.slice(0, 6)}...{address.slice(-4)}
              </Badge>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}