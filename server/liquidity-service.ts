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

/**
 * Calcula el monto del token opuesto basado en Uniswap V3 AMM math
 * @param token0Amount - Monto del token 0 a depositar
 * @param minPrice - Precio mínimo del rango
 * @param maxPrice - Precio máximo del rango
 * @param currentPrice - Precio actual
 * @param isSingleSided - Si es verdadero, usa solo un token
 * @returns Objeto con cálculos
 */
export function calculateLiquidityTokens(
  token0Amount: string | number,
  minPrice: string | number,
  maxPrice: string | number,
  currentPrice: string | number,
  isSingleSided: boolean = false
) {
  const amount0 = new Decimal(token0Amount || 0);
  const priceMin = new Decimal(minPrice || 0);
  const priceMax = new Decimal(maxPrice || 0);
  const priceCurrent = new Decimal(currentPrice || 1);

  // Validaciones
  if (amount0.isZero() || priceMin.isZero() || priceMax.isZero()) {
    return {
      token0Amount: "0",
      token1Amount: "0",
      totalValue: "0",
      ratio: "0",
      error: "Los valores deben ser mayores a cero",
    };
  }

  if (priceMin.gte(priceMax)) {
    return {
      token0Amount: "0",
      token1Amount: "0",
      totalValue: "0",
      ratio: "0",
      error: "El precio mínimo debe ser menor al máximo",
    };
  }

  if (priceCurrent.lt(priceMin) || priceCurrent.gt(priceMax)) {
    return {
      token0Amount: amount0.toFixed(4),
      token1Amount: "0",
      totalValue: amount0.toFixed(2),
      ratio: "100/0",
      warning: "Precio actual fuera del rango. Posición estará out-of-range",
    };
  }

  // Fórmula Uniswap V3 simplificada
  // L = k / sqrt(P_c) donde k es la liquidez virtual
  // Se calcula el monto de token1 requerido en el rango

  const sqrtMin = priceMin.sqrt();
  const sqrtMax = priceMax.sqrt();
  const sqrtCurrent = priceCurrent.sqrt();

  // Liquidity providers must contribute: token1 = token0 * price
  // En el rango [priceMin, priceMax], ambos tokens son necesarios
  // Ratios: 
  // - Al precio actual, ambos se usan proporcionalmente
  // - El monto de token1 se calcula basado en la parte de liquidity entre min-current

  const priceRange = priceMax.minus(priceMin);
  const priceFromMin = priceCurrent.minus(priceMin);
  const proportion = priceFromMin.dividedBy(priceRange);

  // Si el precio actual es más cercano al mín, más token0; si al máx, más token1
  let token1Amount;

  if (isSingleSided) {
    // Single-sided: Contribuir solo token0 cuando el precio es bajo
    token1Amount = new Decimal(0);
  } else {
    // Doble-sided: Basado en el rango y precio actual
    // token1 necesario = token0 * precio_promedio_en_rango
    const midPrice = priceMin.plus(priceMax).dividedBy(2);
    token1Amount = amount0.times(midPrice).times(proportion);
  }

  const totalValue = amount0.plus(token1Amount);
  const token0Pct = amount0.dividedBy(totalValue).times(100);
  const token1Pct = new Decimal(100).minus(token0Pct);

  return {
    token0Amount: amount0.toFixed(4),
    token1Amount: token1Amount.toFixed(4),
    totalValue: totalValue.toFixed(2),
    ratio: `${token0Pct.toFixed(0)}/${token1Pct.toFixed(0)}`,
    priceAtMin: priceMin.toFixed(4),
    priceAtMax: priceMax.toFixed(4),
    priceCurrent: priceCurrent.toFixed(4),
    isInRange: priceCurrent.gte(priceMin) && priceCurrent.lte(priceMax),
  };
}

/**
 * Calcula el monto inverso (token0 dado token1)
 */
export function calculateInverseTokenAmount(
  token1Amount: string | number,
  minPrice: string | number,
  maxPrice: string | number,
  currentPrice: string | number
) {
  const amount1 = new Decimal(token1Amount || 0);
  const priceMin = new Decimal(minPrice || 0);
  const priceMax = new Decimal(maxPrice || 0);
  const priceCurrent = new Decimal(currentPrice || 1);

  if (amount1.isZero() || priceMin.isZero() || priceMax.isZero()) {
    return {
      token0Amount: "0",
      token1Amount: "0",
      totalValue: "0",
      ratio: "0",
      error: "Los valores deben ser mayores a cero",
    };
  }

  if (priceMin.gte(priceMax)) {
    return {
      token0Amount: "0",
      token1Amount: "0",
      totalValue: "0",
      ratio: "0",
      error: "El precio mínimo debe ser menor al máximo",
    };
  }

  if (priceCurrent.lt(priceMin) || priceCurrent.gt(priceMax)) {
    return {
      token0Amount: "0",
      token1Amount: amount1.toFixed(4),
      totalValue: amount1.toFixed(2),
      ratio: "0/100",
      warning: "Precio actual fuera del rango. Posición estará out-of-range",
    };
  }

  const priceRange = priceMax.minus(priceMin);
  const priceFromMin = priceCurrent.minus(priceMin);
  const proportion = priceFromMin.dividedBy(priceRange);

  const midPrice = priceMin.plus(priceMax).dividedBy(2);
  const token0Amount = amount1.dividedBy(midPrice).dividedBy(proportion || 1);

  const totalValue = token0Amount.plus(amount1);
  const token0Pct = token0Amount.dividedBy(totalValue).times(100);
  const token1Pct = new Decimal(100).minus(token0Pct);

  return {
    token0Amount: token0Amount.toFixed(4),
    token1Amount: amount1.toFixed(4),
    totalValue: totalValue.toFixed(2),
    ratio: `${token0Pct.toFixed(0)}/${token1Pct.toFixed(0)}`,
    priceAtMin: priceMin.toFixed(4),
    priceAtMax: priceMax.toFixed(4),
    priceCurrent: priceCurrent.toFixed(4),
    isInRange: priceCurrent.gte(priceMin) && priceCurrent.lte(priceMax),
  };
}
