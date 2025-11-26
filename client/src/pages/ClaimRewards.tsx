import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const ClaimRewards: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [claimedAll, setClaimedAll] = useState(false);

  const pendingRewards = [
    { id: '1', bot: 'Optimizer V1', amount: '2.45', percentage: 85, emoji: '⚡', color: 'cyan' },
    { id: '2', bot: 'Fee Harvester', amount: '1.82', percentage: 72, emoji: '💰', color: 'emerald' },
    { id: '3', bot: 'Volatility Watcher', amount: '0.95', percentage: 58, emoji: '🌊', color: 'blue' },
    { id: '4', bot: 'Compound Bot', amount: '3.20', percentage: 95, emoji: '🚀', color: 'purple' },
  ];

  const totalRewards = pendingRewards.reduce((sum, r) => sum + parseFloat(r.amount), 0);

  const handleClaimAll = async () => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 2000));
      alert(`✓ Recompensas reclamadas: ${totalRewards.toFixed(2)} ETH`);
      setClaimedAll(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaimSingle = async (botId: string) => {
    try {
      await new Promise(r => setTimeout(r, 1000));
      alert('✓ Recompensa reclamada');
    } catch (e) {
      console.error(e);
    }
  };

  const colorMap: Record<string, { text: string; bg: string; border: string; button: string }> = {
    cyan: { text: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', button: 'bg-cyan-600/80' },
    emerald: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', button: 'bg-emerald-600/80' },
    blue: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', button: 'bg-blue-600/80' },
    purple: { text: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', button: 'bg-purple-600/80' },
  };

  return (
    <div className="space-y-6 relative">
      {/* Back Button - Top Left */}
      <Link href="/bots">
        <button
          className="fixed top-16 left-48 z-50 w-8 h-8 bg-red-600 hover:bg-red-700 text-white font-bold rounded flex items-center justify-center text-lg shadow-lg hover:shadow-red-600/50 transition-all"
          data-testid="button-close-modal"
          title="Volver"
        >
          ✕
        </button>
      </Link>

      {/* Header */}
      <div className="border-b border-yellow-500/40 pb-4">
        <h1 className="text-xs font-bold tracking-widest text-yellow-500">{'>'}  RECLAMA RECOMPENSAS | COBRA TUS GANANCIAS</h1>
        <p className="text-xs text-yellow-700 mt-2">{'>'}  Extrae comisiones acumuladas de tus bots IA</p>
      </div>

      {/* Total Rewards */}
      <Card className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/40 rounded-sm p-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-yellow-700 font-bold">💸 RECOMPENSAS PENDIENTES</p>
              <p className="text-lg font-bold text-yellow-400 mt-1">{totalRewards.toFixed(4)} ETH</p>
              <p className="text-xs text-yellow-600">≈ ${(totalRewards * 2500).toFixed(0)}</p>
            </div>
            <div className="text-4xl">🎁</div>
          </div>

          <Button
            onClick={handleClaimAll}
            disabled={isLoading || claimedAll}
            className="w-full bg-yellow-600/80 text-black hover:opacity-80 border-0 text-xs font-bold h-9 rounded"
            data-testid="button-claim-all"
          >
            {claimedAll ? '✓ RECLAMADAS' : isLoading ? '⏳ PROCESANDO...' : '🏆 RECLAMAR TODAS'}
          </Button>
        </div>
      </Card>

      {/* Individual Bot Rewards */}
      <div>
        <h2 className="text-xs font-bold text-yellow-500 mb-3">{'>'}  POR BOT IA</h2>
        <div className="space-y-2">
          {pendingRewards.map((reward) => {
            const colors = colorMap[reward.color as keyof typeof colorMap];
            return (
              <Card
                key={reward.id}
                className={`bg-black ${colors.border} border rounded-sm p-3`}
                data-testid={`card-reward-${reward.id}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{reward.emoji}</span>
                      <div>
                        <p className="text-xs font-bold text-green-400">{reward.bot}</p>
                        <p className={`text-xs font-bold ${colors.text}`}>{reward.amount} ETH</p>
                      </div>
                    </div>
                    <Badge className={`${colors.bg} ${colors.text} border-0 text-xs`}>
                      {reward.percentage}%
                    </Badge>
                  </div>

                  {/* Progress bar */}
                  <div className="h-1 bg-green-900/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-yellow-500 to-orange-400"
                      style={{ width: `${reward.percentage}%` }}
                    />
                  </div>

                  <Button
                    onClick={() => handleClaimSingle(reward.id)}
                    className={`w-full ${colors.button} text-black hover:opacity-80 border-0 text-xs py-1 h-7 font-bold rounded`}
                    data-testid={`button-claim-${reward.id}`}
                  >
                    📥 RECLAMAR
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* History */}
      <div>
        <h2 className="text-xs font-bold text-yellow-500 mb-3">{'>'}  HISTORIAL</h2>
        <Card className="bg-black border border-yellow-500/20 rounded-sm p-3">
          <div className="space-y-2 text-xs text-yellow-600">
            <p>🔹 28 Nov 2025 - 1.50 ETH reclamadas</p>
            <p>🔹 25 Nov 2025 - 2.30 ETH reclamadas</p>
            <p>🔹 20 Nov 2025 - 1.80 ETH reclamadas</p>
            <p className="text-yellow-500 font-bold mt-2">Total histórico: 15.85 ETH 💰</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ClaimRewards;
