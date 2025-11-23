import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WorldcoinProvider } from "@/lib/worldcoin-context";
import { OutOfRangeProvider } from "@/lib/out-of-range-context";
import { FloatingWorldIDButton } from "@/components/FloatingWorldIDButton";
import NotFound from "@/pages/not-found";
import Pool from "@/pages/Pool";
import Profile from "@/pages/Profile";
import OpenPositions from "@/pages/OpenPositions";
import SmartContractInfo from "@/pages/SmartContractInfo";
import { Layout } from "@/components/Layout";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={() => <Redirect to="/pool/1" />} />
        <Route path="/pool/:id" component={Pool} />
        <Route path="/profile" component={Profile} />
        <Route path="/positions" component={OpenPositions} />
        <Route path="/contracts" component={SmartContractInfo} />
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
            <FloatingWorldIDButton />
            <Router />
          </TooltipProvider>
        </OutOfRangeProvider>
      </WorldcoinProvider>
    </QueryClientProvider>
  );
}

export default App;
