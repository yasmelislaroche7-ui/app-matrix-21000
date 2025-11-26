import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { TrendingUp, TrendingDown, Activity, Zap } from 'lucide-react';

interface Bot {
  id: string;
  botName: string;
  botType: string;
  poolId: string;
  pair: string;
  isActive: boolean;
  profitLoss: string;
  totalTrades: number;
  winRate: string;
  apy: string;
  allocatedAmount: string;
  currentValue: string;
  minPrice: string;
  maxPrice: string;
}

const TradingBots: React.FC = () => {
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch bots
    const fetchBots = async () => {
      try {
        const response = await fetch('/api/trading-bots');
        const data = await response.json();
        setBots(data || []);
      } catch (error) {
        console.error('Error fetching bots:', error);
        // Mock data for demo
        setBots([
          {
            id: '1',
            botName: 'Range Trader Alpha',
            botType: 'range_trading',
            poolId: '1',
            pair: 'ETH/USDC',
            isActive: true,
            profitLoss: '1250.50',
            totalTrades: 42,
            winRate: '68.5',
            apy: '145.2',
            allocatedAmount: '10',
            currentValue: '11250.50',
            minPrice: '2400',
            maxPrice: '2600',
          },
          {
            id: '2',
            botName: 'Momentum Rider',
            botType: 'momentum',
            poolId: '1',
            pair: 'ETH/USDC',
            isActive: true,
            profitLoss: '850.25',
            totalTrades: 28,
            winRate: '71.4',
            apy: '98.5',
            allocatedAmount: '8',
            currentValue: '8850.25',
            minPrice: '2300',
            maxPrice: '2700',
          },
          {
            id: '3',
            botName: 'Arbitrage Scanner',
            botType: 'arbitrage',
            poolId: '1',
            pair: 'USDC/SUSHI',
            isActive: false,
            profitLoss: '420.75',
            totalTrades: 156,
            winRate: '62.3',
            apy: '52.1',
            allocatedAmount: '5',
            currentValue: '5420.75',
            minPrice: '0.85',
            maxPrice: '1.15',
          },
          {
            id: '4',
            botName: 'Liquidity Vault',
            botType: 'liquidity_provider',
            poolId: '1',
            pair: 'WLD/ETH',
            isActive: true,
            profitLoss: '2100.80',
            totalTrades: 89,
            winRate: '85.2',
            apy: '220.8',
            allocatedAmount: '15',
            currentValue: '17100.80',
            minPrice: '0.0010',
            maxPrice: '0.0020',
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchBots();
  }, []);

  const handleToggleBot = async (botId: string, currentState: boolean) => {
    try {
      const response = await fetch(`/api/trading-bots/${botId}/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !currentState }),
      });
      const updated = await response.json();
      setBots(bots.map(b => b.id === botId ? updated : b));
    } catch (error) {
      console.error('Error toggling bot:', error);
    }
  };

  const getBotIcon = (botType: string) => {
    switch (botType) {
      case 'momentum':
        return <TrendingUp className="w-5 h-5" />;
      case 'arbitrage':
        return <Zap className="w-5 h-5" />;
      case 'liquidity_provider':
        return <Activity className="w-5 h-5" />;
      default:
        return <TrendingDown className="w-5 h-5" />;
    }
  };

  const getBotTypeLabel = (botType: string) => {
    const labels: Record<string, string> = {
      range_trading: 'Rango',
      momentum: 'Momentum',
      arbitrage: 'Arbitraje',
      liquidity_provider: 'Proveedor',
    };
    return labels[botType] || botType;
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-green-500 font-mono">
      {/* Matrix rain background */}
      <div className="fixed inset-0 pointer-events-none">
        <svg className="w-full h-full opacity-5" viewBox="0 0 1200 600">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g fill="currentColor" filter="url(#glow)">
            {Array.from({ length: 100 }).map((_, i) => (
              <text
                key={i}
                x={Math.random() * 1200}
                y={Math.random() * 600}
                fontSize="12"
                opacity={Math.random() * 0.5}
                style={{
                  animation: `fall ${3 + Math.random() * 7}s linear infinite`,
                  animationDelay: `${Math.random() * 2}s`,
                }}
              >
                {String.fromCharCode(33 + Math.random() * 94)}
              </text>
            ))}
          </g>
        </svg>
        <style>{`
          @keyframes fall {
            from { transform: translateY(-10px); opacity: 1; }
            to { transform: translateY(600px); opacity: 0; }
          }
          @keyframes matrixRain {
            0% { transform: translateY(-100%); opacity: 1; }
            100% { transform: translateY(100vh); opacity: 0; }
          }
          .matrix-char {
            animation: matrixRain 8s linear infinite;
            font-family: 'JetBrains Mono', monospace;
            font-weight: bold;
            color: #00ff00;
            text-shadow: 0 0 10px rgba(0, 255, 0, 0.8);
          }
        `}</style>
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 tracking-wider" data-testid="heading-trading-bots">
            ▶ TRADING BOTS UNISWAP V3
          </h1>
          <div className="h-1 w-32 bg-green-500 glow"></div>
          <p className="text-sm text-green-400 mt-2">{'>'}  Sistema de bots autónomos para liquidity pools</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-pulse text-green-500">
              [█████████░] Iniciando sistema de trading...
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {bots.map((bot) => {
              const profitLoss = parseFloat(bot.profitLoss);
              const isProfit = profitLoss >= 0;

              return (
                <Card
                  key={bot.id}
                  className="bg-black border border-green-500 rounded-none relative overflow-hidden group hover:border-green-400 transition-colors"
                  data-testid={`card-bot-${bot.id}`}
                >
                  {/* Glow effect */}
                  <div className="absolute inset-0 bg-green-500 opacity-0 group-hover:opacity-5 transition-opacity"></div>

                  <div className="relative p-6 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-green-400">{getBotIcon(bot.botType)}</div>
                        <div>
                          <h3 className="text-lg font-bold text-green-500" data-testid={`text-bot-name-${bot.id}`}>
                            {bot.botName}
                          </h3>
                          <p className="text-xs text-green-600">{bot.pair}</p>
                        </div>
                      </div>
                      <Badge
                        className={`${
                          bot.isActive
                            ? 'bg-green-500 text-black border-green-500'
                            : 'bg-gray-700 text-gray-300 border-gray-700'
                        } border`}
                        data-testid={`badge-status-${bot.id}`}
                      >
                        {bot.isActive ? '● ACTIVO' : '○ INACTIVO'}
                      </Badge>
                    </div>

                    {/* Type */}
                    <div className="text-xs text-green-600">
                      {'>'}  TIPO: <span className="text-green-400">{getBotTypeLabel(bot.botType)}</span>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="text-green-600">GANANCIAS/PÉRDIDAS</p>
                        <p
                          className={`text-sm font-bold ${isProfit ? 'text-green-400' : 'text-red-400'}`}
                          data-testid={`text-profit-${bot.id}`}
                        >
                          {isProfit ? '+' : ''} ${profitLoss.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-green-600">APY</p>
                        <p className="text-sm font-bold text-green-400" data-testid={`text-apy-${bot.id}`}>
                          {bot.apy}%
                        </p>
                      </div>
                      <div>
                        <p className="text-green-600">TRADES</p>
                        <p className="text-sm font-bold text-green-400" data-testid={`text-trades-${bot.id}`}>
                          {bot.totalTrades}
                        </p>
                      </div>
                      <div>
                        <p className="text-green-600">WIN RATE</p>
                        <p className="text-sm font-bold text-green-400" data-testid={`text-winrate-${bot.id}`}>
                          {bot.winRate}%
                        </p>
                      </div>
                    </div>

                    {/* Price Range */}
                    <div className="text-xs border-t border-green-700 pt-3">
                      <p className="text-green-600">RANGO DE PRECIO</p>
                      <p className="text-green-400 text-xs font-mono" data-testid={`text-range-${bot.id}`}>
                        ${bot.minPrice} - ${bot.maxPrice}
                      </p>
                    </div>

                    {/* Values */}
                    <div className="grid grid-cols-2 gap-4 text-xs border-t border-green-700 pt-3">
                      <div>
                        <p className="text-green-600">ASIGNADO</p>
                        <p className="text-green-400 font-bold" data-testid={`text-allocated-${bot.id}`}>
                          {bot.allocatedAmount} ETH
                        </p>
                      </div>
                      <div>
                        <p className="text-green-600">VALOR ACTUAL</p>
                        <p className="text-green-400 font-bold" data-testid={`text-value-${bot.id}`}>
                          ${parseFloat(bot.currentValue).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Toggle */}
                    <div className="flex items-center justify-between border-t border-green-700 pt-4">
                      <span className="text-xs text-green-600">ESTADO</span>
                      <Switch
                        checked={bot.isActive}
                        onCheckedChange={() => handleToggleBot(bot.id, bot.isActive)}
                        data-testid={`switch-active-${bot.id}`}
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 border-t border-green-700 pt-4">
                      <Button
                        size="sm"
                        className="flex-1 bg-green-600 text-black hover:bg-green-500 border-0 text-xs font-bold tracking-wider"
                        data-testid={`button-details-${bot.id}`}
                      >
                        DETALLES
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 border-green-500 text-green-500 hover:bg-green-500/10 text-xs font-bold"
                        data-testid={`button-edit-${bot.id}`}
                      >
                        EDITAR
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* System Stats Footer */}
        <div className="mt-12 border border-green-500 p-4 bg-black/50 backdrop-blur">
          <div className="text-xs text-green-600 space-y-1">
            <p>{'>'}  BOTS ACTIVOS: <span className="text-green-400">{bots.filter(b => b.isActive).length}/4</span></p>
            <p>
              {'>'}  GANANCIAS TOTALES:{' '}
              <span className="text-green-400">
                ${bots.reduce((sum, b) => sum + parseFloat(b.profitLoss), 0).toFixed(2)}
              </span>
            </p>
            <p>
              {'>'}  APY PROMEDIO:{' '}
              <span className="text-green-400">
                {(bots.reduce((sum, b) => sum + parseFloat(b.apy), 0) / bots.length).toFixed(1)}%
              </span>
            </p>
            <p>{'>'}  ESTADO: <span className="text-green-400 animate-pulse">[●] CONECTADO</span></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradingBots;
