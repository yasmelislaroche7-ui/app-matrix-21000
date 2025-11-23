import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WorldcoinProvider } from "@/lib/worldcoin-context";
import { OutOfRangeProvider } from "@/lib/out-of-range-context";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import BotDetails from "@/pages/BotDetails";
import EmergencyControl from "@/pages/EmergencyControl";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/Layout";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={() => <Redirect to="/pool/1" />} />
        <Route path="/pool/:id" component={Dashboard} />
        <Route path="/profile" component={Profile} />
        <Route path="/positions" component={() => <Dashboard />} />
        <Route path="/contracts" component={() => <BotDetails />} />
        <Route path="/emergency" component={EmergencyControl} />
        <Route path="/chat" component={() => <Dashboard />} />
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
