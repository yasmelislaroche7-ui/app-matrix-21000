import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const ClaimRewards: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [claimedAll, setClaimedAll] = useState(false);

  const pendingRewards = [
    { id: '1', bot: 'Neo', amount: '2.45', percentage: 85, emoji: '⚡', color: 'cyan' },
    { id: '2', bot: 'Trinity', amount: '1.82', percentage: 72, emoji: '💰', color: 'emerald' },
    { id: '3', bot: 'Morpheo', amount: '0.95', percentage: 58, emoji: '🌊', color: 'blue' },
    { id: '4', bot: 'Centinela (Distribución)', amount: '1.75', percentage: 95, emoji: '🛡️', color: 'purple' },
  ];

  const totalRewards = pendingRewards.reduce((sum, r) => sum + parseFloat(r.amount), 0);
  const claimCommission = totalRewards * 0.02; // 2% comisión
  const netRewards = totalRewards - claimCommission;

  const commissionDistribution = {
    owner: claimCommission * 0.5,
    rewardAdmin: claimCommission * 0.45,
    centinela: claimCommission * 0.05,
  };

  const handleClaimAll = async () => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 2000));
      alert(`✓ Recompensas Reclamadas:\n\n💰 Total Bruto: ${totalRewards.toFixed(4)} ETH\n🔴 Comisión (2%): ${claimCommission.toFixed(4)} ETH\n✅ Neto Recibido: ${netRewards.toFixed(4)} ETH\n\n📊 Distribución Comisión:\n👤 Dueño (50%): ${commissionDistribution.owner.toFixed(4)} ETH\n🏆 Admin Recompensa (45%): ${commissionDistribution.rewardAdmin.toFixed(4)} ETH\n🛡️ Centinela (5%): ${commissionDistribution.centinela.toFixed(4)} ETH`);
      setClaimedAll(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaimSingle = async (botId: string) => {
    try {
      await new Promise(r => setTimeout(r, 1000));
      const reward = pendingRewards.find(r => r.id === botId);
      if (reward) {
        const amount = parseFloat(reward.amount);
        const commission = amount * 0.02;
        const net = amount - commission;
        alert(`✓ Recompensa Reclamada:\n\n💰 Bruto: ${amount.toFixed(4)} ETH\n🔴 Comisión (2%): ${commission.toFixed(4)} ETH\n✅ Neto: ${net.toFixed(4)} ETH`);
      }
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
    <div className="space-y-6 relative z-10">
      {/* Exit Button */}
      <Link href="/bots">
        <Button className="bg-red-600 hover:bg-red-700 text-white border-0 text-xs font-bold h-8 rounded px-3" data-testid="button-exit">
          ✕ SALIR
        </Button>
      </Link>

      {/* Header */}
      <div className="border-b border-yellow-500/40 pb-4">
        <h1 className="text-xs font-bold tracking-widest text-yellow-500">{'>'}  RECLAMA RECOMPENSAS | COBRA TUS GANANCIAS</h1>
        <p className="text-xs text-yellow-700 mt-2">{'>'}  Comisión: 2% (50% Dueño | 45% Admin | 5% Centinela)</p>
      </div>

      {/* Centinela Distribution Explanation */}
      <Card className="bg-purple-500/10 border-purple-500/50 border rounded-sm p-4 backdrop-blur-md">
        <h2 className="text-xs font-bold text-purple-400 mb-2">{'>'}  🛡️ BOT CENTINELA - GENERADOR DE RECOMPENSAS COMUNITARIAS</h2>
        <p className="text-xs text-purple-600 mb-3">El Bot Centinela es especial: NO tiene capital de usuarios, pero genera ganancias mediante comisiones del sistema que se distribuyen a TODOS los usuarios como recompensas adicionales.</p>
        <div className="space-y-2 text-xs text-purple-600">
          <p>💰 <span className="text-purple-400 font-bold">Generador de Ingresos:</span></p>
          <p className="ml-4">• 5% de comisiones de DEPÓSITOS</p>
          <p className="ml-4">• 5% de comisiones de RETIROS</p>
          <p className="ml-4">• 5% de comisiones de RECLAMACIÓN</p>
          <p className="mt-2">✅ <span className="text-purple-400 font-bold">Beneficio:</span> Dinero extra repartido equitativamente entre todos los usuarios</p>
        </div>
      </Card>

      {/* Total Rewards */}
      <Card className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/50 rounded-sm p-4 backdrop-blur-md">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-yellow-700 font-bold">💸 RECOMPENSAS DISPONIBLES (BRUTO)</p>
              <p className="text-lg font-bold text-yellow-400 mt-1">{totalRewards.toFixed(4)} ETH</p>
              <p className="text-xs text-yellow-600">≈ ${(totalRewards * 2500).toFixed(0)}</p>
            </div>
            <div className="text-4xl">🎁</div>
          </div>

          {/* Commission Breakdown */}
          <div className="border-t border-yellow-500/30 pt-3 space-y-2 text-xs text-yellow-600">
            <div className="flex justify-between">
              <span>🔴 Comisión (2%):</span>
              <span className="text-yellow-400 font-bold">{claimCommission.toFixed(4)} ETH</span>
            </div>
            <div className="space-y-1 ml-4 text-xs text-yellow-600">
              <div className="flex justify-between">
                <span>👤 → Dueño (50%):</span>
                <span>{commissionDistribution.owner.toFixed(4)} ETH</span>
              </div>
              <div className="flex justify-between">
                <span>🏆 → Admin Recompensa (45%):</span>
                <span>{commissionDistribution.rewardAdmin.toFixed(4)} ETH</span>
              </div>
              <div className="flex justify-between">
                <span>🛡️ → Centinela (5%):</span>
                <span>{commissionDistribution.centinela.toFixed(4)} ETH</span>
              </div>
            </div>
            <div className="border-t border-yellow-500/30 pt-2 flex justify-between font-bold">
              <span className="text-yellow-500">✅ NETO RECIBIDO:</span>
              <span className="text-yellow-400">{netRewards.toFixed(4)} ETH</span>
            </div>
          </div>

          <Button
            onClick={handleClaimAll}
            disabled={isLoading || claimedAll}
            className="w-full bg-yellow-600/80 text-black hover:bg-yellow-600 disabled:opacity-50 border-0 text-xs font-bold h-9 rounded backdrop-blur-md shadow-lg shadow-yellow-500/30"
            data-testid="button-claim-all"
          >
            {claimedAll ? '✓ RECLAMADAS' : isLoading ? '⏳ PROCESANDO...' : '🏆 RECLAMAR TODAS'}
          </Button>
        </div>
      </Card>

      {/* Individual Bot Rewards */}
      <div>
        <h2 className="text-xs font-bold text-yellow-500 mb-3">{'>'}  RECOMPENSAS POR BOT / FUENTE</h2>
        <div className="space-y-2">
          {pendingRewards.map((reward) => {
            const colors = colorMap[reward.color as keyof typeof colorMap];
            const amount = parseFloat(reward.amount);
            const commission = amount * 0.02;
            const net = amount - commission;
            const rewardType = reward.id === '4' ? '(De Comisiones del Sistema)' : '(De Spreads y Fees)';
            
            return (
              <Card
                key={reward.id}
                className={`bg-black/20 ${colors.border} border rounded-sm p-3 backdrop-blur-md`}
                data-testid={`card-reward-${reward.id}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{reward.emoji}</span>
                      <div>
                        <p className="text-xs font-bold text-green-400">{reward.bot}</p>
                        <p className="text-xs text-green-600">{rewardType}</p>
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

                  {/* Reward Breakdown */}
                  <div className="bg-black/30 rounded p-2 space-y-1 text-xs text-yellow-600">
                    <div className="flex justify-between">
                      <span>Bruto:</span>
                      <span className="text-yellow-400 font-bold">{amount.toFixed(4)} ETH</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Comisión (2%):</span>
                      <span className="text-red-400">{commission.toFixed(4)} ETH</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>Neto:</span>
                      <span className="text-yellow-400">{net.toFixed(4)} ETH</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => handleClaimSingle(reward.id)}
                    className={`w-full ${colors.button} text-black hover:opacity-90 border-0 text-xs py-1 h-7 font-bold rounded backdrop-blur-md`}
                    data-testid={`button-claim-${reward.id}`}
                  >
                    📥 RECLAMAR {net.toFixed(3)} ETH
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Transparency Section */}
      <Card className="bg-blue-500/10 border-blue-500/50 border rounded-sm p-4 backdrop-blur-md">
        <h2 className="text-xs font-bold text-blue-400 mb-3">{'>'}  TRANSPARENCIA DE COMISIONES</h2>
        <div className="space-y-2 text-xs text-blue-600">
          <p>📊 <span className="text-blue-400 font-bold">Sistema de Confianza:</span></p>
          <p className="ml-4">• Todas las comisiones son visibles en cada transacción</p>
          <p className="ml-4">• Cálculos automáticos y verificables</p>
          <p className="ml-4">• El Bot Centinela trabaja para ti 24/7</p>
          <p className="ml-4">• Las comisiones generan recompensas extras para todos</p>
          <p className="mt-2">🔒 <span className="text-blue-400 font-bold">Seguridad:</span> Tu capital siempre bajo control, comisiones claramente desglosadas</p>
        </div>
      </Card>

      {/* History */}
      <div>
        <h2 className="text-xs font-bold text-yellow-500 mb-3">{'>'}  HISTORIAL DE RECLAMACIONES</h2>
        <Card className="bg-black/20 border border-yellow-500/50 rounded-sm p-3 backdrop-blur-md">
          <div className="space-y-2 text-xs text-yellow-600">
            <p>🔹 28 Nov 2025 - 1.50 ETH reclamadas (1.47 neto después 2% comisión)</p>
            <p>🔹 25 Nov 2025 - 2.30 ETH reclamadas (2.25 neto después 2% comisión)</p>
            <p>🔹 20 Nov 2025 - 1.80 ETH reclamadas (1.76 neto después 2% comisión)</p>
            <p className="text-yellow-500 font-bold mt-2">Total histórico: 15.85 ETH bruto | 15.53 ETH neto 💰</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ClaimRewards;
