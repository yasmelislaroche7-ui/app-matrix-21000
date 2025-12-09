import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import LiquidityPage from "@/pages/LiquidityPage";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <LiquidityPage />
    </QueryClientProvider>
  );
}

export default App;