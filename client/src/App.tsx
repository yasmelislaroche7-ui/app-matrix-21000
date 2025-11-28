import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WorldcoinProvider } from "@/lib/worldcoin-context";
import { OutOfRangeProvider } from "@/lib/out-of-range-context";
import NotFound from "@/pages/not-found";
import Pool from "@/pages/Pool";
import Profile from "@/pages/Profile";
import OpenPositions from "@/pages/OpenPositions";
import SmartContractInfo from "@/pages/SmartContractInfo";
import EmergencyControl from "@/pages/EmergencyControl";
import Chat from "@/pages/Chat";
import Security from "@/pages/Security";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import WorldcoinVerification from "@/pages/WorldcoinVerification";
import TradingBots from "@/pages/TradingBots";
import FundsManagement from "@/pages/FundsManagement";
import ClaimRewards from "@/pages/ClaimRewards";
import TokenSwap from "@/pages/TokenSwap";
import WorldcoinCompliance from "@/pages/WorldcoinCompliance";
import SubscriptionSystem from "@/pages/SubscriptionSystem";
import Accounting from "@/pages/Accounting";
import LiquidityPools from "@/pages/LiquidityPools";
import Welcome from "@/pages/Welcome";
import BotSignersStatus from "@/pages/BotSignersStatus";
import { Layout } from "@/components/Layout";

function Router() {
  const hasAccessed = typeof window !== 'undefined' ? localStorage.getItem('appAccessed') : false;
  
  return (
    <Layout>
      <Switch>
        <Route path="/" component={() => hasAccessed ? <Redirect to="/bots" /> : <Redirect to="/welcome" />} />
        <Route path="/welcome" component={Welcome} />
        <Route path="/bots" component={TradingBots} />
        <Route path="/pools" component={LiquidityPools} />
        <Route path="/signers" component={BotSignersStatus} />
        <Route path="/funds" component={FundsManagement} />
        <Route path="/rewards" component={ClaimRewards} />
        <Route path="/swap" component={TokenSwap} />
        <Route path="/subscriptions" component={SubscriptionSystem} />
        <Route path="/accounting" component={Accounting} />
        <Route path="/worldcoin-compliance" component={WorldcoinCompliance} />
        <Route path="/pool/:id" component={Pool} />
        <Route path="/profile" component={Profile} />
        <Route path="/positions" component={OpenPositions} />
        <Route path="/contracts" component={SmartContractInfo} />
        <Route path="/emergency" component={EmergencyControl} />
        <Route path="/chat" component={Chat} />
        <Route path="/security" component={Security} />
        <Route path="/privacy" component={PrivacyPolicy} />
        <Route path="/terms" component={TermsOfService} />
        <Route path="/worldcoin-verification" component={WorldcoinVerification} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WorldcoinProvider>
        <OutOfRangeProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </OutOfRangeProvider>
      </WorldcoinProvider>
    </QueryClientProvider>
  );
}

export default App;
