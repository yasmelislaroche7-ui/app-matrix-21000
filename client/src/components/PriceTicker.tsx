import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

const DEFAULT_PRICES = {
  wld: { usd: 3.45, change: 2.5 },
  sushi: { usd: 0.92, change: 0.8 },
  usdc: { usd: 1.00, change: 0.1 },
};

export function PriceTicker() {
  const [prices, setPrices] = useState(DEFAULT_PRICES);

  useEffect(() => {
    // Connect to WebSocket for real-time price updates
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "price_update" && data.prices) {
          setPrices(data.prices);
        }
      } catch (e) {
        // Ignore parsing errors
      }
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  const pricesList = [
    { symbol: "WLD", price: prices?.wld?.usd || 0, change: prices?.wld?.change || 0 },
    { symbol: "SUSHI", price: prices?.sushi?.usd || 0, change: prices?.sushi?.change || 0 },
    { symbol: "USDC", price: prices?.usdc?.usd || 0, change: prices?.usdc?.change || 0 },
  ];

  return (
    <div
      className="hidden md:block fixed top-0 right-0 p-6 z-40"
      data-testid="price-ticker"
    >
      <div className="flex gap-5 text-sm bg-gradient-to-br from-card/80 via-card/70 to-background/80 backdrop-blur-2xl rounded-xl p-4 border border-border/30 shadow-2xl">
        {pricesList.map((item) => (
          <div key={item.symbol} className="flex items-center gap-3 px-2">
            <div className="flex flex-col items-start">
              <span className="font-bold text-foreground text-xs tracking-wider uppercase">
                {item.symbol}
              </span>
              <span className="text-base font-semibold text-primary">${item.price.toFixed(2)}</span>
            </div>
            {item.change >= 0 ? (
              <div className="flex items-center gap-1 text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                <TrendingUp className="w-3.5 h-3.5" />
                <span className="text-xs font-semibold">+{item.change.toFixed(2)}%</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-red-500 bg-red-500/10 px-2.5 py-1 rounded-lg border border-red-500/20">
                <TrendingDown className="w-3.5 h-3.5" />
                <span className="text-xs font-semibold">{item.change.toFixed(2)}%</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
