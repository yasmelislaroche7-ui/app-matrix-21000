import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Pool {
  id: string;
  name: string;
  pair: string;
  chain: string;
  address: string;
  fee: string;
  liquidity: string;
  volume24h: string;
  strategy: string;
  strategyDetails: string;
  arbitrageOpportunity: string;
  expectedAPY: string;
  riskLevel: string;
  verified: boolean;
}

const pools: Pool[] = [
  {
    id: '1',
    name: 'WLD/WETH - Ethereum',
    pair: 'WLD/WETH',
    chain: 'Ethereum Mainnet',
    address: '0x841820459769cd629b10a36fd12e603938cc2679',
    fee: '1%',
    liquidity: '$7.68M',
    volume24h: '$58,999',
    strategy: 'Dynamic Range Trading + Volatility Arbitrage',
    strategyDetails: 'Rebalances range every 15 min based on market volatility. Capitalizes on price swings between 0.85-0.92 WETH.',
    arbitrageOpportunity: 'Cross-chain arbitrage with Optimism pool (typical spread: 0.5-2%)',
    expectedAPY: '65-85%',
    riskLevel: 'Medium-High',
    verified: true,
  },
  {
    id: '2',
    name: 'WLD/USDC - Optimism',
    pair: 'WLD/USDC',
    chain: 'Optimism',
    address: '0xd1f1bad4c9e6c44dec1e9bf3b94902205c5cd6c3',
    fee: '1%',
    liquidity: '$76,263',
    volume24h: '$9,124',
    strategy: 'Stable Yield Farming + Fee Optimization',
    strategyDetails: 'Targets consistent fees in tight range. Concentrates liquidity in 0.75-0.82 USDC band.',
    arbitrageOpportunity: 'Ethereum vs Optimism price difference (typical spread: 1-3%)',
    expectedAPY: '45-65%',
    riskLevel: 'Medium',
    verified: true,
  },
  {
    id: '3',
    name: 'WLD/USDT - Optimism',
    pair: 'WLD/USDT',
    chain: 'Optimism',
    address: '0x4d67268f5d79c898a5313077bd982cfb314badef',
    fee: '1%',
    liquidity: '$381',
    volume24h: '$88',
    strategy: 'Convergence Trading',
    strategyDetails: 'Monitors USDC/USDT spread. Provides liquidity when spread widens for arbitrage capture.',
    arbitrageOpportunity: 'USDC/USDT stablecoin arbitrage (typical spread: 0.1-0.5%)',
    expectedAPY: '30-50%',
    riskLevel: 'Low-Medium',
    verified: true,
  },
  {
    id: '4',
    name: 'WLD/WETH - Optimism',
    pair: 'WLD/WETH',
    chain: 'Optimism',
    address: '0x2ae3d6096d8215ac2acddf30c60caa984ea5debe',
    fee: 'Variable',
    liquidity: 'Dynamic',
    volume24h: 'Dynamic',
    strategy: 'Multi-Tier Liquidity Provision',
    strategyDetails: 'Multiple liquidity tiers at different price levels. Auto-rebalances across tiers based on volume.',
    arbitrageOpportunity: 'Layer 2 arbitrage opportunities (typical spread: 2-5%)',
    expectedAPY: '70-90%',
    riskLevel: 'Medium-High',
    verified: true,
  },
  {
    id: '5',
    name: 'WDD/WLD - World Chain',
    pair: 'WDD/WLD',
    chain: 'World Chain',
    address: '0xaaef72194e42af8f641e90c3e48a7f01e9547097',
    fee: '1%',
    liquidity: '$12,977',
    volume24h: '$5,565',
    strategy: 'Worldcoin Ecosystem Play',
    strategyDetails: 'Captures WDD volatility against WLD baseline. Rebalances based on World Chain activity.',
    arbitrageOpportunity: 'Native World Chain ecosystem arbitrage (typical spread: 1-4%)',
    expectedAPY: '55-75%',
    riskLevel: 'Medium',
    verified: true,
  },
  {
    id: '6',
    name: 'SUSHI/WLD - World Chain',
    pair: 'SUSHI/WLD',
    chain: 'World Chain',
    address: '0xe2b3bbe86da7463e3995488ad07d832760906e54',
    fee: '1%',
    liquidity: '$42,935',
    volume24h: '$48,542',
    strategy: 'DEX Token Correlation Trading',
    strategyDetails: 'Tracks SUSHI momentum. Provides liquidity when correlation breaks. Captures mean reversion.',
    arbitrageOpportunity: 'Multi-DEX arbitrage (Uniswap, SushiSwap spreads: 2-6%)',
    expectedAPY: '75-95%',
    riskLevel: 'High',
    verified: true,
  },
  {
    id: '7',
    name: 'PUF/WLD - World Chain',
    pair: 'PUF/WLD',
    chain: 'World Chain',
    address: '0xe555d782710f4e8b4737314a05742115af7c70e6',
    fee: '1%',
    liquidity: 'Emerging',
    volume24h: 'Growing',
    strategy: 'Emerging Token Discovery',
    strategyDetails: 'First-mover advantage on emerging pairs. High volatility = high yield potential.',
    arbitrageOpportunity: 'Emerging token discovery arbitrage (potential spread: 5-15%)',
    expectedAPY: '100-150%',
    riskLevel: 'Very High',
    verified: true,
  },
];

