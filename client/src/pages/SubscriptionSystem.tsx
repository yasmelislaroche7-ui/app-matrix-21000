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
              <p className={isPremium ? 'text-yellow-500' : 'text-yellow-600'}>⚡ BOT 1: NEO</p>
              <p className={isPremium ? 'text-yellow-400' : 'text-yellow-600'}>Volatile Mode (Unlock)</p>
              <div className="mt-1 space-y-1 text-xs">
                <p className={isPremium ? 'text-yellow-400' : 'text-yellow-600'}>• High volatility trading</p>
                <p className={isPremium ? 'text-yellow-400' : 'text-yellow-600'}>• Aggressive 150-280% APY</p>
                <p className={isPremium ? 'text-yellow-400' : 'text-yellow-600'}>• Higher risk, higher rewards</p>
                <p className={isPremium ? 'text-yellow-400' : 'text-yellow-600'}>• Advanced traders only</p>
              </div>
            </div>

            <div className="border-t border-yellow-500/20 pt-3">
              <p className={`font-bold text-xs ${isPremium ? 'text-yellow-500' : 'text-yellow-600'}`}>📈 EXPECTED APY</p>
              <p className={`font-bold text-lg ${isPremium ? 'text-yellow-400' : 'text-yellow-600'}`}>150-280%</p>
              <p className={`text-xs mt-1 ${isPremium ? 'text-yellow-400' : 'text-yellow-600'}`}>Aggressive strategy</p>
            </div>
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
            <p className="text-purple-400 font-bold">💰 3-5x MORE REWARDS</p>
            <p className="text-purple-600">Volatile mode generates 150-280% APY vs 45-65% Safe mode</p>
          </div>

          <div className="bg-purple-500/10 p-2 rounded text-xs space-y-1">
            <p className="text-purple-400 font-bold">♾️ PERMANENT ACCESS</p>
            <p className="text-purple-600">One-time 1 WLD payment = lifetime access to volatile mode</p>
          </div>

          <div className="bg-purple-500/10 p-2 rounded text-xs space-y-1">
            <p className="text-purple-400 font-bold">📊 HIGHER PROFITS</p>
            <p className="text-purple-600">More rewards for Centinela fund = better distributions</p>
          </div>

          <div className="bg-purple-500/10 p-2 rounded text-xs space-y-1">
            <p className="text-purple-400 font-bold">🎯 EXPERT STRATEGIES</p>
            <p className="text-purple-600">Advanced AI algorithms for market volatility</p>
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
