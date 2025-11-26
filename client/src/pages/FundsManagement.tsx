import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';

const FundsManagement: React.FC = () => {
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawPercentage, setWithdrawPercentage] = useState([50]);
  const [isLoading, setIsLoading] = useState(false);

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
      
      const owner = commission * 0.5;
      const rewardAdmin = commission * 0.45;
      const centinelaCommission = commission * 0.05;

      alert(`✓ Depósito Procesado:\n\n💰 Total: ${total.toFixed(4)} ${tokenSymbol}\n🔴 Comisión (1%): ${commission.toFixed(4)} ${tokenSymbol}\n✅ Neto: ${netDeposit.toFixed(4)} ${tokenSymbol}\n\n⚡ Neo: ${neo} ${tokenSymbol} (50%)\n💰 Trinity: ${trinity} ${tokenSymbol} (20%)\n🌊 Morpheo: ${morpheo} ${tokenSymbol} (25%)\n🛡️ Centinela: ${centinela} ${tokenSymbol} (5%)\n\n📊 Distribución Comisión:\n👤 Dueño: ${owner.toFixed(4)} ${tokenSymbol} (50%)\n🏆 Admin Recompensa: ${rewardAdmin.toFixed(4)} ${tokenSymbol} (45%)\n🛡️ Centinela: ${centinelaCommission.toFixed(4)} ${tokenSymbol} (5%)`);
      setDepositAmount('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWithdraw = async () => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 2000));
      const totalBalance = Object.values(botBalances).reduce((a, b) => a + b, 0);
      const withdrawAmount = (totalBalance * withdrawPercentage[0]) / 100;
      const commission = withdrawAmount * 0.01; // 1% comisión
      const netWithdraw = withdrawAmount - commission;
      
      const owner = commission * 0.5;
      const rewardAdmin = commission * 0.45;
      const centinelaCommission = commission * 0.05;

      alert(`✓ Retiro Procesado:\n\n💰 Solicitado: ${withdrawAmount.toFixed(4)} ${tokenSymbol}\n🔴 Comisión (1%): ${commission.toFixed(4)} ${tokenSymbol}\n✅ Neto Recibido: ${netWithdraw.toFixed(4)} ${tokenSymbol}\n\n📊 Distribución Comisión:\n👤 Dueño: ${owner.toFixed(4)} ${tokenSymbol} (50%)\n🏆 Admin Recompensa: ${rewardAdmin.toFixed(4)} ${tokenSymbol} (45%)\n🛡️ Centinela: ${centinelaCommission.toFixed(4)} ${tokenSymbol} (5%)`);
      setWithdrawPercentage([50]);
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
            <p className="text-xs text-green-700 mt-2">{'>'}  El depósito se distribuirá automáticamente | Comisión: 1%</p>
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
            <p className="text-xs text-red-700 mt-2">{'>'}  Extrae ganancias de todos tus bots | Comisión: 1%</p>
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
