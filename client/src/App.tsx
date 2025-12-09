
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import LiquidityPage from "@/pages/LiquidityPage";
import TokenSwap from './pages/TokenSwap';
import ClaimRewards from './pages/ClaimRewards';
import LiquidityPools from './pages/LiquidityPools';
import APYMonitor from './pages/APYMonitor';
import TradingBots from './pages/TradingBots';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Toaster />
        <Routes>
          <Route path="/" element={<LiquidityPage />} />
          <Route path="/token-swap" element={<TokenSwap />} />
          <Route path="/claim-rewards" element={<ClaimRewards />} />
          <Route path="/liquidity" element={<LiquidityPools />} />
          <Route path="/apy-monitor" element={<APYMonitor />} />
          <Route path="/trading-bots" element={<TradingBots />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
