import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface Price {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  loading: boolean;
}

export function PriceTicker() {
  const [prices, setPrices] = useState<Price[]>([
    { symbol: "WLD", name: "Worldcoin", price: 0, change24h: 0, loading: true },
    { symbol: "ETH", name: "Ethereum", price: 0, change24h: 0, loading: true },
    { symbol: "SUSHI", name: "Sushi", price: 0, change24h: 0, loading: true },
    { symbol: "USDC", name: "USDC", price: 0, change24h: 0, loading: true },
  ]);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch(
          "https://api.coingecko.com/api/v3/simple/price?ids=worldcoin,ethereum,sushi,usd-coin&vs_currencies=usd&include_24hr_change=true"
        );
        
        if (!response.ok) throw new Error("Failed to fetch prices");
        
        const data = await response.json();

        setPrices([
          {
            symbol: "WLD",
            name: "Worldcoin",
            price: data.worldcoin?.usd || 0,
            change24h: data.worldcoin?.usd_24h_change || 0,
            loading: false,
          },
          {
            symbol: "ETH",
            name: "Ethereum",
            price: data.ethereum?.usd || 0,
            change24h: data.ethereum?.usd_24h_change || 0,
            loading: false,
          },
          {
            symbol: "SUSHI",
            name: "Sushi",
            price: data.sushi?.usd || 0,
            change24h: data.sushi?.usd_24h_change || 0,
            loading: false,
          },
          {
            symbol: "USDC",
            name: "USDC",
            price: data["usd-coin"]?.usd || 0,
            change24h: data["usd-coin"]?.usd_24h_change || 0,
            loading: false,
          },
        ]);
      } catch (error) {
        console.error("Error fetching crypto prices:", error);
      }
    };

    fetchPrices();
    
    // Refresh every 30 seconds
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-black border-b border-primary/20 py-3 px-4 md:px-8 overflow-x-auto scrollbar-hide">
      <div className="flex gap-6 md:gap-8 min-w-max md:min-w-full md:justify-center">
        {prices.map((coin) => (
          <div
            key={coin.symbol}
            className="flex items-center gap-3 px-4 py-2 rounded-lg bg-black/50 border border-primary/10 hover:border-primary/30 transition-colors"
          >
            {coin.loading ? (
              <div className="animate-pulse">
                <div className="h-4 w-12 bg-primary/20 rounded" />
              </div>
            ) : (
              <>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-primary uppercase tracking-wider">
                    {coin.symbol}
                  </span>
                  <span className="text-sm text-foreground font-mono font-bold">
                    ${coin.price.toFixed(2)}
                  </span>
                </div>
                <div className={`flex items-center gap-1 ml-2 ${coin.change24h >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {coin.change24h >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  <span className="text-xs font-mono font-bold">
                    {Math.abs(coin.change24h).toFixed(2)}%
                  </span>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
