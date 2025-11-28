import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { BOT_SIGNERS, OWNER_ADDRESS, simulateSignerTransaction, createSignerTransactionLog } from '@/lib/botSigners';

const FundsManagement: React.FC = () => {
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawPercentage, setWithdrawPercentage] = useState([50]);
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewMode, setPreviewMode] = useState<'deposit' | 'withdraw' | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'verified' | 'failed'>('pending');

  const bots = [
    { id: '1', name: 'Neo', pair: 'ETH/USDC', emoji: '⚡', color: 'cyan', allocation: 50 },
    { id: '2', name: 'Trinity', pair: 'ETH/USDC', emoji: '💰', color: 'emerald', allocation: 20 },
    { id: '3', name: 'Morpheo', pair: 'SUSHI/ETH', emoji: '🌊', color: 'blue', allocation: 25 },
    { id: '4', name: 'Centinela', pair: 'Reserve', emoji: '🛡️', color: 'purple', allocation: 5 },
  ];

  const botBalances = {
    '1': 17.45,
    '2': 13.82,
    '3': 9.15,
    '4': 2.58,
  };

  const userBalance = 45.0; // User's USDC balance
  const tokenSymbol = 'USDC'; // Only USDC accepted

  const colorMap: Record<string, { text: string; bg: string; border: string; button: string }> = {
    cyan: { text: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', button: 'bg-cyan-600/80' },
    emerald: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', button: 'bg-emerald-600/80' },
    blue: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', button: 'bg-blue-600/80' },
    purple: { text: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', button: 'bg-purple-600/80' },
  };

  const handleShowDepositPreview = () => {
    if (!depositAmount) return;
    const depositValue = parseFloat(depositAmount);
    if (depositValue <= 0) {
      alert(`⚠️ Error: El monto a depositar debe ser mayor a 0 ${tokenSymbol}`);
      return;
    }
    if (depositValue > userBalance) {
      alert(`⚠️ Error: No tienes suficiente ${tokenSymbol}. Disponible: ${userBalance.toFixed(1)} ${tokenSymbol}`);
      return;
    }
    setPreviewMode('deposit');
    setVerificationStatus('pending');
    setShowPreview(true);
  };

  const handleDeposit = async () => {
    if (!depositAmount) return;
    
    const depositValue = parseFloat(depositAmount);
    
    // Protección contra depósito de 0
    if (depositValue <= 0) {
      alert(`⚠️ Error: El monto a depositar debe ser mayor a 0 ${tokenSymbol}`);
      return;
    }
    
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 2000));
      if (depositValue > userBalance) {
        alert(`⚠️ Error: No tienes suficiente ${tokenSymbol}. Disponible: ${userBalance.toFixed(1)} ${tokenSymbol}`);
        return;
      }

      const total = depositValue;
      const commission = total * 0.01; // 1% comisión
      const netDeposit = total - commission;
      const neo = (netDeposit * 0.5).toFixed(4);
      const trinity = (netDeposit * 0.2).toFixed(4);
      const morpheo = (netDeposit * 0.25).toFixed(4);
      const centinela = (netDeposit * 0.05).toFixed(4);
      
      const bot4Fee = commission * 0.05; // 5% del 1% para Bot 4 (0.05%)
      const allCommissionToOwner = commission; // TODAS las comisiones al OWNER
      
      // Simular firma automática de Neo Signer
      const neoTx = simulateSignerTransaction('NEO', 'deposit', total, OWNER_ADDRESS);
      const txLog = createSignerTransactionLog('NEO', 'Deposit', allCommissionToOwner, OWNER_ADDRESS, tokenSymbol);

      alert(`✓ Depósito Procesado por Signer Automático:\n\n💰 Total: ${total.toFixed(4)} ${tokenSymbol}\n🔴 Comisión (1%): ${commission.toFixed(4)} ${tokenSymbol}\n✅ Neto: ${netDeposit.toFixed(4)} ${tokenSymbol}\n\n⚡ Neo: ${neo} ${tokenSymbol} (50%)\n💰 Trinity: ${trinity} ${tokenSymbol} (20%)\n🌊 Morpheo: ${morpheo} ${tokenSymbol} (25%)\n🛡️ Centinela (Distribución): ${centinela} ${tokenSymbol} (5%)\n\n📊 GENERADOR DE RECOMPENSAS GRATIS:\n🛡️ Bot 4 Centinela (0.05%): ${bot4Fee.toFixed(6)} ${tokenSymbol}\n\n📊 TODAS LAS COMISIONES → OWNER:\n💼 Dirección Owner: ${OWNER_ADDRESS}\n💼 Total Consolidado: ${allCommissionToOwner.toFixed(4)} ${tokenSymbol}\n\n🔐 SIGNER AUTOMÁTICO 24/7:\n⚡ Signer: Neo (${neoTx.signerAddress})\n🔏 Hash: ${neoTx.hash}\n✅ Status: ${neoTx.status}`);
      setDepositAmount('');
      setShowPreview(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowWithdrawPreview = () => {
    setPreviewMode('withdraw');
    setVerificationStatus('pending');
    setShowPreview(true);
  };

  const handleWithdraw = async () => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 2000));
      const totalBalance = Object.values(botBalances).reduce((a, b) => a + b, 0);
      const withdrawAmount = (totalBalance * withdrawPercentage[0]) / 100;
      const commission = withdrawAmount * 0.01; // 1% comisión
      const netWithdraw = withdrawAmount - commission;
      
      const bot4Fee = commission * 0.05; // 5% del 1% para Bot 4 (0.05%)
      const allCommissionToOwner = commission; // TODAS las comisiones al OWNER
      
      // Simular firma automática de Trinity Signer
      const trinityTx = simulateSignerTransaction('TRINITY', 'withdraw', commission, OWNER_ADDRESS);
      const txLog = createSignerTransactionLog('TRINITY', 'Withdraw', allCommissionToOwner, OWNER_ADDRESS, tokenSymbol);

      alert(`✓ Retiro Procesado por Signer Automático:\n\n💰 Solicitado: ${withdrawAmount.toFixed(4)} ${tokenSymbol}\n🔴 Comisión (1%): ${commission.toFixed(4)} ${tokenSymbol}\n✅ Neto Recibido: ${netWithdraw.toFixed(4)} ${tokenSymbol}\n\n📊 GENERADOR DE RECOMPENSAS GRATIS:\n🛡️ Bot 4 Centinela (0.05%): ${bot4Fee.toFixed(6)} ${tokenSymbol}\n\n📊 TODAS LAS COMISIONES → OWNER:\n💼 Dirección Owner: ${OWNER_ADDRESS}\n💼 Total Consolidado: ${allCommissionToOwner.toFixed(4)} ${tokenSymbol}\n\n🔐 SIGNER AUTOMÁTICO 24/7:\n💰 Signer: Trinity (${trinityTx.signerAddress})\n🔏 Hash: ${trinityTx.hash}\n✅ Status: ${trinityTx.status}`);
      setWithdrawPercentage([50]);
      setShowPreview(false);
    } finally {
      setIsLoading(false);
    }
  };

  const totalBalance = Object.values(botBalances).reduce((a, b) => a + b, 0);
  const depositToDistribute = depositAmount ? (parseFloat(depositAmount) * 0.99) : 0;
  const depositCommission = depositAmount ? (parseFloat(depositAmount) * 0.01) : 0;
  const withdrawAmountCalc = (totalBalance * withdrawPercentage[0]) / 100;
  const withdrawCommission = withdrawAmountCalc * 0.01;

  return (
    <div className="space-y-6 relative z-10">
      {/* Exit Button */}
      <Link href="/bots">
        <Button className="bg-red-600 hover:bg-red-700 text-white border-0 text-xs font-bold h-8 rounded px-3" data-testid="button-exit">
          ✕ SALIR
        </Button>
      </Link>

      {/* User Balance Display */}
      <Card className="bg-gradient-to-r from-cyan-500/15 to-blue-500/15 border border-cyan-500/50 rounded-sm p-4 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-cyan-500">{'>'}  TU SALDO DISPONIBLE</p>
          <p className="text-lg font-bold text-cyan-300" data-testid="text-user-balance">{userBalance.toFixed(1)} {tokenSymbol}</p>
        </div>
        <p className="text-xs text-cyan-600 mt-1">{'>'}  Solo USDC verificado de Worldcoin Mainnet</p>
      </Card>

      {/* Mode Selector */}
      <div className="flex gap-2">
        <Button
          onClick={() => setMode('deposit')}
          className={`flex-1 border text-xs font-bold h-9 rounded backdrop-blur-md transition-all ${
            mode === 'deposit'
              ? 'bg-green-600/80 text-black border-green-500 shadow-lg shadow-green-500/30'
              : 'bg-black/20 text-green-400 border-green-500/50 hover:bg-black/30'
          }`}
          data-testid="button-mode-deposit"
        >
          💵 DEPOSITAR
        </Button>
        <Button
          onClick={() => setMode('withdraw')}
          className={`flex-1 border text-xs font-bold h-9 rounded backdrop-blur-md transition-all ${
            mode === 'withdraw'
              ? 'bg-red-600/80 text-black border-red-500 shadow-lg shadow-red-500/30'
              : 'bg-black/20 text-red-400 border-red-500/50 hover:bg-black/30'
          }`}
          data-testid="button-mode-withdraw"
        >
          💸 RETIRAR
        </Button>
      </div>

      {/* DEPOSIT MODE */}
      {mode === 'deposit' && (
        <>
          {/* Header */}
          <div className="border-b border-green-500/40 pb-4">
            <h1 className="text-xs font-bold tracking-widest text-green-500">{'>'}  DEPOSITA A TODOS LOS BOTS</h1>
            <p className="text-xs text-green-700 mt-2">{'>'}  Comisión Sistema: 1% de Depósito • Se distribuye automáticamente</p>
          </div>

          {/* Amount Input */}
          <Card className="bg-green-500/10 border-green-500/50 border rounded-sm p-4 backdrop-blur-md">
            <p className="text-xs font-bold text-green-500 mb-2">{'>'}  MONTO TOTAL A DEPOSITAR ({tokenSymbol})</p>
            <input
              type="number"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="0.0"
              className="w-full bg-black/20 border border-green-500/50 rounded px-3 py-2 text-xs text-green-400 placeholder-green-700 focus:outline-none focus:border-green-500 backdrop-blur-md"
              data-testid="input-deposit-amount"
            />
            <div className="mt-3 grid grid-cols-5 gap-2">
              <Button
                onClick={() => setDepositAmount(((userBalance * 0.25).toFixed(4)))}
                className="bg-green-500/20 text-green-400 hover:bg-green-500/40 border border-green-500/50 text-xs py-1 h-7 rounded font-bold backdrop-blur-md"
                data-testid="button-deposit-25"
              >
                25%
              </Button>
              <Button
                onClick={() => setDepositAmount(((userBalance * 0.50).toFixed(4)))}
                className="bg-green-500/20 text-green-400 hover:bg-green-500/40 border border-green-500/50 text-xs py-1 h-7 rounded font-bold backdrop-blur-md"
                data-testid="button-deposit-50"
              >
                50%
              </Button>
              <Button
                onClick={() => setDepositAmount(((userBalance * 0.75).toFixed(4)))}
                className="bg-green-500/20 text-green-400 hover:bg-green-500/40 border border-green-500/50 text-xs py-1 h-7 rounded font-bold backdrop-blur-md"
                data-testid="button-deposit-75"
              >
                75%
              </Button>
              <Button
                onClick={() => setDepositAmount(((userBalance * 1.0).toFixed(4)))}
                className="bg-green-500/20 text-green-400 hover:bg-green-500/40 border border-green-500/50 text-xs py-1 h-7 rounded font-bold backdrop-blur-md"
                data-testid="button-deposit-100"
              >
                100%
              </Button>
              <Button
                onClick={() => setDepositAmount((userBalance.toFixed(4)))}
                className="bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/40 border border-cyan-500/50 text-xs py-1 h-7 rounded font-bold backdrop-blur-md"
                data-testid="button-deposit-max"
              >
                MAX
              </Button>
            </div>
          </Card>

          {/* Commission Breakdown */}
          {depositAmount && (
            <Card className="bg-orange-500/10 border-orange-500/50 border rounded-sm p-4 backdrop-blur-md">
              <h2 className="text-xs font-bold text-orange-500 mb-3">{'>'}  DESGLOSE DE COMISIÓN (1%)</h2>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-orange-700">💰 Comisión Total (1%):</span>
                  <span className="text-orange-400 font-bold">{depositCommission.toFixed(4)} {tokenSymbol}</span>
                </div>
                <div className="border-t border-orange-500/30 pt-2 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-orange-600">👤 Dueño (50%):</span>
                    <span className="text-orange-400">{(depositCommission * 0.5).toFixed(4)} {tokenSymbol}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-orange-600">🏆 Admin Recompensa (45%):</span>
                    <span className="text-orange-400">{(depositCommission * 0.45).toFixed(4)} {tokenSymbol}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-orange-600">🛡️ Centinela (5%):</span>
                    <span className="text-orange-400">{(depositCommission * 0.05).toFixed(4)} {tokenSymbol}</span>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Distribution Plan */}
          <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/50 rounded-sm p-4 backdrop-blur-md">
            <h2 className="text-xs font-bold text-green-500 mb-3">{'>'}  DISTRIBUCIÓN A BOTS (Monto Neto)</h2>
            <div className="space-y-2">
              {bots.map((bot) => {
                const allocation = bot.allocation;
                const amount = (depositToDistribute * allocation) / 100;
                return (
                  <div key={bot.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span>{bot.emoji}</span>
                      <span className="text-green-400 font-bold">{bot.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-green-700">{allocation}%</span>
                      <span className="text-green-400 font-bold">{amount.toFixed(4)} {tokenSymbol}</span>
                    </div>
                  </div>
                );
              })}
              {depositAmount && (
                <div className="border-t border-green-500/30 pt-2 flex justify-between text-xs font-bold">
                  <span className="text-green-500">✅ TOTAL NETO:</span>
                  <span className="text-green-400">{depositToDistribute.toFixed(4)} {tokenSymbol}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Preview Button */}
          <Button
            onClick={handleShowDepositPreview}
            disabled={!depositAmount}
            className="w-full bg-cyan-600/80 text-black hover:bg-cyan-600 disabled:opacity-50 border-0 text-xs font-bold h-9 rounded backdrop-blur-md shadow-lg shadow-cyan-500/30 mb-2"
            data-testid="button-preview-deposit"
          >
            👁️ PREVISUALIZAR DEPÓSITO
          </Button>

          {/* Deposit Button */}
          <Button
            onClick={handleDeposit}
            disabled={!depositAmount || isLoading}
            className="w-full bg-green-600/80 text-black hover:bg-green-600 disabled:opacity-50 border-0 text-xs font-bold h-9 rounded backdrop-blur-md shadow-lg shadow-green-500/30"
            data-testid="button-confirm-deposit"
          >
            {isLoading ? '⏳ PROCESANDO...' : `💵 DEPOSITAR ${depositAmount || '0'} ${tokenSymbol}`}
          </Button>
        </>
      )}

      {/* WITHDRAW MODE */}
      {mode === 'withdraw' && (
        <>
          {/* Header */}
          <div className="border-b border-red-500/40 pb-4">
            <h1 className="text-xs font-bold tracking-widest text-red-500">{'>'}  RETIRA DE TODOS LOS BOTS</h1>
            <p className="text-xs text-red-700 mt-2">{'>'}  Comisión Sistema: 1% de Retiro • Fondos a tu cartera personal</p>
          </div>

          {/* Balances Summary */}
          <Card className="bg-black/20 border border-red-500/50 rounded-sm p-4 backdrop-blur-md">
            <h2 className="text-xs font-bold text-red-500 mb-3">{'>'}  BALANCE POR BOT ({tokenSymbol})</h2>
            <div className="space-y-2">
              {bots.map((bot) => {
                const balance = botBalances[bot.id as keyof typeof botBalances] || 0;
                return (
                  <div key={bot.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span>{bot.emoji}</span>
                      <span className="text-green-400 font-bold">{bot.name}</span>
                    </div>
                    <span className="text-red-400 font-bold">{balance.toFixed(2)} {tokenSymbol}</span>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-red-500/50 mt-3 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-red-500 font-bold">TOTAL DISPONIBLE</span>
                <span className="text-red-400 font-bold text-sm">{totalBalance.toFixed(2)} {tokenSymbol}</span>
              </div>
            </div>
          </Card>

          {/* Percentage Slider */}
          <Card className="bg-red-500/10 border-red-500/50 border rounded-sm p-4 backdrop-blur-md">
            <p className="text-xs font-bold text-red-500 mb-3">{'>'}  PORCENTAJE A RETIRAR</p>
            <Slider
              value={withdrawPercentage}
              onValueChange={setWithdrawPercentage}
              min={0}
              max={100}
              step={5}
              className="mb-4"
              data-testid="slider-percentage"
            />
            <div className="flex justify-between text-xs text-red-700 mb-4">
              <span>0%</span>
              <span className="text-red-400 font-bold">{withdrawPercentage[0]}%</span>
              <span>100%</span>
            </div>
            <div className="text-xs text-red-500 font-bold">
              Cantidad a retirar: {withdrawAmountCalc.toFixed(4)} {tokenSymbol}
            </div>
          </Card>

          {/* Commission Breakdown */}
          {withdrawAmountCalc > 0 && (
            <Card className="bg-orange-500/10 border-orange-500/50 border rounded-sm p-4 backdrop-blur-md">
              <h2 className="text-xs font-bold text-orange-500 mb-3">{'>'}  DESGLOSE DE COMISIÓN (1%)</h2>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-orange-700">💰 Comisión Total (1%):</span>
                  <span className="text-orange-400 font-bold">{withdrawCommission.toFixed(4)} {tokenSymbol}</span>
                </div>
                <div className="border-t border-orange-500/30 pt-2 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-orange-600">👤 Dueño (50%):</span>
                    <span className="text-orange-400">{(withdrawCommission * 0.5).toFixed(4)} {tokenSymbol}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-orange-600">🏆 Admin Recompensa (45%):</span>
                    <span className="text-orange-400">{(withdrawCommission * 0.45).toFixed(4)} {tokenSymbol}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-orange-600">🛡️ Centinela (5%):</span>
                    <span className="text-orange-400">{(withdrawCommission * 0.05).toFixed(4)} {tokenSymbol}</span>
                  </div>
                </div>
                <div className="border-t border-orange-500/30 pt-2 flex justify-between font-bold">
                  <span className="text-red-500">✅ NETO RECIBIDO:</span>
                  <span className="text-red-400">{(withdrawAmountCalc - withdrawCommission).toFixed(4)} {tokenSymbol}</span>
                </div>
              </div>
            </Card>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-5 gap-2">
            <Button
              onClick={() => setWithdrawPercentage([25])}
              className="bg-green-500/20 text-green-400 hover:bg-green-500/40 border border-green-500/50 text-xs py-1 h-7 rounded font-bold backdrop-blur-md"
              data-testid="button-withdraw-25"
            >
              25%
            </Button>
            <Button
              onClick={() => setWithdrawPercentage([50])}
              className="bg-green-500/20 text-green-400 hover:bg-green-500/40 border border-green-500/50 text-xs py-1 h-7 rounded font-bold backdrop-blur-md"
              data-testid="button-withdraw-50"
            >
              50%
            </Button>
            <Button
              onClick={() => setWithdrawPercentage([75])}
              className="bg-green-500/20 text-green-400 hover:bg-green-500/40 border border-green-500/50 text-xs py-1 h-7 rounded font-bold backdrop-blur-md"
              data-testid="button-withdraw-75"
            >
              75%
            </Button>
            <Button
              onClick={() => setWithdrawPercentage([100])}
              className="bg-red-500/20 text-red-400 hover:bg-red-500/40 border border-red-500/50 text-xs py-1 h-7 rounded font-bold backdrop-blur-md"
              data-testid="button-withdraw-100"
            >
              100%
            </Button>
            <Button
              onClick={() => setWithdrawPercentage([100])}
              className="bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/40 border border-cyan-500/50 text-xs py-1 h-7 rounded font-bold backdrop-blur-md"
              data-testid="button-withdraw-max"
            >
              MAX
            </Button>
          </div>

          {/* Preview Button */}
          <Button
            onClick={handleShowWithdrawPreview}
            className="w-full bg-cyan-600/80 text-black hover:bg-cyan-600 border-0 text-xs font-bold h-9 rounded backdrop-blur-md shadow-lg shadow-cyan-500/30 mb-2"
            data-testid="button-preview-withdraw"
          >
            👁️ PREVISUALIZAR RETIRO
          </Button>

          {/* Withdraw Button */}
          <Button
            onClick={handleWithdraw}
            disabled={isLoading}
            className="w-full bg-red-600/80 text-black hover:bg-red-600 disabled:opacity-50 border-0 text-xs font-bold h-9 rounded backdrop-blur-md shadow-lg shadow-red-500/30"
            data-testid="button-confirm-withdraw"
          >
            {isLoading ? '⏳ PROCESANDO...' : `💸 RETIRAR ${withdrawAmountCalc.toFixed(4)} ${tokenSymbol}`}
          </Button>
        </>
      )}

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50" data-testid="modal-preview">
          <Card className="bg-black/90 border border-cyan-500/50 rounded-sm p-6 backdrop-blur-md max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            {/* Header */}
            <div className="mb-6 pb-4 border-b border-cyan-500/30">
              <h1 className="text-sm font-bold tracking-widest text-cyan-500 mb-2">
                {'>'}  PREVISUALIZACIÓN {previewMode === 'deposit' ? 'DE DEPÓSITO' : 'DE RETIRO'}
              </h1>
              <p className="text-xs text-cyan-700">Verifica los montos a {previewMode === 'deposit' ? 'depositar' : 'retirar'} y completar la verificación</p>
            </div>

            {/* Amount Summary */}
            <div className="mb-6 space-y-3">
              <Card className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-cyan-600">Monto Total:</span>
                  <span className="text-lg font-bold text-cyan-300">
                    {previewMode === 'deposit' 
                      ? `${depositAmount} ${tokenSymbol}`
                      : `${withdrawAmountCalc.toFixed(4)} ${tokenSymbol}`
                    }
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-cyan-600">Comisión (1%):</span>
                  <span className="text-sm font-bold text-orange-400">
                    {previewMode === 'deposit' 
                      ? `${depositCommission.toFixed(4)} ${tokenSymbol}`
                      : `${withdrawCommission.toFixed(4)} ${tokenSymbol}`
                    }
                  </span>
                </div>
                <div className="border-t border-cyan-500/30 mt-2 pt-2 flex justify-between items-center">
                  <span className="text-xs text-cyan-500 font-bold">Neto:</span>
                  <span className="text-lg font-bold text-green-400">
                    {previewMode === 'deposit' 
                      ? `${depositToDistribute.toFixed(4)} ${tokenSymbol}`
                      : `${(withdrawAmountCalc - withdrawCommission).toFixed(4)} ${tokenSymbol}`
                    }
                  </span>
                </div>
              </Card>
            </div>

            {/* Distribution Details */}
            {previewMode === 'deposit' && (
              <Card className="bg-green-500/10 border border-green-500/30 p-4 mb-6">
                <h3 className="text-xs font-bold text-green-500 mb-3">{'>'}  DISTRIBUCIÓN A BOTS</h3>
                <div className="space-y-2">
                  {bots.map((bot) => {
                    const amount = (depositToDistribute * bot.allocation) / 100;
                    return (
                      <div key={bot.id} className="flex justify-between text-xs">
                        <span className="text-green-400">{bot.emoji} {bot.name}</span>
                        <span className="text-green-300">{bot.allocation}% → {amount.toFixed(4)} {tokenSymbol}</span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Worldcoin Verification Section */}
            <div className="mb-6">
              <h3 className="text-xs font-bold text-cyan-500 mb-3">{'>'}  VERIFICACIÓN WORLDCOIN</h3>
              <div className="space-y-3">
                {/* Human Verification Status */}
                <Card className={`border p-3 rounded-sm ${
                  verificationStatus === 'verified' 
                    ? 'bg-green-500/10 border-green-500/50' 
                    : verificationStatus === 'failed'
                    ? 'bg-red-500/10 border-red-500/50'
                    : 'bg-yellow-500/10 border-yellow-500/50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🆔</span>
                      <div>
                        <p className="text-xs font-bold text-yellow-500">Verificación Humana</p>
                        <p className="text-xs text-yellow-700">Pendiente de verificación</p>
                      </div>
                    </div>
                    {verificationStatus === 'verified' && (
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    )}
                  </div>
                </Card>

                {/* USDC Verification */}
                <Card className="bg-emerald-500/10 border border-emerald-500/50 p-3 rounded-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">✓</span>
                      <div>
                        <p className="text-xs font-bold text-emerald-500">USDC Verificado</p>
                        <p className="text-xs text-emerald-700">Worldcoin Mainnet</p>
                      </div>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>
                </Card>

                {/* World Chain Wallet */}
                <Card className="bg-blue-500/10 border border-blue-500/50 p-3 rounded-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">💼</span>
                      <div>
                        <p className="text-xs font-bold text-blue-500">World Chain Wallet</p>
                        <p className="text-xs text-blue-700">Conectada y activa</p>
                      </div>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-blue-400" />
                  </div>
                </Card>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={() => {
                  setVerificationStatus('verified');
                  setTimeout(() => {
                    previewMode === 'deposit' ? handleDeposit() : handleWithdraw();
                  }, 500);
                }}
                className="flex-1 bg-green-600/80 text-black hover:bg-green-600 border-0 text-xs font-bold py-2 rounded backdrop-blur-md shadow-lg shadow-green-500/30"
                data-testid={`button-verify-${previewMode}`}
              >
                ✓ CONFIRMAR Y VERIFICAR
              </Button>
              <Button
                onClick={() => setShowPreview(false)}
                className="flex-1 bg-red-600/80 text-black hover:bg-red-600 border-0 text-xs font-bold py-2 rounded backdrop-blur-md"
                data-testid="button-cancel-preview"
              >
                ✕ CANCELAR
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* History */}
      <div>
        <h2 className="text-xs font-bold text-yellow-500 mb-3">{'>'}  HISTORIAL</h2>
        <Card className="bg-black/20 border border-yellow-500/50 rounded-sm p-3 backdrop-blur-md">
          <div className="space-y-2 text-xs text-yellow-600">
            <p>🔹 28 Nov 2025 - 2.0 {tokenSymbol} depositados (distribuidos)</p>
            <p>🔹 25 Nov 2025 - 5.0 {tokenSymbol} retirados de todos</p>
            <p>🔹 20 Nov 2025 - 3.5 {tokenSymbol} depositados (distribuidos)</p>
          </div>
        </Card>
      </div>

      {/* USDC Verification Info */}
      <div className="text-xs text-gray-500 border-t border-gray-700 pt-4 mt-6">
        <p>{'>'}  Verificación: USDC solo de Worldcoin Mainnet</p>
        <p className="mt-1">{'>'}  Token: 0x79A02482A880bCE3F13E09da970dC34dB4cD24D1</p>
        <p className="mt-1">{'>'}  Red: Worldcoin (World Chain)</p>
      </div>
    </div>
  );
};

export default FundsManagement;
