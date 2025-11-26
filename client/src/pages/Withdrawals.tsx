import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';

const Withdrawals: React.FC = () => {
  const [selectedBot, setSelectedBot] = useState('1');
  const [percentage, setPercentage] = useState([50]);
  const [isLoading, setIsLoading] = useState(false);

  const bots = [
    { id: '1', name: 'Optimizer V1', balance: '17.45', emoji: '⚡', color: 'cyan' },
    { id: '2', name: 'Fee Harvester', balance: '13.82', emoji: '💰', color: 'emerald' },
    { id: '3', name: 'Volatility Watcher', balance: '9.15', emoji: '🌊', color: 'blue' },
    { id: '4', name: 'Compound Bot', balance: '23.20', emoji: '🚀', color: 'purple' },
  ];

  const colorMap: Record<string, { text: string; bg: string; border: string; button: string }> = {
    cyan: { text: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', button: 'bg-cyan-600/80' },
    emerald: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', button: 'bg-emerald-600/80' },
    blue: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', button: 'bg-blue-600/80' },
    purple: { text: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', button: 'bg-purple-600/80' },
  };

  const selectedBotData = bots.find(b => b.id === selectedBot)!;
  const colors = colorMap[selectedBotData.color as keyof typeof colorMap];
  const withdrawAmount = (parseFloat(selectedBotData.balance) * percentage[0]) / 100;

  const handleWithdraw = async () => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 2000));
      alert(`✓ ${withdrawAmount.toFixed(4)} ETH retirados de ${selectedBotData.name}`);
      setPercentage([50]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Exit Button */}
      <Link href="/bots">
        <Button className="bg-red-600 hover:bg-red-700 text-white border-0 text-xs font-bold h-8 rounded px-3" data-testid="button-exit">
          ✕ SALIR
        </Button>
      </Link>

      {/* Header */}
      <div className="border-b border-red-500/40 pb-4">
        <h1 className="text-xs font-bold tracking-widest text-red-500">{'>'}  RETIRA | EXTRAE FONDOS</h1>
        <p className="text-xs text-red-700 mt-2">{'>'}  Saca tus ganancias parcial o totalmente</p>
      </div>

      {/* Bot Selection */}
      <div>
        <h2 className="text-xs font-bold text-red-500 mb-3">{'>'}  SELECCIONA BOT</h2>
        <div className="grid grid-cols-2 gap-2">
          {bots.map((bot) => {
            const botColor = colorMap[bot.color as keyof typeof colorMap];
            const isSelected = selectedBot === bot.id;
            return (
              <Card
                key={bot.id}
                onClick={() => setSelectedBot(bot.id)}
                className={`${botColor.border} border rounded-sm p-3 cursor-pointer transition-all ${isSelected ? 'ring-2 ring-yellow-500' : ''}`}
                data-testid={`card-bot-withdraw-${bot.id}`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{bot.emoji}</span>
                  <div>
                    <p className="text-xs font-bold text-green-400">{bot.name}</p>
                    <p className={`text-xs font-bold ${botColor.text}`}>{bot.balance} ETH</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Percentage Slider */}
      <Card className={`${colors.bg} ${colors.border} border rounded-sm p-4`}>
        <p className="text-xs font-bold text-green-500 mb-3">{'>'}  PORCENTAJE A RETIRAR</p>
        <Slider
          value={percentage}
          onValueChange={setPercentage}
          min={0}
          max={100}
          step={5}
          className="mb-4"
          data-testid="slider-percentage"
        />
        <div className="flex justify-between text-xs text-green-700 mb-4">
          <span>0%</span>
          <span className={`font-bold ${colors.text}`}>{percentage[0]}%</span>
          <span>100%</span>
        </div>
      </Card>

      {/* Summary */}
      <Card className="bg-black border border-red-500/20 rounded-sm p-3">
        <div className="space-y-1 text-xs text-red-600">
          <p>📌 Bot: <span className={colors.text}>{selectedBotData.name}</span></p>
          <p>💰 Saldo: <span className={colors.text}>{selectedBotData.balance} ETH</span></p>
          <p>📊 Retirar: <span className={colors.text}>{withdrawAmount.toFixed(4)} ETH ({percentage[0]}%)</span></p>
          <p>🔴 Fee: <span className={colors.text}>0.5%</span></p>
          <p className="text-red-500 font-bold mt-2">Net: {(withdrawAmount * 0.995).toFixed(4)} ETH</p>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-2">
        <Button
          onClick={() => setPercentage([25])}
          className="bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30 text-xs py-1 h-7 rounded"
          data-testid="button-percent-25"
        >
          25%
        </Button>
        <Button
          onClick={() => setPercentage([50])}
          className="bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30 text-xs py-1 h-7 rounded"
          data-testid="button-percent-50"
        >
          50%
        </Button>
        <Button
          onClick={() => setPercentage([100])}
          className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30 text-xs py-1 h-7 rounded"
          data-testid="button-percent-100"
        >
          100%
        </Button>
      </div>

      {/* Withdraw Button */}
      <Button
        onClick={handleWithdraw}
        disabled={isLoading}
        className={`w-full ${colors.button} text-black hover:opacity-80 disabled:opacity-50 border-0 text-xs font-bold h-9 rounded`}
        data-testid="button-confirm-withdraw"
      >
        {isLoading ? '⏳ PROCESANDO...' : `💸 RETIRAR ${withdrawAmount.toFixed(4)} ETH`}
      </Button>

      {/* History */}
      <div>
        <h2 className="text-xs font-bold text-red-500 mb-3">{'>'}  HISTORIAL</h2>
        <Card className="bg-black border border-red-500/20 rounded-sm p-3">
          <div className="space-y-2 text-xs text-red-600">
            <p>🔹 26 Nov 2025 - 3.0 ETH retirados</p>
            <p>🔹 20 Nov 2025 - 2.5 ETH retirados</p>
            <p>🔹 15 Nov 2025 - 1.0 ETH retirado</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Withdrawals;
