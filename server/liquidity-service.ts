import { Decimal } from 'decimal.js';
import type { PoolPosition } from './uniswap-v3';
import { positionMonitor, generateMockPosition } from './uniswap-v3';

export interface LiquidityStats {
  poolId: string;
  pair: string;
  tvl: string;
  volume24h: string;
  feesGenerated: string;
  apy: string;
  positions: number;
  avgPosition: string;
}

export interface UserLiquidity {
  wallet: string;
  poolId: string;
  liquidity: string;
  token0Amount: string;
  token1Amount: string;
  value: string;
  feesAccumulated: string;
  status: 'in_range' | 'out_of_range';
}

// Pool statistics (demo data)
const POOL_STATS: Record<string, LiquidityStats> = {
  'pool-1': {
    poolId: 'pool-1',
    pair: 'WLD/USDC',
    tvl: '$2.4M',
    volume24h: '$180K',
    feesGenerated: '$1,204',
    apy: '142.3%',
    positions: 284,
    avgPosition: '$8,451.40',
  },
  'pool-2': {
    poolId: 'pool-2',
    pair: 'SUSHI/WLD',
    tvl: '$1.8M',
    volume24h: '$125K',
    feesGenerated: '$892',
    apy: '156.7%',
    positions: 156,
    avgPosition: '$11,538.46',
  },
  'pool-3': {
    poolId: 'pool-3',
    pair: 'SUSHI/USDC',
    tvl: '$3.2M',
    volume24h: '$220K',
    feesGenerated: '$1,560',
    apy: '178.2%',
    positions: 412,
    avgPosition: '$7,766.99',
  },
};

// Track liquidity positions per wallet
const userPositions: Map<string, UserLiquidity[]> = new Map();

export function getPoolStats(poolId: string): LiquidityStats | undefined {
  return POOL_STATS[poolId];
}

export function getAllPoolStats(): LiquidityStats[] {
  return Object.values(POOL_STATS);
}

export function getUserLiquidity(wallet: string): UserLiquidity[] {
  if (!userPositions.has(wallet)) {
    // Generate demo positions for new wallets
    const positions: UserLiquidity[] = [
      {
        wallet,
        poolId: 'pool-1',
        liquidity: (Math.random() * 50000 + 5000).toFixed(2),
        token0Amount: (Math.random() * 100 + 10).toFixed(4),
        token1Amount: (Math.random() * 20000 + 2000).toFixed(2),
        value: (Math.random() * 100000 + 10000).toFixed(2),
        feesAccumulated: (Math.random() * 1000).toFixed(2),
        status: Math.random() > 0.2 ? 'in_range' : 'out_of_range',
      },
    ];
    userPositions.set(wallet, positions);
  }
  return userPositions.get(wallet) || [];
}

export function updateUserLiquidity(
  wallet: string,
  poolId: string,
  token0Amount: string,
  token1Amount: string,
  minPrice: string,
  maxPrice: string
): UserLiquidity {
  let positions = userPositions.get(wallet) || [];

  const existingIndex = positions.findIndex(p => p.poolId === poolId);
  const value = new Decimal(token0Amount)
    .times(Math.random() * 100 + 50)
    .plus(new Decimal(token1Amount))
    .toFixed(2);

  const newLiquidity: UserLiquidity = {
    wallet,
    poolId,
    liquidity: new Decimal(token0Amount).plus(token1Amount).toFixed(2),
    token0Amount,
    token1Amount,
    value,
    feesAccumulated: '0',
    status: 'in_range',
  };

  if (existingIndex >= 0) {
    positions[existingIndex] = newLiquidity;
  } else {
    positions.push(newLiquidity);
  }

  userPositions.set(wallet, positions);
  return newLiquidity;
}

export function withdrawLiquidity(
  wallet: string,
  poolId: string,
  percentage: number
): { token0: string; token1: string; fees0: string; fees1: string } {
  const positions = userPositions.get(wallet) || [];
  const position = positions.find(p => p.poolId === poolId);

  if (!position) {
    return { token0: '0', token1: '0', fees0: '0', fees1: '0' };
  }

  const token0 = new Decimal(position.token0Amount).times(percentage).dividedBy(100).toFixed(8);
  const token1 = new Decimal(position.token1Amount).times(percentage).dividedBy(100).toFixed(8);
  const fees0 = new Decimal(position.feesAccumulated).times(0.4).toFixed(8);
  const fees1 = new Decimal(position.feesAccumulated).times(0.6).toFixed(8);

  if (percentage === 100) {
    const updatedPositions = positions.filter(p => p.poolId !== poolId);
    userPositions.set(wallet, updatedPositions);
  } else {
    const updatedPosition = { ...position };
    updatedPosition.token0Amount = new Decimal(position.token0Amount)
      .times(1 - percentage / 100)
      .toFixed(8);
    updatedPosition.token1Amount = new Decimal(position.token1Amount)
      .times(1 - percentage / 100)
      .toFixed(8);
    positions[positions.indexOf(position)] = updatedPosition;
    userPositions.set(wallet, positions);
  }

  return { token0, token1, fees0, fees1 };
}

export function getPositionHealth(position: UserLiquidity): {
  inRange: boolean;
  efficiency: number;
  risk: 'low' | 'medium' | 'high';
} {
  const efficiency = position.status === 'in_range' ? 95 : 40;
  const risk: 'low' | 'medium' | 'high' = position.status === 'in_range' ? 'low' : 'high';

  return {
    inRange: position.status === 'in_range',
    efficiency,
    risk,
  };
}

export function calculateAPY(fees24h: number, tvl: number): string {
  if (tvl === 0) return '0%';
  const dailyAPY = (fees24h / tvl) * 100;
  const annualAPY = dailyAPY * 365;
  return annualAPY.toFixed(2) + '%';
}

export function startLiquidityMonitoring() {
  // Start monitoring all pools
  const pools = [
    { id: 'pool-1', pair: 'WLD/USDC' },
    { id: 'pool-2', pair: 'SUSHI/WLD' },
    { id: 'pool-3', pair: 'SUSHI/USDC' },
  ];

  pools.forEach(pool => {
    positionMonitor.startMonitoring(pool.id, pool.pair, 5000);
  });
}

export function stopLiquidityMonitoring() {
  positionMonitor.stopAllMonitoring();
}
