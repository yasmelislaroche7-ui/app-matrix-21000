
export interface PoolData {
  id: string;
  pair: string;
  token0: { symbol: string; name: string; icon: string };
  token1: { symbol: string; name: string; icon: string };
  tvl: string;
  volume24h: string;
  apy: string;
  price: string;
  chartData: { time: string; value: number }[];
}

export const POOLS: Record<string, PoolData> = {
  "1": {
    id: "1",
    pair: "WLD / USDC",
    token0: { symbol: "WLD", name: "Worldcoin", icon: "⚫" },
    token1: { symbol: "USDC", name: "USD Coin", icon: "💲" },
    tvl: "$42,102,941",
    volume24h: "$8,291,022",
    apy: "12.4%",
    price: "4.82 USDC",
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
    token0: { symbol: "SUSHI", name: "SushiSwap", icon: "🍣" },
    token1: { symbol: "WLD", name: "Worldcoin", icon: "⚫" },
    tvl: "$15,291,102",
    volume24h: "$2,102,391",
    apy: "24.5%",
    price: "0.42 WLD",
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
    pair: "WLD / GOLD",
    token0: { symbol: "WLD", name: "Worldcoin", icon: "⚫" },
    token1: { symbol: "GOLD", name: "Empire Gold", icon: "👑" },
    tvl: "$8,591,022",
    volume24h: "$1,102,391",
    apy: "85.2%",
    price: "12.45 GOLD",
    chartData: [
      { time: "00:00", value: 11.5 },
      { time: "04:00", value: 11.8 },
      { time: "08:00", value: 12.1 },
      { time: "12:00", value: 12.4 },
      { time: "16:00", value: 12.3 },
      { time: "20:00", value: 12.5 },
      { time: "24:00", value: 12.45 },
    ],
  },
};
