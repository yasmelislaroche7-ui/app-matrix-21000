import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const SubscriptionSystem: React.FC = () => {
  const [isPremium, setIsPremium] = useState(false);
  const [walletAddress] = useState('0x1234...5678');
  const [activeUpgrades, setActiveUpgrades] = useState<string[]>([]);

  const handleUpgradeBot = async () => {
    try {
      // Simular pago de 1 WLD
      setIsPremium(true);
      setActiveUpgrades(['neo-volatile']);
      // En producción: integrar con Worldcoin para procesar pago
      console.log('Upgrade to Volatile Mode activated');
    } catch (error) {
      console.error('Error upgrading:', error);
    }
  };

  return (
    <div className="relative space-y-6">
      {/* Header */}
      <div className="mb-8 border-b border-purple-500/40 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎯</span>
            <div>
              <h1 className="text-xs font-bold tracking-widest text-purple-500">{'>'}  PREMIUM SUBSCRIPTION SYSTEM</h1>
              <p className="text-xs text-purple-700 mt-1">{'>'}  UNLOCK ENHANCED BOT MODES | 1 WLD PERMANENT</p>
            </div>
          </div>
          <div className="text-right">
            <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/40 border">
              {isPremium ? '✨ PREMIUM' : '🔓 FREE'}
            </Badge>
          </div>
        </div>
      </div>

      {/* ACTION BUTTON - PROMINENT CTA */}
      {!isPremium && (
        <div className="mb-6 bg-gradient-to-r from-yellow-500/30 to-orange-500/30 border-2 border-yellow-500/70 rounded-sm p-4 backdrop-blur-md shadow-2xl shadow-yellow-500/40 animate-pulse">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-yellow-400 font-bold mb-1">⚡ UNLOCK EXTREME PROFITS NOW!</p>
              <p className="text-xs text-yellow-300">Neo Volatil: 300-500% APY | $1,000 = $4,000-$6,000 in 1 year</p>
            </div>
            <Button
              onClick={handleUpgradeBot}
              className="bg-yellow-500/90 text-black hover:bg-yellow-400 border-0 text-xs font-bold h-11 px-6 rounded backdrop-blur-md shadow-lg whitespace-nowrap"
              data-testid="button-subscribe-prominent"
            >
              💎 PAGAR 1 WLD
            </Button>
          </div>
        </div>
      )}

      {isPremium && (
        <div className="mb-6 bg-gradient-to-r from-green-500/30 to-emerald-500/30 border-2 border-green-500/70 rounded-sm p-4 backdrop-blur-md shadow-2xl shadow-green-500/40">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-green-400 font-bold mb-1">✨ PREMIUM ACTIVO!</p>
              <p className="text-xs text-green-300">Neo Volatil con 300-500% APY habilitado • Acceso vitalicio permanente</p>
            </div>
            <Badge className="bg-green-500/20 text-green-400 border-green-500/40 border text-xs">
              ✓ SUSCRITO
            </Badge>
          </div>
        </div>
      )}

      {/* User Info */}
      <Card className="bg-black/50 border border-purple-500/40 p-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-purple-700 text-xs">💼 WALLET</p>
            <p className="text-purple-400 font-mono text-sm font-bold">{walletAddress}</p>
          </div>
          <div>
            <p className="text-purple-700 text-xs">📊 STATUS</p>
            <p className={`text-sm font-bold ${isPremium ? 'text-green-400' : 'text-yellow-400'}`}>
              {isPremium ? '🟢 ACTIVE' : '🔒 LOCKED'}
            </p>
          </div>
        </div>
      </Card>

      {/* Free vs Premium Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Free Plan */}
        <Card className="bg-black/50 border border-green-500/40 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-green-500 font-bold text-xs">🟢 SAFE RISK MODE</h3>
            <Badge className="bg-green-500/20 text-green-400 border-green-500/40 border">INCLUDED</Badge>
          </div>
          
          <div className="space-y-2 text-xs">
            <div className="bg-green-500/10 p-2 rounded">
              <p className="text-green-700">⚡ BOT 1: NEO</p>
              <p className="text-green-600">Safe Risk Mode (Default)</p>
              <div className="mt-1 space-y-1 text-xs text-green-600">
                <p>• Low volatility trading</p>
                <p>• Stable 45-65% APY</p>
                <p>• Reduced risk exposure</p>
                <p>• Best for beginners</p>
              </div>
            </div>

            <div className="border-t border-green-500/20 pt-3">
              <p className="text-green-700 font-bold text-xs">📈 EXPECTED APY</p>
              <p className="text-green-400 font-bold text-lg">45-65%</p>
              <p className="text-green-600 text-xs mt-1">Conservative strategy</p>
            </div>
          </div>

          <div className="bg-green-500/10 border border-green-500/30 rounded p-2">
            <p className="text-green-600 text-xs font-mono">✓ CURRENT PLAN</p>
          </div>
        </Card>

        {/* Premium Plan */}
        <Card className={`bg-black/50 border p-4 space-y-4 transition-all ${
          isPremium 
            ? 'border-yellow-500/60 shadow-lg shadow-yellow-500/20' 
            : 'border-yellow-500/30 opacity-70'
        }`}>
          <div className="flex items-center justify-between">
            <h3 className="text-yellow-500 font-bold text-xs">💎 VOLATILE MODE</h3>
            <Badge className={`border ${
              isPremium 
                ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40' 
                : 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20'
            }`}>
              {isPremium ? 'UNLOCKED' : 'LOCKED'}
            </Badge>
          </div>
          
          <div className="space-y-2 text-xs">
            <div className={`p-2 rounded ${isPremium ? 'bg-yellow-500/10' : 'bg-yellow-500/5'}`}>
              <p className={isPremium ? 'text-yellow-500' : 'text-yellow-600'}>⚡ BOT 1: NEO VOLATILE</p>
              <p className={isPremium ? 'text-yellow-400' : 'text-yellow-600'}>Premium Unlock Strategy</p>
              <div className="mt-2 space-y-1 text-xs">
                <p className={isPremium ? 'text-yellow-300 font-mono text-[10px]' : 'text-yellow-600'}>{'>'}  STRATEGY: Multi-Leg Options + Dynamic Rebalancing</p>
                <p className={isPremium ? 'text-yellow-400' : 'text-yellow-600'}>• Aggressive position rebalancing every 15 minutes</p>
                <p className={isPremium ? 'text-yellow-400' : 'text-yellow-600'}>• Advanced delta hedging with options overlay</p>
                <p className={isPremium ? 'text-yellow-400' : 'text-yellow-600'}>• Volatility arbitrage exploitation</p>
                <p className={isPremium ? 'text-yellow-400' : 'text-yellow-600'}>• AI-driven market sentiment analysis</p>
              </div>
            </div>

            <div className={`border-t border-yellow-500/20 pt-3 space-y-2 ${isPremium ? 'bg-yellow-500/10' : 'bg-yellow-500/5'} p-2 rounded`}>
              <p className={`font-bold text-xs ${isPremium ? 'text-yellow-500' : 'text-yellow-600'}`}>📈 EXTREME APY POTENTIAL</p>
              <p className={`font-bold text-xl ${isPremium ? 'text-yellow-300 animate-pulse' : 'text-yellow-600'}`}>300-500%</p>
              <p className={`text-xs mt-1 ${isPremium ? 'text-yellow-400' : 'text-yellow-600'}`}>Professional volatility strategy • High risk/high reward</p>
            </div>

            {isPremium && (
              <div className="bg-green-500/15 border border-green-500/40 rounded p-2 space-y-1">
                <p className="text-green-400 font-bold text-xs">💹 EXAMPLE: $1,000 Investment</p>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-green-600">Year 1</p>
                    <p className="text-green-400 font-bold">$4,000-$6,000</p>
                  </div>
                  <div>
                    <p className="text-green-600">Year 2</p>
                    <p className="text-green-400 font-bold">$16,000-$36,000</p>
                  </div>
                  <div>
                    <p className="text-green-600">Month</p>
                    <p className="text-green-400 font-bold">$250-$416</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {!isPremium && (
            <Button
              onClick={handleUpgradeBot}
              className="w-full bg-yellow-600/80 text-black hover:bg-yellow-500 border-0 text-xs py-2 h-auto font-bold"
              data-testid="button-upgrade-premium"
            >
              🔓 UNLOCK: PAY 1 WLD
            </Button>
          )}

          {isPremium && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded p-2">
              <p className="text-yellow-400 text-xs font-mono">✓ ACTIVE - PERMANENT LICENSE</p>
            </div>
          )}
        </Card>
      </div>

      {/* Benefits Overview */}
      <Card className="bg-black/50 border border-purple-500/40 p-4">
        <h3 className="text-purple-500 font-bold text-xs mb-3">{'>'}  WHY UPGRADE?</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-purple-500/10 p-2 rounded text-xs space-y-1">
            <p className="text-purple-400 font-bold">💰 5-10x PROFIT INCREASE</p>
            <p className="text-purple-600">300-500% APY vs 45-65% = 6x your money in just 1 year!</p>
          </div>

          <div className="bg-purple-500/10 p-2 rounded text-xs space-y-1">
            <p className="text-purple-400 font-bold">♾️ PERMANENT ACCESS</p>
            <p className="text-purple-600">Pay once 1 WLD = lifetime access to ultra-aggressive mode</p>
          </div>

          <div className="bg-purple-500/10 p-2 rounded text-xs space-y-1">
            <p className="text-purple-400 font-bold">📊 CENTINELA BOOST</p>
            <p className="text-purple-600">Higher profits = More rewards distributed to entire community</p>
          </div>

          <div className="bg-purple-500/10 p-2 rounded text-xs space-y-1">
            <p className="text-purple-400 font-bold">🔥 AI POWERED</p>
            <p className="text-purple-600">24/7 AI rebalancing • Real-time market analysis • Options trading</p>
          </div>
        </div>
      </Card>

      {/* Payment Info */}
      <Card className="bg-purple-500/10 border border-purple-500/50 p-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🌐</span>
          <div className="space-y-2 text-xs">
            <p className="text-purple-400 font-bold">{'>'}  WORLDCOIN PAYMENT</p>
            <p className="text-purple-600">
              Pay 1 WLD using Worldcoin to unlock volatile mode permanently. No subscription - just one-time payment!
            </p>
            <div className="mt-3 space-y-1 text-purple-600">
              <p>✓ Secure payment via Worldcoin</p>
              <p>✓ Instant access upon confirmation</p>
              <p>✓ Permanent - no recurring charges</p>
              <p>✓ All profits go to your rewards</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Active Upgrades */}
      {activeUpgrades.length > 0 && (
        <Card className="bg-green-500/10 border border-green-500/40 p-4">
          <p className="text-green-500 font-bold text-xs mb-2">{'>'}  ACTIVE UPGRADES</p>
          <div className="space-y-1">
            {activeUpgrades.map((upgrade) => (
              <div key={upgrade} className="flex items-center gap-2 text-xs">
                <span className="text-green-400">✓</span>
                <span className="text-green-400 font-mono">{upgrade.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default SubscriptionSystem;
