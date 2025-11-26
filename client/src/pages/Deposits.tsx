import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const Deposits: React.FC = () => {
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBot, setSelectedBot] = useState('1');

  const bots = [
    { id: '1', name: 'Optimizer V1', pair: 'ETH/USDC', emoji: '⚡', color: 'cyan' },
    { id: '2', name: 'Fee Harvester', pair: 'ETH/USDC', emoji: '💰', color: 'emerald' },
    { id: '3', name: 'Volatility Watcher', pair: 'SUSHI/ETH', emoji: '🌊', color: 'blue' },
    { id: '4', name: 'Compound Bot', pair: 'WLD/ETH', emoji: '🚀', color: 'purple' },
  ];

  const colorMap: Record<string, { text: string; bg: string; border: string; button: string }> = {
    cyan: { text: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', button: 'bg-cyan-600/80' },
    emerald: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', button: 'bg-emerald-600/80' },
    blue: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', button: 'bg-blue-600/80' },
    purple: { text: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', button: 'bg-purple-600/80' },
  };

  const handleDeposit = async () => {
    if (!amount) return;
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 2000));
      alert(`✓ ${amount} ETH depositados en ${bots.find(b => b.id === selectedBot)?.name}`);
      setAmount('');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedBotData = bots.find(b => b.id === selectedBot)!;
  const colors = colorMap[selectedBotData.color as keyof typeof colorMap];

  return (
    <div className="space-y-6">
      {/* Exit Button */}
      <Link href="/bots">
        <Button className="bg-red-600 hover:bg-red-700 text-white border-0 text-xs font-bold h-8 rounded px-3" data-testid="button-exit">
          ✕ SALIR
        </Button>
      </Link>

      {/* Header */}
      <div className="border-b border-cyan-500/40 pb-4">
        <h1 className="text-xs font-bold tracking-widest text-cyan-500">{'>'}  DEPOSITA | INYECTA CAPITAL</h1>
        <p className="text-xs text-cyan-700 mt-2">{'>'}  Envía fondos a tus bots para amplificar ganancias</p>
      </div>

      {/* Bot Selection */}
      <div>
        <h2 className="text-xs font-bold text-cyan-500 mb-3">{'>'}  SELECCIONA BOT</h2>
        <div className="grid grid-cols-2 gap-2">
          {bots.map((bot) => {
            const botColor = colorMap[bot.color as keyof typeof colorMap];
            const isSelected = selectedBot === bot.id;
            return (
              <Card
                key={bot.id}
                onClick={() => setSelectedBot(bot.id)}
                className={`${botColor.border} border rounded-sm p-3 cursor-pointer transition-all ${isSelected ? 'ring-2 ring-green-500' : ''}`}
                data-testid={`card-bot-deposit-${bot.id}`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{bot.emoji}</span>
                  <div>
                    <p className="text-xs font-bold text-green-400">{bot.name}</p>
                    <p className="text-xs text-green-700">{bot.pair}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Amount Input */}
      <Card className={`${colors.bg} ${colors.border} border rounded-sm p-4`}>
        <p className="text-xs font-bold text-green-500 mb-2">{'>'}  MONTO A DEPOSITAR (ETH)</p>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.0"
          className="w-full bg-black/50 border border-green-500/30 rounded px-3 py-2 text-xs text-green-400 placeholder-green-700 focus:outline-none focus:border-green-500"
          data-testid="input-deposit-amount"
        />
        <div className="mt-3 flex gap-2">
          <Button
            onClick={() => setAmount('0.5')}
            className="flex-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30 text-xs py-1 h-7 rounded"
            data-testid="button-preset-05"
          >
            0.5 ETH
          </Button>
          <Button
            onClick={() => setAmount('1.0')}
            className="flex-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30 text-xs py-1 h-7 rounded"
            data-testid="button-preset-10"
          >
            1.0 ETH
          </Button>
          <Button
            onClick={() => setAmount('5.0')}
            className="flex-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30 text-xs py-1 h-7 rounded"
            data-testid="button-preset-50"
          >
            5.0 ETH
          </Button>
        </div>
      </Card>

      {/* Info */}
      <Card className="bg-black border border-cyan-500/20 rounded-sm p-3">
        <p className="text-xs text-cyan-700 space-y-1">
          <p>📌 <span className={colors.text}>Selected:</span> {selectedBotData.name}</p>
          <p>💰 Amount: <span className={colors.text}>{amount || '0'} ETH</span></p>
          <p>📊 Fee: <span className={colors.text}>1%</span></p>
          <p className="text-cyan-500 font-bold mt-2">Net: {(parseFloat(amount || '0') * 0.99).toFixed(4)} ETH</p>
        </p>
      </Card>

      {/* Deposit Button */}
      <Button
        onClick={handleDeposit}
        disabled={!amount || isLoading}
        className={`w-full ${colors.button} text-black hover:opacity-80 disabled:opacity-50 border-0 text-xs font-bold h-9 rounded`}
        data-testid="button-confirm-deposit"
      >
        {isLoading ? '⏳ PROCESANDO...' : `💵 DEPOSITAR ${amount || '0'} ETH`}
      </Button>

      {/* History */}
      <div>
        <h2 className="text-xs font-bold text-cyan-500 mb-3">{'>'}  HISTORIAL</h2>
        <Card className="bg-black border border-cyan-500/20 rounded-sm p-3">
          <div className="space-y-2 text-xs text-cyan-600">
            <p>🔹 28 Nov 2025 - 2.0 ETH depositados</p>
            <p>🔹 25 Nov 2025 - 5.0 ETH depositados</p>
            <p>🔹 20 Nov 2025 - 1.5 ETH depositados</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Deposits;
