import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BOT_SIGNERS, OWNER_ADDRESS, simulateSignerTransaction, createSignerTransactionLog } from '@/lib/botSigners';

const ClaimRewards: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [claimedBots123, setClaimedBots123] = useState(false);
  const [claimedBot4, setClaimedBot4] = useState(false);

  const pendingRewards = [
    { id: '1', bot: 'Neo', amount: '245.50', percentage: 85, emoji: '⚡', color: 'cyan' },
    { id: '2', bot: 'Trinity', amount: '182.30', percentage: 72, emoji: '💰', color: 'emerald' },
    { id: '3', bot: 'Morpheo', amount: '95.80', percentage: 58, emoji: '🌊', color: 'blue' },
    { id: '4', bot: 'Centinela (Distribución)', amount: '175.20', percentage: 95, emoji: '🛡️', color: 'purple' },
  ];

  const bots123Rewards = pendingRewards.filter(r => r.id !== '4');
  const bot4Rewards = pendingRewards.find(r => r.id === '4');

  const totalBots123 = bots123Rewards.reduce((sum, r) => sum + parseFloat(r.amount), 0);
  const commissionBots123 = totalBots123 * 0.02;
  const netBots123 = totalBots123 - commissionBots123;

  const totalBot4 = bot4Rewards ? parseFloat(bot4Rewards.amount) : 0;
  const commissionBot4 = totalBot4 * 0.02;
  const netBot4 = totalBot4 - commissionBot4;

  const totalRewards = totalBots123 + totalBot4;
  const claimCommission = commissionBots123 + commissionBot4;
  const netRewards = netBots123 + netBot4;

  const commissionDistribution = {
    owner: claimCommission * 0.5,
    rewardAdmin: claimCommission * 0.45,
    centinela: claimCommission * 0.05,
  };

  const handleClaimBots123 = async () => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 1500));
      const bot4Acumulated = commissionBots123 * 0.05;
      const allCommissionToOwner = commissionBots123; // TODAS al OWNER
      
      // Simular firma automática de Morpheo Signer
      const morpheoTx = simulateSignerTransaction('MORPHEO', 'reward', allCommissionToOwner, OWNER_ADDRESS);

      alert(`✓ Recompensas Bots 1,2,3 Reclamadas (Signer Automático):\n\n⚡ Neo: 245.50 WLD\n💰 Trinity: 182.30 WLD\n🌊 Morpheo: 95.80 WLD\n\n💰 Total Bruto: ${totalBots123.toFixed(2)} WLD\n🔴 Comisión (2%): ${commissionBots123.toFixed(2)} WLD\n\n📊 GENERADOR DE RECOMPENSAS GRATIS:\n🛡️ Bot 4 Centinela (5% de comisión): ${bot4Acumulated.toFixed(2)} WLD\n\n📊 TODAS LAS COMISIONES → OWNER:\n💼 Dirección Owner: ${OWNER_ADDRESS}\n💼 Total Consolidado: ${allCommissionToOwner.toFixed(2)} WLD\n\n🔐 SIGNER AUTOMÁTICO 24/7:\n🌊 Signer: Morpheo (${morpheoTx.signerAddress})\n🔏 Hash: ${morpheoTx.hash}\n✅ Status: ${morpheoTx.status}\n\n✅ Neto Recibido: ${netBots123.toFixed(2)} WLD`);
      setClaimedBots123(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaimBot4 = async () => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 1500));
      const allBot4CommissionToOwner = commissionBot4; // TODAS al OWNER
      
      // Simular firma automática de Centinela Signer para Bot 4
      const centinelaTx = simulateSignerTransaction('CENTINELA', 'reward', allBot4CommissionToOwner, OWNER_ADDRESS);

      alert(`✓ Recompensas Centinela Reclamadas (Signer Automático):\n\n🛡️ Centinela: ${totalBot4.toFixed(2)} WLD\n🔴 Comisión (2%): ${commissionBot4.toFixed(2)} WLD\n\n📊 TODAS LAS COMISIONES → OWNER:\n💼 Dirección Owner: ${OWNER_ADDRESS}\n💼 Total Consolidado: ${allBot4CommissionToOwner.toFixed(2)} WLD\n\n🔐 SIGNER AUTOMÁTICO 24/7:\n🛡️ Signer: Centinela (${centinelaTx.signerAddress})\n🔏 Hash: ${centinelaTx.hash}\n✅ Status: ${centinelaTx.status}\n\n✅ Neto Recibido: ${netBot4.toFixed(2)} WLD`);
      setClaimedBot4(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaimAll = async () => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 2000));
      alert(`✓ TODAS LAS RECOMPENSAS RECLAMADAS:\n\n⚡ NEO: 245.50 WLD\n💰 TRINITY: 182.30 WLD\n🌊 MORPHEO: 95.80 WLD\n🛡️ CENTINELA: ${totalBot4.toFixed(2)} WLD\n\n💸 TOTAL BRUTO: ${totalRewards.toFixed(2)} WLD\n🔴 COMISIÓN (2%): ${claimCommission.toFixed(2)} WLD\n✅ TOTAL NETO: ${netRewards.toFixed(2)} WLD\n\n🎉 ¡Recompensas distribuidas exitosamente en tu wallet!`);
      setClaimedBots123(true);
      setClaimedBot4(true);
    } finally {
      setIsLoading(false);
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
        <h1 className="text-xs font-bold tracking-widest text-yellow-500">{'>'}  RECLAMA RECOMPENSAS | COBRA TUS GANANCIAS EN WLD</h1>
        <p className="text-xs text-yellow-700 mt-2">{'>'}  Comisión Sistema: 2% de Recompensas (50% Owner | 45% Admin | 5% Centinela)</p>
      </div>

      {/* CLAIM ALL BUTTON */}
      <Button
        onClick={handleClaimAll}
        disabled={isLoading || (claimedBots123 && claimedBot4)}
        className="w-full bg-gradient-to-r from-green-600/90 to-emerald-600/90 hover:from-green-500 hover:to-emerald-500 disabled:opacity-50 text-white border-0 text-xs font-bold h-12 rounded backdrop-blur-md shadow-lg shadow-green-500/30"
        data-testid="button-claim-all"
      >
        {claimedBots123 && claimedBot4 ? '✓ TODAS RECLAMADAS' : isLoading ? '⏳ PROCESANDO TODAS...' : '💥 RECOLECTAR TODAS LAS RECOMPENSAS'}
      </Button>

      {/* ACTION BUTTONS - CLAIM REWARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Bots 1,2,3 Claim */}
        <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-2 border-cyan-500/60 rounded-sm p-4 backdrop-blur-md shadow-lg shadow-cyan-500/30">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-cyan-500 font-bold">⚡ NEO • TRINITY • MORPHEO</p>
                <p className="text-lg font-bold text-cyan-300 mt-1">{totalBots123.toFixed(2)} WLD</p>
                <p className="text-xs text-cyan-600">Neto: {netBots123.toFixed(2)} WLD</p>
              </div>
              <div className="text-3xl">💰</div>
            </div>
            <Button
              onClick={handleClaimBots123}
              disabled={isLoading || claimedBots123}
              className="w-full bg-cyan-600/90 text-black hover:bg-cyan-500 disabled:opacity-50 border-0 text-xs font-bold h-10 rounded backdrop-blur-md shadow-lg"
              data-testid="button-claim-bots-123-top"
            >
              {claimedBots123 ? '✓ RECLAMADAS' : isLoading ? '⏳ PROCESANDO...' : '📥 RECLAMAR AHORA'}
            </Button>
          </div>
        </Card>

        {/* Centinela Claim */}
        <Card className="bg-gradient-to-br from-purple-500/20 to-purple-500/10 border-2 border-purple-500/60 rounded-sm p-4 backdrop-blur-md shadow-lg shadow-purple-500/30">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-purple-500 font-bold">🛡️ CENTINELA</p>
                <p className="text-lg font-bold text-purple-300 mt-1">{totalBot4.toFixed(2)} WLD</p>
                <p className="text-xs text-purple-600">Neto: {netBot4.toFixed(2)} WLD</p>
              </div>
              <div className="text-3xl">🎁</div>
            </div>
            <Button
              onClick={handleClaimBot4}
              disabled={isLoading || claimedBot4}
              className="w-full bg-purple-600/90 text-black hover:bg-purple-500 disabled:opacity-50 border-0 text-xs font-bold h-10 rounded backdrop-blur-md shadow-lg"
              data-testid="button-claim-bot-4-top"
            >
              {claimedBot4 ? '✓ RECLAMADA' : isLoading ? '⏳ PROCESANDO...' : '📥 RECLAMAR AHORA'}
            </Button>
          </div>
        </Card>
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
              <p className="text-lg font-bold text-yellow-400 mt-1">{totalRewards.toFixed(2)} WLD</p>
              <p className="text-xs text-yellow-600">Worldcoin Tokens</p>
            </div>
            <div className="text-4xl">🎁</div>
          </div>

          {/* Commission Breakdown */}
          <div className="border-t border-yellow-500/30 pt-3 space-y-2 text-xs text-yellow-600">
            <div className="flex justify-between">
              <span>🔴 Comisión (2%):</span>
              <span className="text-yellow-400 font-bold">{claimCommission.toFixed(2)} WLD</span>
            </div>
            <div className="space-y-1 ml-4 text-xs text-yellow-600">
              <div className="flex justify-between">
                <span>👤 → Dueño (50%):</span>
                <span>{commissionDistribution.owner.toFixed(2)} WLD</span>
              </div>
              <div className="flex justify-between">
                <span>🏆 → Admin Recompensa (45%):</span>
                <span>{commissionDistribution.rewardAdmin.toFixed(2)} WLD</span>
              </div>
              <div className="flex justify-between">
                <span>🛡️ → Centinela (5%):</span>
                <span>{commissionDistribution.centinela.toFixed(2)} WLD</span>
              </div>
            </div>
            <div className="border-t border-yellow-500/30 pt-2 flex justify-between font-bold">
              <span className="text-yellow-500">✅ NETO RECIBIDO:</span>
              <span className="text-yellow-400">{netRewards.toFixed(2)} WLD</span>
            </div>
          </div>

        </div>
      </Card>

      {/* Combined Bots 1,2,3 Rewards */}
      <Card className="bg-gradient-to-b from-cyan-500/10 to-blue-500/10 border border-cyan-500/40 rounded-sm p-4 backdrop-blur-md space-y-3">
        <h2 className="text-xs font-bold text-cyan-400">{'>'}  BOTS TRADING (NEO • TRINITY • MORPHEO)</h2>
        
        <div className="space-y-2">
          {bots123Rewards.map((reward) => {
            const colors = colorMap[reward.color as keyof typeof colorMap];
            const amount = parseFloat(reward.amount);
            return (
              <div key={reward.id} className="flex items-center justify-between bg-black/20 p-2 rounded text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{reward.emoji}</span>
                  <span className={colors.text}>{reward.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">{amount.toFixed(2)} WLD</span>
                </div>
              </div>sName="text-cyan-400 font-bold">{reward.bot}</span>
                </div>
                <span className="text-yellow-400 font-bold">{amount.toFixed(2)} WLD</span>
              </div>
            );
          })}
        </div>

        <div className="border-t border-cyan-500/30 pt-3 bg-black/30 rounded p-2 space-y-1 text-xs text-cyan-600">
          <div className="flex justify-between">
            <span>💰 Total Bruto:</span>
            <span className="text-cyan-400 font-bold">{totalBots123.toFixed(2)} WLD</span>
          </div>
          <div className="flex justify-between">
            <span>🔴 Comisión (2%):</span>
            <span className="text-red-400">{commissionBots123.toFixed(2)} WLD</span>
          </div>
          <div className="flex justify-between font-bold">
            <span className="text-cyan-500">✅ NETO:</span>
            <span className="text-cyan-400">{netBots123.toFixed(2)} WLD</span>
          </div>
        </div>

        <Button
          onClick={handleClaimBots123}
          disabled={isLoading || claimedBots123}
          className="w-full bg-cyan-600/80 text-black hover:bg-cyan-600 disabled:opacity-50 border-0 text-xs font-bold h-8 rounded backdrop-blur-md"
          data-testid="button-claim-bots-123-details"
        >
          {claimedBots123 ? '✓ RECLAMADAS' : isLoading ? '⏳ PROCESANDO...' : '📥 RECLAMAR'}
        </Button>
      </Card>

      {/* Bot 4 Centinela Rewards */}
      {bot4Rewards && (
        <Card className="bg-gradient-to-b from-purple-500/10 to-purple-500/5 border border-purple-500/40 rounded-sm p-4 backdrop-blur-md space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-purple-400">{'>'}  FONDO CENTINELA (Recompensas Comunitarias)</h2>
            <span className="text-lg">🛡️</span>
          </div>
          
          <div className="bg-black/30 rounded p-2 text-xs">
            <p className="text-purple-400 font-bold mb-1">Generador de Ingresos Comunitarios</p>
            <p className="text-purple-600 text-xs">Recompensas distribuidas desde comisiones del sistema</p>
          </div>

          <div className="bg-black/30 rounded p-2 space-y-1 text-xs text-purple-600">
            <div className="flex justify-between">
              <span>💰 Total Bruto:</span>
              <span className="text-purple-400 font-bold">{totalBot4.toFixed(2)} WLD</span>
            </div>
            <div className="flex justify-between">
              <span>🔴 Comisión (2%):</span>
              <span className="text-red-400">{commissionBot4.toFixed(2)} WLD</span>
            </div>
            <div className="flex justify-between font-bold">
              <span className="text-purple-400">✅ NETO:</span>
              <span className="text-purple-400">{netBot4.toFixed(2)} WLD</span>
            </div>
          </div>

          <Button
            onClick={handleClaimBot4}
            disabled={isLoading || claimedBot4}
            className="w-full bg-purple-600/80 text-black hover:bg-purple-600 disabled:opacity-50 border-0 text-xs font-bold h-8 rounded backdrop-blur-md"
            data-testid="button-claim-bot-4-details"
          >
            {claimedBot4 ? '✓ RECLAMADA' : isLoading ? '⏳ PROCESANDO...' : '📥 RECLAMAR'}
          </Button>
        </Card>
      )}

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
