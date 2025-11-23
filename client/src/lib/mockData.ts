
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
  userDeposit: string;
  depositInToken0: string;
  depositInToken1: string;
  feesBreakdown: { deposit: string; swap: string; reward: string };
  chartData: { time: string; open: number; high: number; low: number; close: number }[];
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
    userDeposit: "$1,002.41",
    depositInToken0: "100.5 WLD",
    depositInToken1: "500.00 USDC",
    feesBreakdown: { deposit: "$10.02", swap: "$5.01", reward: "$12.45" },
    chartData: [
      { time: "00:00", open: 4.5, high: 4.65, low: 4.45, close: 4.6 },
      { time: "04:00", open: 4.6, high: 4.75, low: 4.55, close: 4.68 },
      { time: "08:00", open: 4.68, high: 4.85, low: 4.65, close: 4.8 },
      { time: "12:00", open: 4.8, high: 4.82, low: 4.7, close: 4.75 },
      { time: "16:00", open: 4.75, high: 4.85, low: 4.72, close: 4.82 },
      { time: "20:00", open: 4.82, high: 4.95, low: 4.8, close: 4.9 },
      { time: "24:00", open: 4.9, high: 4.92, low: 4.8, close: 4.82 },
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
    userDeposit: "$835.50",
    depositInToken0: "250.0 SUSHI",
    depositInToken1: "85.5 WLD",
    feesBreakdown: { deposit: "$8.36", swap: "$4.18", reward: "$4.20" },
    chartData: [
      { time: "00:00", open: 0.38, high: 0.395, low: 0.375, close: 0.39 },
      { time: "04:00", open: 0.39, high: 0.405, low: 0.385, close: 0.4 },
      { time: "08:00", open: 0.4, high: 0.415, low: 0.395, close: 0.41 },
      { time: "12:00", open: 0.41, high: 0.425, low: 0.408, close: 0.42 },
      { time: "16:00", open: 0.42, high: 0.422, low: 0.41, close: 0.415 },
      { time: "20:00", open: 0.415, high: 0.435, low: 0.41, close: 0.43 },
      { time: "24:00", open: 0.43, high: 0.432, low: 0.41, close: 0.42 },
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
    userDeposit: "$1,954.40",
    depositInToken0: "520.0 SUSHI",
    depositInToken1: "850.00 USDC",
    feesBreakdown: { deposit: "$19.54", swap: "$9.77", reward: "$12.50" },
    chartData: [
      { time: "00:00", open: 1.45, high: 1.48, low: 1.42, close: 1.46 },
      { time: "04:00", open: 1.46, high: 1.52, low: 1.45, close: 1.48 },
      { time: "08:00", open: 1.48, high: 1.54, low: 1.47, close: 1.51 },
      { time: "12:00", open: 1.51, high: 1.56, low: 1.50, close: 1.54 },
      { time: "16:00", open: 1.54, high: 1.55, low: 1.48, close: 1.50 },
      { time: "20:00", open: 1.50, high: 1.56, low: 1.49, close: 1.53 },
      { time: "24:00", open: 1.53, high: 1.54, low: 1.50, close: 1.52 },
    ],
  },
};
