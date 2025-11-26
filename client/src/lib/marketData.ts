// Real-time market data generator for trading bots
export interface MarketData {
  currentPrice: number;
  priceChange24h: number;
  priceChangePercent24h: number;
  volume24h: number;
  volatility: number;
  bidPrice: number;
  askPrice: number;
  spread: number;
  trend: 'up' | 'down' | 'neutral';
  momentum: number;
  rsi: number;
  macd: number;
}

const initialPrices: Record<string, number> = {
  'ETH/USDC': 2450.50,
  'SUSHI/ETH': 0.045,
  'WLD/ETH': 8.20,
};

const volatilityFactors: Record<string, number> = {
  'ETH/USDC': 0.02,
  'SUSHI/ETH': 0.045,
  'WLD/ETH': 0.055,
};

// Generate random walk market data
function generateRandomWalk(currentPrice: number, volatility: number): number {
  const change = (Math.random() - 0.5) * volatility * currentPrice;
  return Math.max(currentPrice + change, currentPrice * 0.95);
}

// Store current prices for each pair
const priceStates: Record<string, { price: number; volume: number; rsi: number; macd: number }> = {};

// Initialize prices
Object.entries(initialPrices).forEach(([pair, price]) => {
  priceStates[pair] = {
    price,
    volume: Math.random() * 1000000 + 500000,
    rsi: Math.random() * 40 + 40,
    macd: (Math.random() - 0.5) * 100,
  };
});

export function getMarketData(pair: string): MarketData {
  if (!priceStates[pair]) {
    priceStates[pair] = {
      price: initialPrices[pair] || 1,
      volume: Math.random() * 1000000 + 500000,
      rsi: Math.random() * 40 + 40,
      macd: (Math.random() - 0.5) * 100,
    };
  }

  const state = priceStates[pair];
  const volatility = volatilityFactors[pair] || 0.03;

  // Update price with random walk
  state.price = generateRandomWalk(state.price, volatility);

  // Update volume
  state.volume = state.volume * 0.95 + Math.random() * 200000;

  // Update RSI (simple random walk between 20-80)
  state.rsi = Math.max(20, Math.min(80, state.rsi + (Math.random() - 0.5) * 5));

  // Update MACD
  state.macd = state.macd * 0.9 + (Math.random() - 0.5) * 50;

  const basePrice = initialPrices[pair] || 1;
  const priceChange24h = state.price - basePrice;
  const priceChangePercent24h = (priceChange24h / basePrice) * 100;

  const spread = state.price * 0.001; // 0.1% spread
  const bidPrice = state.price - spread / 2;
  const askPrice = state.price + spread / 2;

  const trend = priceChangePercent24h > 0.5 ? 'up' : priceChangePercent24h < -0.5 ? 'down' : 'neutral';
  const momentum = Math.abs(priceChangePercent24h) / 10;

  return {
    currentPrice: state.price,
    priceChange24h,
    priceChangePercent24h,
    volume24h: state.volume,
    volatility: Math.abs(state.macd) / 100,
    bidPrice,
    askPrice,
    spread: (spread / state.price) * 100,
    trend,
    momentum,
    rsi: state.rsi,
    macd: state.macd,
  };
}

export function formatPrice(price: number, decimals: number = 4): string {
  return price.toFixed(decimals);
}

export function formatVolume(volume: number): string {
  if (volume >= 1000000) {
    return `$${(volume / 1000000).toFixed(2)}M`;
  } else if (volume >= 1000) {
    return `$${(volume / 1000).toFixed(2)}K`;
  }
  return `$${volume.toFixed(2)}`;
}

export function getTrendColor(trend: 'up' | 'down' | 'neutral'): string {
  switch(trend) {
    case 'up': return 'text-green-400';
    case 'down': return 'text-red-400';
    case 'neutral': return 'text-yellow-400';
  }
}

export function getTrendEmoji(trend: 'up' | 'down' | 'neutral'): string {
  switch(trend) {
    case 'up': return '📈';
    case 'down': return '📉';
    case 'neutral': return '➡️';
  }
}
