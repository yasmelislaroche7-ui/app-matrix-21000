import { ethers } from 'ethers';
import { Decimal } from 'decimal.js';

// Uniswap V3 Pool ABI (minimal)
const POOL_ABI = [
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function liquidity() external view returns (uint128)',
  'function positions(bytes32 key) external view returns (uint128 liquidity, uint256 feeGrowthInside0LastX128, uint256 feeGrowthInside1LastX128, uint128 tokensOwed0, uint128 tokensOwed1)',
];

// ERC20 ABI (minimal)
const ERC20_ABI = [
  'function balanceOf(address account) public view returns (uint256)',
  'function approve(address spender, uint256 amount) public returns (bool)',
  'function transfer(address to, uint256 amount) public returns (bool)',
  'function decimals() public view returns (uint8)',
];

export interface PoolPosition {
  liquidity: string;
  token0: string;
  token1: string;
  fee: number;
  minTick: number;
  maxTick: number;
  currentTick: number;
  currentPrice: string;
  inRange: boolean;
  feesOwed0: string;
  feesOwed1: string;
}

export interface LiquidityUpdate {
  type: 'position_update' | 'price_update' | 'fee_update';
  poolId: string;
  position: PoolPosition;
  timestamp: string;
}

// Convert tick to price
function tickToPrice(tick: number): string {
  const sqrtPrice = Math.pow(1.0001, tick / 2);
  return sqrtPrice.toString();
}

// Convert price to tick
function priceToTick(price: number): number {
  return Math.round(Math.log(price) / Math.log(1.0001) * 2);
}

// Calculate if price is in range
function isInRange(currentTick: number, minTick: number, maxTick: number): boolean {
  return currentTick >= minTick && currentTick <= maxTick;
}

// Format wei to decimal
function formatPrice(sqrtPriceX96: string | number, decimals0: number = 18, decimals1: number = 18): string {
  try {
    const sqrt = new Decimal(sqrtPriceX96.toString());
    const Q96 = new Decimal(2).pow(96);
    const price = sqrt
      .dividedBy(Q96)
      .pow(2)
      .times(new Decimal(10).pow(decimals0 - decimals1));
    return price.toFixed(10);
  } catch {
    return '0';
  }
}

// Simulated position data (for demo/testing)
export function generateMockPosition(poolId: string, pair: string): PoolPosition {
  const basePrice = Math.random() * 100 + 0.5;
  const minPrice = basePrice * 0.8;
  const maxPrice = basePrice * 1.2;
  const currentPrice = basePrice * (0.95 + Math.random() * 0.1);
  const currentTick = priceToTick(currentPrice);
  const minTick = priceToTick(minPrice);
  const maxTick = priceToTick(maxPrice);

  return {
    liquidity: (Math.random() * 1000000).toFixed(0),
    token0: pair.split('/')[0],
    token1: pair.split('/')[1],
    fee: 500, // 0.05% fee tier
    minTick,
    maxTick,
    currentTick,
    currentPrice: currentPrice.toFixed(8),
    inRange: isInRange(currentTick, minTick, maxTick),
    feesOwed0: (Math.random() * 100).toFixed(8),
    feesOwed1: (Math.random() * 100).toFixed(8),
  };
}

// Real Uniswap V3 position tracking (requires provider)
export async function getPositionFromChain(
  provider: ethers.Provider,
  poolAddress: string,
  positionId: string,
  token0Decimals: number = 18,
  token1Decimals: number = 18
): Promise<PoolPosition | null> {
  try {
    const poolContract = new ethers.Contract(poolAddress, POOL_ABI, provider);

    // Get current pool state
    const slot0 = await poolContract.slot0();
    const currentPrice = formatPrice(slot0.sqrtPriceX96, token0Decimals, token1Decimals);
    const currentTick = slot0.tick;

    // This is a simplified version - real implementation would query position manager
    return {
      liquidity: '0',
      token0: '',
      token1: '',
      fee: 500,
      minTick: currentTick - 1000,
      maxTick: currentTick + 1000,
      currentTick,
      currentPrice,
      inRange: true,
      feesOwed0: '0',
      feesOwed1: '0',
    };
  } catch (error) {
    console.error('Error fetching position from chain:', error);
    return null;
  }
}