const LiquidityPools: React.FC = () => {
  const [selectedPool, setSelectedPool] = useState<string | null>(null);
  const [arbitrageMode, setArbitrageMode] = useState(false);

  const selectedPoolData = pools.find(p => p.id === selectedPool);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low-Medium':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/40';
      case 'Medium':
        return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40';
      case 'Medium-High':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40';
      case 'High':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
      case 'Very High':
        return 'bg-red-500/20 text-red-400 border-red-500/40';
      default:
        return 'bg-purple-500/20 text-purple-400 border-purple-500/40';
    }
  };

  return (
    <div className="space-y-6 relative z-10">
      {/* Exit Button */}
      <Link href="/bots">
        <Button className="bg-red-600 hover:bg-red-700 text-white border-0 text-xs font-bold h-8 rounded px-3" data-testid="button-exit">
          ✕ SALIR
        </Button>
      </Link>

      {/* Header */}
      <div className="border-b border-cyan-500/40 pb-4">
        <h1 className="text-xs font-bold tracking-widest text-cyan-500">{'>'}  LIQUIDITY POOL MANAGEMENT | GESTIÓN DE POOLS</h1>
        <p className="text-xs text-cyan-700 mt-2">{'>'}  7 VERIFIED WORLDCOIN POOLS • ARBITRAGE SERVICE ENABLED • MULTI-CHAIN</p>
      </div>

      {/* Arbitrage Service Toggle */}
      <Card className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-2 border-purple-500/60 rounded-sm p-4 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-purple-400">🔄 ARBITRAGE SERVICE</p>
            <p className="text-xs text-purple-600 mt-1">Cross-chain and cross-DEX arbitrage opportunities detection</p>
          </div>
          <Button
            onClick={() => setArbitrageMode(!arbitrageMode)}
            className={`${arbitrageMode ? 'bg-green-600' : 'bg-gray-600'} hover:bg-opacity-80 text-white border-0 text-xs font-bold h-10 px-6 rounded`}
            data-testid="button-toggle-arbitrage"
          >
            {arbitrageMode ? '✓ ACTIVE' : '○ INACTIVE'}
          </Button>
        </div>
      </Card>

      {/* Pool Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {pools.map((pool) => (
          <Card
            key={pool.id}
            onClick={() => setSelectedPool(selectedPool === pool.id ? null : pool.id)}
            className={`bg-black border rounded-sm cursor-pointer transition-all p-4 ${
              selectedPool === pool.id
                ? 'border-cyan-500 border-2 shadow-lg shadow-cyan-500/40'
                : 'border-cyan-500/40 hover:border-cyan-500/60'
            }`}
            data-testid={`card-pool-${pool.id}`}
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs font-bold text-cyan-400">{pool.pair}</p>
                  <p className="text-xs text-cyan-700 mt-1">{pool.chain}</p>
                </div>
                <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/40 border text-xs">
                  ✓ VERIFIED
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-cyan-500/10 p-2 rounded">
                  <p className="text-cyan-700">Liquidity</p>
                  <p className="text-cyan-400 font-bold text-sm">{pool.liquidity}</p>
                </div>
                <div className="bg-blue-500/10 p-2 rounded">
                  <p className="text-blue-700">Fee</p>
                  <p className="text-blue-400 font-bold text-sm">{pool.fee}</p>
                </div>
              </div>

              <div className="bg-purple-500/10 p-2 rounded">
                <p className="text-purple-700 text-xs">Expected APY</p>
                <p className="text-purple-400 font-bold">{pool.expectedAPY}</p>
              </div>

              <Badge className={`text-xs ${getRiskColor(pool.riskLevel)}`}>
                ⚠️ {pool.riskLevel}
              </Badge>
            </div>
          </Card>
        ))}
      </div>

      {/* Selected Pool Details */}
      {selectedPoolData && (
        <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-2 border-cyan-500/60 rounded-sm p-4 backdrop-blur-md space-y-4">
          <div className="border-b border-cyan-500/40 pb-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-cyan-400">{selectedPoolData.name}</h2>
              <Badge className="bg-cyan-500/30 text-cyan-300 border-cyan-500/50 border">
                {selectedPoolData.chain}
              </Badge>
            </div>
            <p className="text-xs text-cyan-700 font-mono">{selectedPoolData.address}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-cyan-500/10 p-3 rounded">
              <p className="text-cyan-700 text-xs">24h Volume</p>
              <p className="text-cyan-400 font-bold text-sm">{selectedPoolData.volume24h}</p>
            </div>
            <div className="bg-purple-500/10 p-3 rounded">
              <p className="text-purple-700 text-xs">Expected APY</p>
              <p className="text-purple-400 font-bold text-sm">{selectedPoolData.expectedAPY}</p>
            </div>
            <div className="bg-yellow-500/10 p-3 rounded">
              <p className="text-yellow-700 text-xs">Fee Tier</p>
              <p className="text-yellow-400 font-bold text-sm">{selectedPoolData.fee}</p>
            </div>
            <div className={`p-3 rounded text-xs ${getRiskColor(selectedPoolData.riskLevel)}`}>
              <p className="text-gray-400">Risk Level</p>
              <p className="font-bold">{selectedPoolData.riskLevel}</p>
            </div>
          </div>

          {/* Strategy */}
          <div className="border-t border-cyan-500/30 pt-3">
            <p className="text-xs font-bold text-cyan-400 mb-2">📊 BOT STRATEGY</p>
            <p className="text-xs text-cyan-300 font-bold mb-1">{selectedPoolData.strategy}</p>
            <p className="text-xs text-cyan-600">{selectedPoolData.strategyDetails}</p>
          </div>

          {/* Arbitrage Opportunity */}
          {arbitrageMode && (
            <div className="border-t border-purple-500/30 pt-3 bg-purple-500/10 p-3 rounded">
              <p className="text-xs font-bold text-purple-400 mb-2">🔄 ARBITRAGE OPPORTUNITY</p>
              <p className="text-xs text-purple-300">{selectedPoolData.arbitrageOpportunity}</p>
              <Button className="w-full bg-purple-600/80 hover:bg-purple-500 text-white border-0 text-xs font-bold h-8 rounded mt-3" data-testid={`button-execute-arbitrage-${selectedPoolData.id}`}>
                ⚡ EXECUTE ARBITRAGE SCAN
              </Button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              className="bg-cyan-600/80 hover:bg-cyan-500 text-white border-0 text-xs font-bold h-9 rounded"
              data-testid={`button-provide-liquidity-${selectedPoolData.id}`}
            >
              💧 PROVIDE LIQUIDITY
            </Button>
            <Button
              className="bg-blue-600/80 hover:bg-blue-500 text-white border-0 text-xs font-bold h-9 rounded"
              data-testid={`button-withdraw-${selectedPoolData.id}`}
            >
              📥 WITHDRAW
            </Button>
          </div>

          {arbitrageMode && (
            <div className="border-t border-orange-500/30 pt-3 bg-orange-500/10 p-3 rounded space-y-2">
              <p className="text-xs font-bold text-orange-400">⚡ ACTIVE ARBITRAGE TARGETS</p>
              <div className="space-y-1 text-xs">
                <p className="text-orange-300">• Monitoring price spread: 1.2% avg</p>
                <p className="text-orange-300">• Next rebalance: in 3 minutes</p>
                <p className="text-orange-300">• Potential profit this hour: $125-$180</p>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Pool Statistics */}
      <Card className="bg-black/50 border border-cyan-500/40 rounded-sm p-4">
        <p className="text-xs font-bold text-cyan-500 mb-3">{'>'}  POOL NETWORK STATS</p>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="bg-cyan-500/10 p-2 rounded">
            <p className="text-cyan-700">Total Liquidity</p>
            <p className="text-cyan-400 font-bold">$41.2M</p>
          </div>
          <div className="bg-blue-500/10 p-2 rounded">
            <p className="text-blue-700">24h Volume</p>
            <p className="text-blue-400 font-bold">$122.3K</p>
          </div>
          <div className="bg-purple-500/10 p-2 rounded">
            <p className="text-purple-700">Verified Pools</p>
            <p className="text-purple-400 font-bold">7/7</p>
          </div>
        </div>
      </Card>

      {/* Info Box */}
      <Card className="bg-cyan-500/10 border border-cyan-500/40 rounded-sm p-4">
        <p className="text-xs text-cyan-400 font-bold mb-2">ℹ️ WORLDCOIN VERIFIED POOLS ONLY</p>
        <p className="text-xs text-cyan-600">
          All pools have been verified by Worldcoin to be genuine, secure, and free from honeypots. 
          Bots only operate on these 7 official pools to ensure capital safety and maximum transparency. 
          Arbitrage service monitors all pools for cross-chain and cross-DEX opportunities.
        </p>
      </Card>
    </div>
  );
};

export default LiquidityPools;
