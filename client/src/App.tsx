
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { Route, Switch } from "wouter";
import LiquidityPage from "@/pages/LiquidityPage";
import TokenSwap from './pages/TokenSwap';
import ClaimRewards from './pages/ClaimRewards';
import LiquidityPools from './pages/LiquidityPools';
import APYMonitor from './pages/APYMonitor';
import TradingBots from './pages/TradingBots';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Switch>
        <Route path="/" component={LiquidityPage} />
        <Route path="/token-swap" component={TokenSwap} />
        <Route path="/claim-rewards" component={ClaimRewards} />
        <Route path="/liquidity" component={LiquidityPools} />
        <Route path="/apy-monitor" component={APYMonitor} />
        <Route path="/trading-bots" component={TradingBots} />
      </Switch>
    </QueryClientProvider>
  );
}

export default App;
