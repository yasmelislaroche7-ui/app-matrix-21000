import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import BotDetails from "@/pages/BotDetails";
import NotFound from "@/pages/not-found";
import { TradingLayout } from "@/components/TradingLayout";

function Router() {
  return (
    <TradingLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/profile" component={Profile} />
        <Route path="/bot/:botId" component={BotDetails} />
        <Route component={NotFound} />
      </Switch>
    </TradingLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
