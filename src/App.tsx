import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from './lib/wagmi';
import { Layout } from './components/layout/Layout';
import { HomePage } from './components/pages/HomePage';
import { CreateClaimPage } from './components/pages/CreateClaimPage';
import { GenerateProofPage } from './components/pages/GenerateProofPage';
import { VerifyProofPage } from './components/pages/VerifyProofPage';
import { DocsPage } from './components/pages/DocsPage';

const queryClient = new QueryClient();

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="create-claim" element={<CreateClaimPage />} />
              <Route path="generate-proof" element={<GenerateProofPage />} />
              <Route path="verify-proof" element={<VerifyProofPage />} />
              <Route path="docs" element={<DocsPage />} />
            </Route>
          </Routes>
        </Router>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
