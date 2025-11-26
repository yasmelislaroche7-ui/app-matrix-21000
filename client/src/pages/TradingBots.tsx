import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Brain, Zap, TrendingUp, BarChart3, AlertCircle } from 'lucide-react';

interface Bot {
  id: string;
  botName: string;
  pair: string;
  isActive: boolean;
  aiStrategy: string;
  strategyDescription: string;
  profitLoss: string;
  totalTrades: number;
  winRate: string;
  apy: string;
  allocatedAmount: string;
  currentValue: string;
  rebalanceFrequency: string;
  aiRecommendation: string;
}

const TradingBots: React.FC = () => {
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState<string | null>(null);

  useEffect(() => {
    const fetchBots = async () => {
      try {
        const response = await fetch('/api/trading-bots');
        const data = await response.json();
        setBots(data || []);
      } catch (error) {
        console.error('Error fetching bots:', error);
        // Mock data with AI-driven strategies
        setBots([
          {
            id: '1',
            botName: 'Liquidity Optimizer V1',
            pair: 'ETH/USDC',
            isActive: true,
            aiStrategy: 'Dynamic Range Management',
            strategyDescription: 'Adjusts price ranges based on volatility and volume patterns using AI analysis',
            profitLoss: '2450.75',
            totalTrades: 156,
            winRate: '78.5',
            apy: '245.8',
            allocatedAmount: '15',
            currentValue: '17450.75',
            rebalanceFrequency: 'hourly',
            aiRecommendation: 'Reduce upper range by 2% based on current volatility trends',
          },
          {
            id: '2',
            botName: 'Smart Fee Harvester',
            pair: 'ETH/USDC',
            isActive: true,
            aiStrategy: 'Intelligent Fee Collection',
            strategyDescription: 'Predicts optimal harvest timing using machine learning models',
            profitLoss: '1820.50',
            totalTrades: 89,
            winRate: '82.1',
            apy: '182.4',
            allocatedAmount: '12',
            currentValue: '13820.50',
            rebalanceFrequency: 'daily',
            aiRecommendation: 'Execute fee harvest now - predicted 3.2% optimal timing window',
          },
          {
            id: '3',
            botName: 'Volatility Sentinel',
            pair: 'SUSHI/ETH',
            isActive: true,
            aiStrategy: 'Market Sentiment Analysis',
            strategyDescription: 'Monitors market sentiment and adjusts liquidity positions accordingly',
            profitLoss: '1150.25',
            totalTrades: 201,
            winRate: '71.6',
            apy: '145.3',
            allocatedAmount: '8',
            currentValue: '9150.25',
            rebalanceFrequency: 'hourly',
            aiRecommendation: 'High volatility detected - tighten range to reduce impermanent loss',
          },
          {
            id: '4',
            botName: 'Compound Interest Bot',
            pair: 'WLD/ETH',
            isActive: false,
            aiStrategy: 'Yield Maximization',
            strategyDescription: 'Compounds fees and optimizes reinvestment using neural networks',
            profitLoss: '3200.80',
            totalTrades: 412,
            winRate: '85.3',
            apy: '320.5',
            allocatedAmount: '20',
            currentValue: '23200.80',
            rebalanceFrequency: 'daily',
            aiRecommendation: 'System ready. Enable to start automated compounding',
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

  const handleExecuteStrategy = async (botId: string) => {
    setExecuting(botId);
    try {
      const response = await fetch(`/api/trading-bots/${botId}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const result = await response.json();
      console.log('Strategy executed:', result);
      // Refresh bots
      const refreshResponse = await fetch('/api/trading-bots');
      const updated = await refreshResponse.json();
      setBots(updated || bots);
    } catch (error) {
      console.error('Error executing strategy:', error);
    } finally {
      setExecuting(null);
    }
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
        `}</style>
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Brain className="w-8 h-8 text-green-400" />
            <h1 className="text-4xl font-bold tracking-wider" data-testid="heading-trading-bots">
              ▶ BOTS IA UNISWAP V3
            </h1>
          </div>
          <div className="h-1 w-64 bg-green-500 glow"></div>
          <p className="text-sm text-green-400 mt-2">
            {'>'}  Liquidez Automática Inteligente con IA Neural
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-pulse text-green-500">
              [▓▓▓▓▓░░░░] Inicializando red neuronal...
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {bots.map((bot) => {
              const profitLoss = parseFloat(bot.profitLoss);
              const isProfit = profitLoss >= 0;

              return (
                <Card
                  key={bot.id}
                  className="bg-black border border-green-500 rounded-none relative overflow-hidden group hover:border-green-300 transition-colors"
                  data-testid={`card-bot-${bot.id}`}
                >
                  {/* Glow effect */}
                  <div className="absolute inset-0 bg-green-500 opacity-0 group-hover:opacity-5 transition-opacity"></div>

                  <div className="relative p-6 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <Brain className="w-5 h-5 text-green-400 flex-shrink-0" />
                        <div className="flex-1">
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
                            : 'bg-yellow-700 text-yellow-200 border-yellow-700'
                        } border flex-shrink-0`}
                        data-testid={`badge-status-${bot.id}`}
                      >
                        {bot.isActive ? '● ACTIVO' : '○ PAUSED'}
                      </Badge>
                    </div>

                    {/* AI Strategy */}
                    <div className="bg-black/50 border-l-2 border-green-600 pl-3 py-2">
                      <p className="text-xs text-green-600 font-bold">{'>'}  IA STRATEGY</p>
                      <p className="text-sm text-green-400 font-bold">{bot.aiStrategy}</p>
                      <p className="text-xs text-green-700 mt-1">{bot.strategyDescription}</p>
                    </div>

                    {/* Performance Metrics */}
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="text-green-600">GANANCIAS</p>
                        <p className={`text-sm font-bold ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
                          {isProfit ? '+' : ''} ${profitLoss.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-green-600">APY</p>
                        <p className="text-sm font-bold text-green-400">{bot.apy}%</p>
                      </div>
                      <div>
                        <p className="text-green-600">TRADES</p>
                        <p className="text-sm font-bold text-green-400">{bot.totalTrades}</p>
                      </div>
                      <div>
                        <p className="text-green-600">WIN RATE</p>
                        <p className="text-sm font-bold text-green-400">{bot.winRate}%</p>
                      </div>
                    </div>

                    {/* AI Recommendation */}
                    <div className="bg-black/50 border-l-2 border-yellow-600 pl-3 py-2">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-xs text-yellow-600 font-bold">IA RECOMMEND</p>
                          <p className="text-xs text-yellow-500">{bot.aiRecommendation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Position Info */}
                    <div className="grid grid-cols-2 gap-4 text-xs border-t border-green-700 pt-3">
                      <div>
                        <p className="text-green-600">ASIGNADO</p>
                        <p className="text-green-400 font-bold">{bot.allocatedAmount} ETH</p>
                      </div>
                      <div>
                        <p className="text-green-600">VALOR ACTUAL</p>
                        <p className="text-green-400 font-bold">${parseFloat(bot.currentValue).toFixed(2)}</p>
                      </div>
                    </div>

                    {/* Rebalance Frequency */}
                    <div className="flex items-center justify-between text-xs border-t border-green-700 pt-3">
                      <div>
                        <p className="text-green-600">REBALANCE</p>
                        <p className="text-green-400 font-bold capitalize">{bot.rebalanceFrequency}</p>
                      </div>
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
                        onClick={() => handleExecuteStrategy(bot.id)}
                        disabled={executing === bot.id}
                        className="flex-1 bg-green-600 text-black hover:bg-green-500 border-0 text-xs font-bold tracking-wider"
                        data-testid={`button-execute-${bot.id}`}
                      >
                        {executing === bot.id ? 'EJECUTANDO...' : 'EJECUTAR IA'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 border-green-500 text-green-500 hover:bg-green-500/10 text-xs font-bold"
                        data-testid={`button-stats-${bot.id}`}
                      >
                        STATS
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* System Status */}
        <div className="mt-12 border border-green-500 p-4 bg-black/50 backdrop-blur">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-green-600">{'>'}  BOTS ACTIVOS</p>
              <span className="text-green-400 font-bold">{bots.filter(b => b.isActive).length}/4</span>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-green-600">{'>'}  GANANCIAS TOTALES</p>
              <span className="text-green-400 font-bold">
                ${bots.reduce((sum, b) => sum + parseFloat(b.profitLoss), 0).toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-green-600">{'>'}  APY PROMEDIO</p>
              <span className="text-green-400 font-bold">
                {(bots.reduce((sum, b) => sum + parseFloat(b.apy), 0) / bots.length).toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-green-700">
              <p className="text-xs text-green-600">{'>'}  RED NEURONAL</p>
              <span className="text-green-400 animate-pulse font-bold">[●] OPERATIVO</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradingBots;
