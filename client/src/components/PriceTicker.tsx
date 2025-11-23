import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface Price {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  loading: boolean;
  lastUpdated?: string;
}

export function PriceTicker() {
  const [prices, setPrices] = useState<Price[]>([
    { symbol: "WLD", name: "Worldcoin", price: 0, change24h: 0, loading: true },
    { symbol: "ETH", name: "Ethereum", price: 0, change24h: 0, loading: true },
    { symbol: "SUSHI", name: "Sushi", price: 0, change24h: 0, loading: true },
    { symbol: "USDC", name: "USDC", price: 0, change24h: 0, loading: true },
  ]);

  useEffect(() => {
    // Connect to WebSocket for real-time price updates
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${wsProtocol}//${window.location.host}/ws`);

    ws.onopen = () => {
      console.log("✅ Connected to real-time price updates");
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        // Handle real-time price updates from server
        if (message.type === "price_update") {
          setPrices((prevPrices) => {
            const updated = prevPrices.map((price) => {
              const updatedPrice = message.data[price.symbol.toLowerCase()];
              if (updatedPrice) {
                return {
                  ...price,
                  price: updatedPrice.usd || price.price,
                  change24h: updatedPrice.usd_24h_change || price.change24h,
                  loading: false,
                  lastUpdated: new Date().toLocaleTimeString(),
                };
              }
              return price;
            });
            return updated;
          });
        }
      } catch (error) {
        console.error("Error parsing price update:", error);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      // Fallback to REST API if WebSocket fails
      fetchPricesREST();
    };

    ws.onclose = () => {
      console.log("❌ Disconnected from price updates. Falling back to REST API.");
      // Attempt to reconnect after 5 seconds
      setTimeout(() => {
        // Trigger component remount or reconnect
      }, 5000);
    };

    // Initial fetch via REST API
    fetchPricesREST();

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  // Fallback REST API fetch (less frequent than WebSocket)
  const fetchPricesREST = async () => {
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
          lastUpdated: new Date().toLocaleTimeString(),
        },
        {
          symbol: "ETH",
          name: "Ethereum",
          price: data.ethereum?.usd || 0,
          change24h: data.ethereum?.usd_24h_change || 0,
          loading: false,
          lastUpdated: new Date().toLocaleTimeString(),
        },
        {
          symbol: "SUSHI",
          name: "Sushi",
          price: data.sushi?.usd || 0,
          change24h: data.sushi?.usd_24h_change || 0,
          loading: false,
          lastUpdated: new Date().toLocaleTimeString(),
        },
        {
          symbol: "USDC",
          name: "USDC",
          price: data["usd-coin"]?.usd || 0,
          change24h: data["usd-coin"]?.usd_24h_change || 0,
          loading: false,
          lastUpdated: new Date().toLocaleTimeString(),
        },
      ]);
    } catch (error) {
      console.error("Error fetching crypto prices (REST):", error);
    }
  };

  return (
    <div className="bg-black border-b border-primary/20 py-2 px-0 overflow-hidden">
      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .ticker-scroll {
          animation: scroll 40s linear infinite;
        }
        .ticker-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
      <div className="ticker-scroll flex gap-8 whitespace-nowrap">
        {[...prices, ...prices].map((coin, idx) => (
          <div
            key={`${coin.symbol}-${idx}`}
            className="flex items-center gap-2 px-3 py-1 rounded bg-black/30 border border-primary/15 flex-shrink-0"
          >
            {coin.loading ? (
              <div className="animate-pulse">
                <div className="h-3 w-10 bg-primary/20 rounded" />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-0">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider leading-none">
                    {coin.symbol}
                  </span>
                  <span className="text-[11px] text-foreground font-mono font-bold leading-tight">
                    ${coin.price.toFixed(2)}
                  </span>
                </div>
                <div className={`flex items-center gap-0.5 ml-1 ${coin.change24h >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {coin.change24h >= 0 ? (
                    <TrendingUp className="w-2.5 h-2.5" />
                  ) : (
                    <TrendingDown className="w-2.5 h-2.5" />
                  )}
                  <span className="text-[9px] font-mono font-bold">
                    {Math.abs(coin.change24h).toFixed(1)}%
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