// Calculate impermanent loss
export function calculateImpermanentLoss(
  initialPrice: number,
  currentPrice: number,
  initialLiquidity: number
): string {
  const priceRatio = currentPrice / initialPrice;
  const il = (2 * Math.sqrt(priceRatio)) / (1 + priceRatio) - 1;
  const loss = initialLiquidity * il;
  return loss.toFixed(8);
}

// Calculate fees earned
export function calculateFeesEarned(
  liquidity: Decimal,
  feeGrowthX128: Decimal,
  decimals: number
): string {
  try {
    const Q128 = new Decimal(2).pow(128);
    const fees = liquidity.times(feeGrowthX128).dividedBy(Q128).dividedBy(new Decimal(10).pow(decimals));
    return fees.toFixed(decimals);
  } catch {
    return '0';
  }
}

// Estimate swap output for price impact calculation
export function estimateSwapOutput(
  inputAmount: string,
  feeAmount: number,
  reserve0: string,
  reserve1: string
): string {
  try {
    const input = new Decimal(inputAmount);
    const fee = new Decimal(1 - feeAmount / 10000);
    const amountInWithFee = input.times(fee);
    const denominator = new Decimal(reserve0).plus(amountInWithFee);
    const output = new Decimal(reserve1).times(amountInWithFee).dividedBy(denominator);
    return output.toFixed(8);
  } catch {
    return '0';
  }
}

// Monitor position changes in real-time
export class PositionMonitor {
  private positions: Map<string, PoolPosition> = new Map();
  private updateCallbacks: ((update: LiquidityUpdate) => void)[] = [];
  private intervals: Map<string, NodeJS.Timeout> = new Map();

  addUpdateListener(callback: (update: LiquidityUpdate) => void) {
    this.updateCallbacks.push(callback);
  }

  removeUpdateListener(callback: (update: LiquidityUpdate) => void) {
    this.updateCallbacks = this.updateCallbacks.filter(cb => cb !== callback);
  }

  private emitUpdate(update: LiquidityUpdate) {
    this.updateCallbacks.forEach(callback => callback(update));
  }

  startMonitoring(poolId: string, pair: string, interval: number = 5000) {
    if (this.intervals.has(poolId)) {
      return; // Already monitoring
    }

    // Initial position
    const position = generateMockPosition(poolId, pair);
    this.positions.set(poolId, position);

    this.emitUpdate({
      type: 'position_update',
      poolId,
      position,
      timestamp: new Date().toISOString(),
    });

    // Monitor for updates every interval
    const intervalId = setInterval(() => {
      const currentPosition = this.positions.get(poolId);
      if (!currentPosition) return;

      // Simulate price movement and fee accumulation
      const newPosition = { ...currentPosition };
      const priceChange = (Math.random() - 0.5) * 0.02; // -1% to +1%
      const currentPrice = new Decimal(currentPosition.currentPrice);
      newPosition.currentPrice = currentPrice.times(new Decimal(1 + priceChange)).toFixed(8);

      const currentTick = priceToTick(parseFloat(newPosition.currentPrice));
      newPosition.currentTick = currentTick;
      newPosition.inRange = isInRange(currentTick, newPosition.minTick, newPosition.maxTick);

      // Accumulate fees
      newPosition.feesOwed0 = new Decimal(currentPosition.feesOwed0)
        .plus(Math.random() * 0.01)
        .toFixed(8);
      newPosition.feesOwed1 = new Decimal(currentPosition.feesOwed1)
        .plus(Math.random() * 0.01)
        .toFixed(8);

      this.positions.set(poolId, newPosition);

      this.emitUpdate({
        type: 'position_update',
        poolId,
        position: newPosition,
        timestamp: new Date().toISOString(),
      });
    }, interval);

    this.intervals.set(poolId, intervalId);
  }

  stopMonitoring(poolId: string) {
    const interval = this.intervals.get(poolId);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(poolId);
    }
  }

  getPosition(poolId: string): PoolPosition | undefined {
    return this.positions.get(poolId);
  }

  getAllPositions(): PoolPosition[] {
    return Array.from(this.positions.values());
  }

  stopAllMonitoring() {
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals.clear();
  }
}

export const positionMonitor = new PositionMonitor();
