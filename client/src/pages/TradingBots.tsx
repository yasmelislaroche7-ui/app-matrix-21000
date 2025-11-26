import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Brain, Zap, TrendingUp, AlertCircle } from 'lucide-react';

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
        setBots([
          {
            id: '1',
            botName: 'Optimizer V1',
            pair: 'ETH/USDC',
            isActive: true,
            aiStrategy: 'Dynamic Range',
            strategyDescription: 'Rango dinámico basado en volatilidad',
            profitLoss: '2450.75',
            totalTrades: 156,
            winRate: '78.5',
            apy: '245.8',
            allocatedAmount: '15',
            currentValue: '17450.75',
            rebalanceFrequency: 'hourly',
            aiRecommendation: 'Reduce rango superior 2%',
          },
          {
            id: '2',
            botName: 'Fee Harvester',
            pair: 'ETH/USDC',
            isActive: true,
            aiStrategy: 'Smart Harvest',
            strategyDescription: 'Recolección inteligente de fees',
            profitLoss: '1820.50',
            totalTrades: 89,
            winRate: '82.1',
            apy: '182.4',
            allocatedAmount: '12',
            currentValue: '13820.50',
            rebalanceFrequency: 'daily',
            aiRecommendation: 'Ejecutar harvest ahora - ventana 3.2%',
          },
          {
            id: '3',
            botName: 'Volatility Watcher',
            pair: 'SUSHI/ETH',
            isActive: true,
            aiStrategy: 'Sentiment Analysis',
            strategyDescription: 'Análisis de sentimiento de mercado',
            profitLoss: '1150.25',
            totalTrades: 201,
            winRate: '71.6',
            apy: '145.3',
            allocatedAmount: '8',
            currentValue: '9150.25',
            rebalanceFrequency: 'hourly',
            aiRecommendation: 'Volatilidad alta - estrechar rango',
          },
          {
            id: '4',
            botName: 'Compound Bot',
            pair: 'WLD/ETH',
            isActive: false,
            aiStrategy: 'Yield Max',
            strategyDescription: 'Compounding automático con IA',
            profitLoss: '3200.80',
            totalTrades: 412,
            winRate: '85.3',
            apy: '320.5',
            allocatedAmount: '20',
            currentValue: '23200.80',
            rebalanceFrequency: 'daily',
            aiRecommendation: 'Sistema listo para activar',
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
    } catch (error) {
      console.error('Error executing strategy:', error);
    } finally {
      setExecuting(null);
    }
  };

  return (
    <div className="relative">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-4 h-4 text-green-400" />
          <h1 className="text-sm font-bold tracking-wider text-green-500" data-testid="heading-trading-bots">
            {'>'}  BOTS INTELIGENTES UNISWAP V3
          </h1>
        </div>
        <div className="h-px w-full bg-green-500/30"></div>
        <p className="text-xs text-green-600 mt-2">{'>'}  Gestión automática de liquidez con IA neural</p>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block text-xs text-green-500 animate-pulse font-mono">
            [▓▓▓▓░░░░] Inicializando...
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bots.map((bot) => {
            const profitLoss = parseFloat(bot.profitLoss);
            const isProfit = profitLoss >= 0;

            return (
              <Card
                key={bot.id}
                className="bg-black border border-green-500/40 rounded-sm relative overflow-hidden group hover:border-green-400/60 transition-colors"
                data-testid={`card-bot-${bot.id}`}
              >
                <div className="relative p-4 space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h3 className="text-xs font-bold text-green-500" data-testid={`text-bot-name-${bot.id}`}>
                        {bot.botName}
                      </h3>
                      <p className="text-xs text-green-700">{bot.pair}</p>
                    </div>
                    <Badge
                      className={`text-xs py-0.5 px-1.5 ${
                        bot.isActive
                          ? 'bg-green-500/20 text-green-400 border-green-500/40'
                          : 'bg-yellow-700/20 text-yellow-400 border-yellow-700/40'
                      } border`}
                      data-testid={`badge-status-${bot.id}`}
                    >
                      {bot.isActive ? '●' : '○'}
                    </Badge>
                  </div>

                  {/* Strategy */}
                  <div className="text-xs space-y-1">
                    <p className="text-green-700">{'>'}  ESTRATEGIA</p>
                    <p className="text-green-500 font-mono text-xs">{bot.aiStrategy}</p>
                    <p className="text-green-800 text-xs">{bot.strategyDescription}</p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-4 gap-2 text-xs">
                    <div>
                      <p className="text-green-700 text-xs">GAIN</p>
                      <p className={`text-xs font-bold ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
                        ${profitLoss.toFixed(0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-green-700 text-xs">APY</p>
                      <p className="text-green-400 font-bold text-xs">{bot.apy}%</p>
                    </div>
                    <div>
                      <p className="text-green-700 text-xs">TRD</p>
                      <p className="text-green-400 font-bold text-xs">{bot.totalTrades}</p>
                    </div>
                    <div>
                      <p className="text-green-700 text-xs">WIN</p>
                      <p className="text-green-400 font-bold text-xs">{bot.winRate}%</p>
                    </div>
                  </div>

                  {/* AI Recommendation */}
                  <div className="bg-black/50 border-l border-yellow-600/40 pl-2 py-2 text-xs">
                    <p className="text-yellow-600 text-xs">{'>'}  IA RECOMENDACIÓN</p>
                    <p className="text-yellow-500/80 text-xs">{bot.aiRecommendation}</p>
                  </div>

                  {/* Position */}
                  <div className="grid grid-cols-2 gap-2 text-xs border-t border-green-700/30 pt-2">
                    <div>
                      <p className="text-green-700 text-xs">FONDO</p>
                      <p className="text-green-400 font-bold text-xs">{bot.allocatedAmount} ETH</p>
                    </div>
                    <div>
                      <p className="text-green-700 text-xs">VALOR</p>
                      <p className="text-green-400 font-bold text-xs">${parseFloat(bot.currentValue).toFixed(0)}</p>
                    </div>
                  </div>

                  {/* Rebalance & Toggle */}
                  <div className="flex items-center justify-between text-xs border-t border-green-700/30 pt-2">
                    <span className="text-green-700">REBALANCE: <span className="text-green-500 text-xs">{bot.rebalanceFrequency}</span></span>
                    <Switch
                      checked={bot.isActive}
                      onCheckedChange={() => handleToggleBot(bot.id, bot.isActive)}
                      data-testid={`switch-active-${bot.id}`}
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 border-t border-green-700/30 pt-2">
                    <Button
                      size="sm"
                      onClick={() => handleExecuteStrategy(bot.id)}
                      disabled={executing === bot.id}
                      className="flex-1 bg-green-600/80 text-black hover:bg-green-500 border-0 text-xs py-1 h-auto"
                      data-testid={`button-execute-${bot.id}`}
                    >
                      {executing === bot.id ? 'EXEC...' : 'EJECUTAR'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 border-green-500/40 text-green-500 hover:bg-green-500/10 text-xs py-1 h-auto"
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

      {/* Footer Stats */}
      <div className="mt-6 border border-green-500/30 p-3 bg-black/50 backdrop-blur-md text-xs">
        <div className="grid grid-cols-4 gap-4">
          <div>
            <p className="text-green-700">{'>'}  ACTIVOS</p>
            <p className="text-green-400 font-bold text-sm">{bots.filter(b => b.isActive).length}/4</p>
          </div>
          <div>
            <p className="text-green-700">{'>'}  GANANCIAS</p>
            <p className="text-green-400 font-bold text-sm">${bots.reduce((sum, b) => sum + parseFloat(b.profitLoss), 0).toFixed(0)}</p>
          </div>
          <div>
            <p className="text-green-700">{'>'}  APY PRO</p>
            <p className="text-green-400 font-bold text-sm">
              {(bots.reduce((sum, b) => sum + parseFloat(b.apy), 0) / bots.length).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-green-700">{'>'}  ESTADO</p>
            <p className="text-green-400 font-bold text-sm animate-pulse">[●] ON</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradingBots;
