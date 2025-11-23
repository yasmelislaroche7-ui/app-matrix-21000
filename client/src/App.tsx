import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { queryClient } from "./lib/queryClient";
import Home from "@/pages/index";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Home />
    </QueryClientProvider>
  );
}

export default App;
