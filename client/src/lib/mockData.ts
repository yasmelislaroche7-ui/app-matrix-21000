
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
    pair: "WLD / ETH",
    token0: { symbol: "WLD", name: "Worldcoin", icon: "⚫" },
    token1: { symbol: "ETH", name: "Ethereum", icon: "Ξ" },
    tvl: "$18,592,102",
    volume24h: "$5,102,391",
    apy: "18.2%",
    price: "0.0014 ETH",
    chartData: [
      { time: "00:00", value: 0.0012 },
      { time: "04:00", value: 0.0013 },
      { time: "08:00", value: 0.00135 },
      { time: "12:00", value: 0.0014 },
      { time: "16:00", value: 0.00138 },
      { time: "20:00", value: 0.00142 },
      { time: "24:00", value: 0.0014 },
    ],
  },
  "3": {
    id: "3",
    pair: "ETH / USDC",
    token0: { symbol: "ETH", name: "Ethereum", icon: "Ξ" },
    token1: { symbol: "USDC", name: "USD Coin", icon: "💲" },
    tvl: "$124,591,022",
    volume24h: "$45,102,391",
    apy: "4.5%",
    price: "3,452.10 USDC",
    chartData: [
      { time: "00:00", value: 3400 },
      { time: "04:00", value: 3420 },
      { time: "08:00", value: 3410 },
      { time: "12:00", value: 3440 },
      { time: "16:00", value: 3452 },
      { time: "20:00", value: 3460 },
      { time: "24:00", value: 3452 },
    ],
  },
};
