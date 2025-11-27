import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Link } from 'wouter';
import neoAvatar from '@assets/generated_images/neo_matrix_character_3d_avatar.png';
import trinityAvatar from '@assets/generated_images/trinity_matrix_character_3d_avatar.png';
import morpheusAvatar from '@assets/generated_images/morpheus_matrix_character_3d_avatar.png';
import sentinelaAvatar from '@assets/generated_images/sentinela_matrix_agent_3d_avatar.png';
import { getMarketData, formatPrice, formatVolume, getTrendColor, getTrendEmoji, MarketData } from '@/lib/marketData';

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
  riskMode?: string; // 'safe' or 'volatile'
  marketData?: MarketData;
}

const BotConfig: Record<string, { emoji: string; colorClass: string; name: string; icon: string; avatar: string }> = {
  '1': { emoji: '⚡', colorClass: 'cyan', name: 'NEO', icon: '🔮', avatar: neoAvatar },
  '2': { emoji: '💰', colorClass: 'emerald', name: 'TRINITY', icon: '💎', avatar: trinityAvatar },
  '3': { emoji: '🌊', colorClass: 'blue', name: 'MORPHEO', icon: '👑', avatar: morpheusAvatar },
  '4': { emoji: '🚀', colorClass: 'purple', name: 'CENTILENA', icon: '⚔️', avatar: sentinelaAvatar },
};

const colorStyles = {
  cyan: { border: 'border-cyan-500/40', hover: 'hover:border-cyan-500/60', text: 'text-cyan-400', bg: 'bg-cyan-500/10', label: 'text-cyan-700', button: 'bg-cyan-600/80' },
  emerald: { border: 'border-emerald-500/40', hover: 'hover:border-emerald-500/60', text: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'text-emerald-700', button: 'bg-emerald-600/80' },
  blue: { border: 'border-blue-500/40', hover: 'hover:border-blue-500/60', text: 'text-blue-400', bg: 'bg-blue-500/10', label: 'text-blue-700', button: 'bg-blue-600/80' },
  purple: { border: 'border-purple-500/40', hover: 'hover:border-purple-500/60', text: 'text-purple-400', bg: 'bg-purple-500/10', label: 'text-purple-700', button: 'bg-purple-600/80' },
};

interface CentinelaStats {
  commissionsDeposited: number;
  ownerDeposited: number;
  rewardsDistributed: number;
}

