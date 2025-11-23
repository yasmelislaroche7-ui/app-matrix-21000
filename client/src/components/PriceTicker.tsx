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
      className="hidden md:block fixed top-0 right-0 p-4 z-40"
      data-testid="price-ticker"
    >
      <div className="flex gap-6 text-sm bg-card/50 backdrop-blur-xl rounded-lg p-3 border border-border/50">
        {pricesList.map((item) => (
          <div key={item.symbol} className="flex items-center gap-2">
            <span className="font-semibold text-foreground min-w-12">
              {item.symbol}
            </span>
            <span className="text-muted-foreground">${item.price.toFixed(2)}</span>
            {item.change >= 0 ? (
              <div className="flex items-center gap-1 text-green-500">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs">+{item.change.toFixed(2)}%</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-red-500">
                <TrendingDown className="w-4 h-4" />
                <span className="text-xs">{item.change.toFixed(2)}%</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
