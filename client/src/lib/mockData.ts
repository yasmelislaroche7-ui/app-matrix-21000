
export interface PoolData {
  id: string;
  pair: string;
  token0: { symbol: string; name: string; icon: string; balance: number };
  token1: { symbol: string; name: string; icon: string; balance: number };
  tvl: string;
  volume24h: string;
  apy: string;
  price: string;
  currentPrice: number;
  unclaimedFees: string;
  chartData: { time: string; value: number }[];
}

export const POOLS: Record<string, PoolData> = {
  "1": {
    id: "1",
    pair: "WLD / USDC",
    token0: { symbol: "WLD", name: "Worldcoin", icon: "⚫", balance: 240.5 },
    token1: { symbol: "USDC", name: "USD Coin", icon: "💲", balance: 1240.00 },
    tvl: "$42,102,941",
    volume24h: "$8,291,022",
    apy: "12.4%",
    price: "4.82 USDC",
    currentPrice: 4.82,
    unclaimedFees: "$12.45",
    chartData: [
      { time: "00:00", value: 4.5 },
      { time: "04:00", value: 4.6 },
      { time: "08:00", value: 4.8 },
      { time: "12:00", value: 4.75 },
      { time: "16:00", value: 4.82 },
      { time: "20:00", value: 4.9 },
      { time: "24:00", value: 4.82 },
    ],
  },
  "2": {
    id: "2",
    pair: "SUSHI / WLD",
    token0: { symbol: "SUSHI", name: "SushiSwap", icon: "🍣", balance: 520.1 },
    token1: { symbol: "WLD", name: "Worldcoin", icon: "⚫", balance: 240.5 },
    tvl: "$15,291,102",
    volume24h: "$2,102,391",
    apy: "24.5%",
    price: "0.42 WLD",
    currentPrice: 0.42,
    unclaimedFees: "4.2 WLD",
    chartData: [
      { time: "00:00", value: 0.38 },
      { time: "04:00", value: 0.39 },
      { time: "08:00", value: 0.41 },
      { time: "12:00", value: 0.42 },
      { time: "16:00", value: 0.415 },
      { time: "20:00", value: 0.43 },
      { time: "24:00", value: 0.42 },
    ],
  },
  "3": {
    id: "3",
    pair: "SUSHI / USDC",
    token0: { symbol: "SUSHI", name: "SushiSwap", icon: "🍣", balance: 520.1 },
    token1: { symbol: "USDC", name: "USD Coin", icon: "💲", balance: 1240.00 },
    tvl: "$8,591,022",
    volume24h: "$1,102,391",
    apy: "32.4%",
    price: "1.52 USDC",
    currentPrice: 1.52,
    unclaimedFees: "12.5 USDC",
    chartData: [
      { time: "00:00", value: 1.45 },
      { time: "04:00", value: 1.48 },
      { time: "08:00", value: 1.51 },
      { time: "12:00", value: 1.54 },
      { time: "16:00", value: 1.50 },
      { time: "20:00", value: 1.53 },
      { time: "24:00", value: 1.52 },
    ],
  },
};