const TradingBots: React.FC = () => {
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState<string | null>(null);
  const [selectedBot, setSelectedBot] = useState<string | null>(null);
  const [isPremium] = useState(false); // Demo: false by default
  const [neoRiskMode, setNeoRiskMode] = useState<'safe' | 'volatile'>('safe');
  const [centinelaStats, setCentinelaStats] = useState<CentinelaStats>({
    commissionsDeposited: 4.82,
    ownerDeposited: 5.00,
    rewardsDistributed: 3.47,
  });
  const [updateKey, setUpdateKey] = useState(0);

  useEffect(() => {
    const fetchBots = async () => {
      try {
        const response = await fetch('/api/trading-bots');
        const data = await response.json();
        if (Array.isArray(data)) {
          setBots(data.map(bot => ({
            ...bot,
            marketData: getMarketData(bot.pair)
          })));
        } else {
          throw new Error('Invalid data format');
        }
      } catch (error) {
        console.error('Error fetching bots:', error);
        const initialBots = [
          {
            id: '1',
            botName: 'Neo',
            pair: 'ETH/USDC',
            isActive: true,
            aiStrategy: isPremium ? 'Multi-Leg Options + Delta Hedging' : 'Conservative Range Trading',
            strategyDescription: isPremium ? 'Rebalancing dinámico cada 15min • Arbitraje de volatilidad • Análisis de mercado IA' : 'Rango seguro • Bajo riesgo • Para principiantes',
            profitLoss: isPremium ? '8920.50' : '2450.75',
            totalTrades: isPremium ? 412 : 156,
            winRate: isPremium ? '85.2' : '78.5',
            apy: isPremium ? '382.4' : '58.3',
            allocatedAmount: '15',
            currentValue: isPremium ? '57920.50' : '17450.75',
            rebalanceFrequency: isPremium ? '15min' : 'hourly',
            aiRecommendation: isPremium ? 'Volatilidad EXTREMA - Señal COMPRA en opciones OTM' : 'Reduce rango 2% - volatilidad bajando',
            riskMode: isPremium ? 'volatile' : 'safe',
          },
          {
            id: '2',
            botName: 'Trinity',
            pair: 'ETH/USDC',
            isActive: true,
            aiStrategy: 'Smart Harvest',
            strategyDescription: 'Recolección automática de comisiones',
            profitLoss: '1820.50',
            totalTrades: 89,
            winRate: '82.1',
            apy: '182.4',
            allocatedAmount: '12',
            currentValue: '13820.50',
            rebalanceFrequency: 'daily',
            aiRecommendation: 'Óptimo para ejecutar - ventana 3.2%',
          },
          {
            id: '3',
            botName: 'Morpheo',
            pair: 'SUSHI/ETH',
            isActive: true,
            aiStrategy: 'Sentiment Analysis',
            strategyDescription: 'Analiza mercado en tiempo real',
            profitLoss: '1150.25',
            totalTrades: 201,
            winRate: '71.6',
            apy: '145.3',
            allocatedAmount: '8',
            currentValue: '9150.25',
            rebalanceFrequency: 'hourly',
            aiRecommendation: 'Volatilidad ALTA - proteger rango',
          },
          {
            id: '4',
            botName: 'Centilena',
            pair: 'WLD/ETH',
            isActive: false,
            aiStrategy: 'Yield Max',
            strategyDescription: 'Reinversión automática inteligente',
            profitLoss: '3200.80',
            totalTrades: 412,
            winRate: '85.3',
            apy: '320.5',
            allocatedAmount: '20',
            currentValue: '23200.80',
            rebalanceFrequency: 'daily',
            aiRecommendation: 'Listos para despegar - activate YA',
          },
        ];
        setBots(initialBots.map(bot => ({
          ...bot,
          marketData: getMarketData(bot.pair)
        })));
      } finally {
        setLoading(false);
      }
    };

    fetchBots();
  }, []);

  // Real-time market data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setBots(prevBots => 
        prevBots.map(bot => ({
          ...bot,
          marketData: getMarketData(bot.pair)
        }))
      );
      setUpdateKey(prev => prev + 1);
    }, 1000); // Update every second

    return () => clearInterval(interval);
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
      await response.json();
    } catch (error) {
      console.error('Error executing strategy:', error);
    } finally {
      setExecuting(null);
    }
  };

  const ProgressBar = ({ value, max = 100 }: { value: number; max?: number }) => {
    const percentage = (value / max) * 100;
    return (
      <div className="w-full h-1.5 bg-green-900/30 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all"
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    );
  };

  const getColorStyle = (color: string) => colorStyles[color as keyof typeof colorStyles] || colorStyles.cyan;

  const totalGains = bots.reduce((sum, b) => sum + parseFloat(b.profitLoss || '0'), 0);
  const avgApy = bots.length > 0 ? bots.reduce((sum, b) => sum + parseFloat(b.apy || '0'), 0) / bots.length : 0;

  return (
    <div className="relative">
      {/* Header Epic */}
      <div className="mb-8 border-b border-red-500/40 pb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🤖</span>
            <div>
              <h1 className="text-xs font-bold tracking-widest text-red-500">{'>'}  NEURAL TRADING NETWORK V3.0</h1>
              <p className="text-xs text-red-700 mt-1">{'>'}  NEO • TRINITY • MORPHEO • CENTILENA | MATRIX AGENTS</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-red-600 font-mono">[●●●●] SISTEMA VIVO</p>
            <p className="text-xs text-red-500 mt-1">🌐 CONECTADO A RED</p>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-2 text-xs text-red-600">
          <div className="bg-red-500/10 p-2 rounded border border-red-500/20">
            <p className="text-red-700">TOTAL GANANCIAS</p>
            <p className="text-red-400 font-bold text-sm">${totalGains.toFixed(0)}</p>
          </div>
          <div className="bg-red-500/10 p-2 rounded border border-red-500/20">
            <p className="text-red-700">APY PROMEDIO</p>
            <p className="text-red-400 font-bold text-sm">{avgApy.toFixed(1)}%</p>
          </div>
          <div className="bg-red-500/10 p-2 rounded border border-red-500/20">
            <p className="text-red-700">ACTIVOS</p>
            <p className="text-red-400 font-bold text-sm">{bots.filter(b => b.isActive).length}/4</p>
          </div>
          <div className="bg-red-500/10 p-2 rounded border border-red-500/20">
            <p className="text-red-700">TRADES TOTALES</p>
            <p className="text-red-400 font-bold text-sm">{bots.reduce((s, b) => s + b.totalTrades, 0)}</p>
          </div>
          <Link href="/pools">
            <Button className="w-full bg-cyan-600/80 hover:bg-cyan-500 text-white border-0 text-xs font-bold h-full rounded" data-testid="button-navigate-pools">
              💧 POOLS<br/>VERIFIED
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block text-sm text-green-500 animate-pulse font-mono">
            ⏳ INICIALIZANDO RED NEURONAL...
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bots.map((bot) => {
            const config = BotConfig[bot.id] || BotConfig['1'];
            const style = getColorStyle(config.colorClass);
            const profitLoss = parseFloat(bot.profitLoss || '0');
            const isProfit = profitLoss >= 0;
            const winRate = parseFloat(bot.winRate || '0');
            const isSelected = selectedBot === bot.id;
            const isCentinela = bot.id === '4';

            return (
              <Card
                key={bot.id}
                onClick={() => setSelectedBot(isSelected ? null : bot.id)}
                className={`bg-black border rounded-sm cursor-pointer transition-all ${style.border} ${style.hover}`}
                data-testid={`card-bot-${bot.id}`}
              >
                <div className="relative p-4 space-y-3">
                  {/* Bot Avatar - Full Character */}
                  <div className="flex justify-center mb-2 relative">
                    <img 
                      src={config.avatar} 
                      alt={bot.botName}
                      className="h-40 w-40 object-cover rounded-sm border border-green-500/40 shadow-lg shadow-green-500/20"
                    />
                    
                    {/* Centinela Badge */}
                    {isCentinela && (
                      <div className="absolute top-0 right-0 bg-purple-600/90 border border-purple-400 px-2 py-1 rounded text-xs text-purple-200 font-bold">
                        🛡️ CENTINELA
                      </div>
                    )}
                  </div>

                  {/* Neo Risk Mode Toggle Button */}
                  {bot.id === '1' && !isCentinela && (
                    <div className="flex gap-2 justify-center px-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setNeoRiskMode('safe');
                        }}
                        className={`flex-1 py-2 px-3 rounded text-xs font-bold transition-all border ${
                          neoRiskMode === 'safe'
                            ? 'bg-blue-600/80 text-black border-blue-500 shadow-lg shadow-blue-500/30'
                            : 'bg-blue-500/20 text-blue-400 border-blue-500/50'
                        }`}
                        data-testid="button-neo-safe-mode"
                      >
                        🛡️ SEGURO
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setNeoRiskMode('volatile');
                        }}
                        className={`flex-1 py-2 px-3 rounded text-xs font-bold transition-all border ${
                          neoRiskMode === 'volatile'
                            ? 'bg-yellow-600/80 text-black border-yellow-500 shadow-lg shadow-yellow-500/30'
                            : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
                        }`}
                        data-testid="button-neo-volatile-mode"
                      >
                        ⚠️ VOLÁTIL
                      </button>
                    </div>
                  )}

                  {/* Centinela Special Info Overlay */}
                  {isCentinela && (
                    <Card className="bg-purple-500/15 border border-purple-500/50 rounded-sm p-3 space-y-2">
                      <p className="text-xs font-bold text-purple-400">{'>'}  FONDO DE RECOMPENSAS COMUNITARIO</p>
                      
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between items-center bg-purple-900/30 p-2 rounded">
                          <span className="text-purple-400">💰 Comisiones Acumuladas:</span>
                          <span className="text-purple-300 font-bold">{centinelaStats.commissionsDeposited.toFixed(4)} ETH</span>
                        </div>
                        
                        <div className="flex justify-between items-center bg-purple-900/30 p-2 rounded">
                          <span className="text-purple-400">👤 Depósito del Dueño:</span>
                          <span className="text-purple-300 font-bold">{centinelaStats.ownerDeposited.toFixed(4)} ETH</span>
                        </div>
                        
                        <div className="flex justify-between items-center bg-green-900/30 p-2 rounded">
                          <span className="text-green-400">🎁 Recompensas Distribuidas:</span>
                          <span className="text-green-300 font-bold">{centinelaStats.rewardsDistributed.toFixed(4)} ETH</span>
                        </div>
                        
                        <div className="border-t border-purple-500/30 pt-2">
                          <div className="flex justify-between items-center bg-purple-900/50 p-2 rounded font-bold">
                            <span className="text-purple-300">💎 Total Activo:</span>
                            <span className="text-yellow-400">{(centinelaStats.commissionsDeposited + centinelaStats.ownerDeposited).toFixed(4)} ETH</span>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-xs text-purple-500 italic border-t border-purple-500/30 pt-2 mt-2">
                        ℹ️ Solo el dueño puede depositar • Trabaja 24/7 con comisiones del sistema
                      </p>
                    </Card>
                  )}
                </div>

                {/* Regular Bot Info - Hidden for Centinela when collapsed */}
                {!isCentinela && (
                  <div className="relative p-4 space-y-3 border-t border-green-500/20">

                  {/* Bot Header */}
                  <div className="flex items-start justify-between gap-2 px-4">
                    <div className="flex items-start gap-2 flex-1">
                      <span className="text-2xl">{config.emoji}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className={`text-xs font-bold ${bot.id === '1' ? 'text-red-500' : 'text-green-500'}`} data-testid={`text-bot-name-${bot.id}`}>
                            {bot.botName}
                          </h3>
                          <span className={`text-xs ${bot.id === '1' ? 'text-red-700' : 'text-green-700'}`}>{config.icon}</span>
                          {bot.id === '1' && (
                            <Badge className={`text-xs py-0.5 px-1.5 ${
                              isPremium
                                ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
                                : 'bg-blue-500/20 text-blue-400 border-blue-500/40'
                            } border text-[9px]`} data-testid={`badge-risk-mode-${bot.id}`}>
                              {isPremium ? '⚠️ VOLATILE' : '🛡️ SAFE'}
                            </Badge>
                          )}
                        </div>
                        <p className={`text-xs ${bot.id === '1' ? 'text-red-700' : 'text-green-700'}`}>{bot.pair} • {config.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        className={`text-xs py-0.5 px-1.5 ${
                          bot.isActive
                            ? 'bg-green-500/20 text-green-400 border-green-500/40'
                            : 'bg-yellow-700/20 text-yellow-400 border-yellow-700/40'
                        } border animate-pulse`}
                        data-testid={`badge-status-${bot.id}`}
                      >
                        {bot.isActive ? '🟢' : '🟡'}
                      </Badge>
                      <Switch
                        checked={bot.isActive}
                        onCheckedChange={() => handleToggleBot(bot.id, bot.isActive)}
                        data-testid={`switch-active-${bot.id}`}
                      />
                    </div>
                  </div>

                  {/* Market Data - Real-time */}
                  {bot.marketData && (
                    <div className={`${style.bg} rounded p-3 mx-4 text-xs space-y-2 border border-opacity-40`} style={{ borderColor: 'currentColor' }}>
                      <p className={`${style.label} font-bold mb-2`}>{'>'}  DATOS DE MERCADO EN VIVO</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-black/40 rounded p-2">
                          <p className="text-gray-500 text-xs">💰 Precio</p>
                          <p className={`${style.text} font-bold`}>${bot.marketData.currentPrice.toFixed(4)}</p>
                        </div>
                        <div className={`rounded p-2 ${bot.marketData.trend === 'up' ? 'bg-green-500/20' : bot.marketData.trend === 'down' ? 'bg-red-500/20' : 'bg-yellow-500/20'}`}>
                          <p className="text-gray-500 text-xs">📊 Tendencia</p>
                          <p className={`font-bold ${bot.marketData.trend === 'up' ? 'text-green-400' : bot.marketData.trend === 'down' ? 'text-red-400' : 'text-yellow-400'}`}>
                            {getTrendEmoji(bot.marketData.trend)} {bot.marketData.priceChangePercent24h > 0 ? '+' : ''}{bot.marketData.priceChangePercent24h.toFixed(2)}%
                          </p>
                        </div>
                        <div className="bg-black/40 rounded p-2">
                          <p className="text-gray-500 text-xs">📈 Volatilidad</p>
                          <p className={`${style.text} font-bold`}>{(bot.marketData.volatility * 100).toFixed(2)}%</p>
                        </div>
                        <div className="bg-black/40 rounded p-2">
                          <p className="text-gray-500 text-xs">📉 RSI</p>
                          <p className={`font-bold ${bot.marketData.rsi > 70 ? 'text-red-400' : bot.marketData.rsi < 30 ? 'text-green-400' : 'text-yellow-400'}`}>
                            {bot.marketData.rsi.toFixed(1)}
                          </p>
                        </div>
                        <div className="bg-black/40 rounded p-2 col-span-2">
                          <p className="text-gray-500 text-xs">💱 Volumen 24h</p>
                          <p className={`${style.text} font-bold`}>{formatVolume(bot.marketData.volume24h)}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Strategy */}
                  <div className={`${style.bg} border-l-2 border-opacity-50 pl-2 py-2 text-xs space-y-1 mx-4`} style={{ borderLeftColor: 'currentColor' }}>
                    <p className={`${style.label} text-xs font-bold`}>{'>'}  {bot.aiStrategy}</p>
                    <p className="text-green-600 text-xs">{bot.strategyDescription}</p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 text-xs mx-4">
                    <div className="bg-green-500/10 p-2 rounded">
                      <p className="text-green-700 text-xs">📈 GANANCIAS</p>
                      <p className={`text-sm font-bold ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
                        {isProfit ? '✓' : '✗'} ${Math.abs(profitLoss).toFixed(0)}
                      </p>
                      <ProgressBar value={Math.min(profitLoss, 5000)} max={5000} />
                    </div>
                    <div className="bg-blue-500/10 p-2 rounded">
                      <p className="text-blue-700 text-xs">📊 APY</p>
                      <p className="text-sm font-bold text-blue-400">{bot.apy}%</p>
                      <ProgressBar value={parseFloat(bot.apy || '0')} max={400} />
                    </div>
                    <div className="bg-purple-500/10 p-2 rounded">
                      <p className="text-purple-700 text-xs">🎯 WIN</p>
                      <p className="text-sm font-bold text-purple-400">{bot.winRate}%</p>
                      <ProgressBar value={winRate} max={100} />
                    </div>
                    <div className="bg-cyan-500/10 p-2 rounded">
                      <p className="text-cyan-700 text-xs">💱 TRADES</p>
                      <p className="text-sm font-bold text-cyan-400">{bot.totalTrades}</p>
                      <ProgressBar value={Math.min(bot.totalTrades, 500)} max={500} />
                    </div>
                  </div>

                  {/* AI Recommendation */}
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded p-2 mx-4">
                    <p className="text-yellow-600 text-xs font-bold">💡 IA INSIGHTS</p>
                    <p className="text-yellow-500/90 text-xs mt-1 font-mono">{bot.aiRecommendation}</p>
                  </div>

                  {/* Neo Premium Upgrade Banner */}
                  {bot.id === '1' && !isPremium && (
                    <div className="bg-gradient-to-r from-purple-500/25 to-yellow-500/25 border border-purple-500/60 rounded p-3 mx-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p className="text-purple-300 text-xs font-bold">💎 UNLOCK: NEO VOLATIL - 300-500% APY</p>
                          <p className="text-purple-400 text-xs mt-1">📊 Actual: 58% → 382% (+556% improvement)</p>
                          <p className="text-yellow-300 text-xs mt-1 font-mono">{'>'}  Multi-Leg Options • Real-time AI Rebalancing • Volatility Arbitrage</p>
                        </div>
                      </div>
                      <div className="bg-black/40 rounded p-2 mt-2 text-xs space-y-1">
                        <p className="text-green-400 font-bold">📈 Ejemplo: $1,000 = $4,000-$6,000 en 1 año</p>
                        <p className="text-green-400 text-xs">Comisión: 1 WLD (pago único permanente)</p>
                      </div>
                      <a href="/subscriptions" className="inline-block text-yellow-300 text-xs font-bold hover:text-yellow-200 transition-colors mt-2 px-2 py-1 bg-yellow-600/40 rounded">
                        🔓 COMPRAR ACCESO VOLATIL (1 WLD)
                      </a>
                    </div>
                  )}

                  {/* Neo Premium Active Badge */}
                  {bot.id === '1' && isPremium && (
                    <div className="bg-gradient-to-r from-yellow-500/20 to-green-500/20 border border-yellow-500/60 rounded p-3 mx-4 space-y-2">
                      <p className="text-yellow-300 text-xs font-bold">✨ NEO VOLATIL ACTIVO</p>
                      <div className="grid grid-cols-2 gap-2 text-xs mt-2">
                        <div className="bg-black/30 p-1.5 rounded">
                          <p className="text-yellow-400 text-[9px]">ESTRATEGIA</p>
                          <p className="text-yellow-300 font-bold text-xs">Multi-Leg Options</p>
                        </div>
                        <div className="bg-black/30 p-1.5 rounded">
                          <p className="text-yellow-400 text-[9px]">REBALANCE</p>
                          <p className="text-yellow-300 font-bold text-xs">Cada 15 minutos</p>
                        </div>
                      </div>
                      <p className="text-yellow-400 text-xs mt-2 italic">🎉 Suscripción permanente • Acceso vitalicio</p>
                    </div>
                  )}

                  {/* Expanded Info */}
                  {isSelected && (
                    <div className="grid grid-cols-2 gap-2 text-xs border-t border-green-700/30 pt-2 mt-2 mx-4 pb-2">
                      <div className="space-y-1">
                        <p className="text-green-700">💰 CAPITAL</p>
                        <p className="text-green-400 font-bold">{bot.allocatedAmount} ETH</p>
                        <p className="text-xs text-green-600">≈ ${(parseFloat(bot.allocatedAmount) * 2500).toFixed(0)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-green-700">📌 VALOR</p>
                        <p className="text-green-400 font-bold">${parseFloat(bot.currentValue).toFixed(0)}</p>
                        <p className="text-xs text-green-600">ROI: +{((profitLoss / parseFloat(bot.allocatedAmount)) * 100).toFixed(1)}%</p>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 border-t border-green-700/30 pt-2 mx-4">
                    <Button
                      size="sm"
                      onClick={() => handleExecuteStrategy(bot.id)}
                      disabled={executing === bot.id}
                      className={`flex-1 ${style.button} text-black hover:opacity-80 border-0 text-xs py-1 h-auto font-bold`}
                      data-testid={`button-execute-${bot.id}`}
                    >
                      {executing === bot.id ? '⏳ EJECUTANDO...' : '▶ EJECUTAR'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className={`flex-1 ${style.border} text-green-500 hover:bg-green-500/10 text-xs py-1 h-auto font-bold`}
                      data-testid={`button-stats-${bot.id}`}
                    >
                      📊 STATS
                    </Button>
                  </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TradingBots;
