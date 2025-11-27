import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff } from 'lucide-react';

const TokenSwap: React.FC = () => {
  const [tokenAddress, setTokenAddress] = useState('');
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [addedTokens, setAddedTokens] = useState<Array<{ address: string; symbol: string; balance: number }>>([]);
  const [selectedToken, setSelectedToken] = useState<string>('USDC');
  const [showAddToken, setShowAddToken] = useState(false);

  const baseTokens = [
    { symbol: 'USDC', address: '0x833589fCD6eDb6E08f4c7C32D4f71b1566469c18', balance: 45.5 },
    { symbol: 'ETH', address: '0x4200000000000000000000000000000000000006', balance: 2.35 },
    { symbol: 'USDT', address: '0xfde4C96c8593536E31F26A3d5C4515F42e63716c', balance: 100.0 },
  ];

  const allTokens = [...baseTokens, ...addedTokens];

  const handleAddToken = () => {
    if (!tokenAddress.trim()) {
      alert('⚠️ Por favor ingresa una dirección de contrato válida');
      return;
    }

    if (!/^0x[a-fA-F0-9]{40}$/.test(tokenAddress)) {
      alert('⚠️ La dirección debe ser un contrato Ethereum válido (0x...)');
      return;
    }

    if (addedTokens.some(t => t.address.toLowerCase() === tokenAddress.toLowerCase())) {
      alert('⚠️ Este token ya ha sido agregado');
      return;
    }

    const newToken = {
      address: tokenAddress,
      symbol: `TOKEN-${tokenAddress.slice(2, 8).toUpperCase()}`,
      balance: Math.random() * 1000,
    };

    setAddedTokens([...addedTokens, newToken]);
    setTokenAddress('');
    setShowAddToken(false);
    alert(`✓ Token agregado: ${newToken.symbol}\n📍 ${tokenAddress}`);
  };

  const handleSwapPreview = () => {
    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      alert('⚠️ Ingresa una cantidad válida');
      return;
    }

    const fromTokenBalance = allTokens.find(t => t.symbol === selectedToken)?.balance || 0;
    if (parseFloat(fromAmount) > fromTokenBalance) {
      alert(`⚠️ No tienes suficiente ${selectedToken}. Balance: ${fromTokenBalance.toFixed(4)}`);
      return;
    }

    // Simular precio de swap (conversion rate)
    const rate = Math.random() * 0.02 + 0.98; // 0.98-1.00 rate
    const estimated = (parseFloat(fromAmount) * rate).toFixed(6);
    setToAmount(estimated);
    setShowPreview(true);
  };

  const handleSwap = async () => {
    if (!toAmount || parseFloat(toAmount) <= 0) {
      alert('⚠️ Error en el cálculo del swap');
      return;
    }

    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 2000));
      const fee = (parseFloat(fromAmount) * 0.003).toFixed(6); // 0.3% fee
      alert(`✓ SWAP COMPLETADO:\n\n📤 Enviaste: ${fromAmount} ${selectedToken}\n📥 Recibiste: ${toAmount} USDC\n🔴 Fee (0.3%): ${fee} ${selectedToken}\n\n✅ Transacción exitosa`);
      setFromAmount('');
      setToAmount('');
      setShowPreview(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveToken = (address: string) => {
    setAddedTokens(addedTokens.filter(t => t.address !== address));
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
      <div className="border-b border-blue-500/40 pb-4">
        <h1 className="text-xs font-bold tracking-widest text-blue-500">{'>'}  SMART TOKEN SWAP | INTERCAMBIO INTELIGENTE</h1>
        <p className="text-xs text-blue-700 mt-2">{'>'}  Agrega tokens personalizados y realiza swaps automáticos • Fee: 0.3%</p>
      </div>

      {/* Add Token Section */}
      <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-2 border-purple-500/60 rounded-sm p-4 backdrop-blur-md">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-purple-500">➕ AGREGAR TOKEN PERSONALIZADO</p>
            <button
              onClick={() => setShowAddToken(!showAddToken)}
              className="text-purple-400 hover:text-purple-300 transition"
              data-testid="button-toggle-add-token"
            >
              {showAddToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {showAddToken && (
            <div className="space-y-2 bg-black/30 p-3 rounded">
              <input
                type="text"
                placeholder="0x... (dirección del contrato)"
                value={tokenAddress}
                onChange={(e) => setTokenAddress(e.target.value)}
                className="w-full bg-black/50 border border-purple-500/30 rounded px-2 py-1.5 text-xs text-purple-300 placeholder-purple-600 focus:outline-none focus:border-purple-500"
                data-testid="input-token-address"
              />
              <Button
                onClick={handleAddToken}
                className="w-full bg-purple-600/90 hover:bg-purple-500 text-white border-0 text-xs font-bold h-9 rounded"
                data-testid="button-add-token"
              >
                ✓ AGREGAR TOKEN
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Added Tokens List */}
      {addedTokens.length > 0 && (
        <Card className="bg-black/30 border border-purple-500/30 rounded-sm p-3 space-y-2">
          <p className="text-xs font-bold text-purple-500">📋 TOKENS AGREGADOS</p>
          <div className="grid grid-cols-1 gap-2">
            {addedTokens.map((token) => (
              <div key={token.address} className="flex items-center justify-between bg-purple-500/10 p-2 rounded text-xs">
                <div>
                  <p className="text-purple-300 font-bold">{token.symbol}</p>
                  <p className="text-purple-600 text-[10px]">{token.address.slice(0, 10)}...{token.address.slice(-8)}</p>
                </div>
                <button
                  onClick={() => handleRemoveToken(token.address)}
                  className="text-red-400 hover:text-red-300 text-xs font-bold"
                  data-testid={`button-remove-token-${token.address.slice(-6)}`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Swap Interface */}
      <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-2 border-blue-500/60 rounded-sm p-4 backdrop-blur-md space-y-4">
        <p className="text-xs font-bold text-blue-500">{'>'}  SWAP DIRECTO</p>

        {/* From Token Selection */}
        <div className="bg-black/30 p-3 rounded space-y-2">
          <label className="text-xs text-blue-600">Desde:</label>
          <select
            value={selectedToken}
            onChange={(e) => setSelectedToken(e.target.value)}
            className="w-full bg-black/50 border border-blue-500/30 rounded px-2 py-1.5 text-xs text-blue-300 focus:outline-none focus:border-blue-500"
            data-testid="select-from-token"
          >
            {allTokens.map((token) => (
              <option key={token.symbol} value={token.symbol}>
                {token.symbol} (${token.balance.toFixed(4)})
              </option>
            ))}
          </select>
        </div>

        {/* Amount Input */}
        <div className="bg-black/30 p-3 rounded space-y-2">
          <label className="text-xs text-blue-600">Cantidad:</label>
          <input
            type="number"
            placeholder="0.00"
            value={fromAmount}
            onChange={(e) => setFromAmount(e.target.value)}
            className="w-full bg-black/50 border border-blue-500/30 rounded px-2 py-1.5 text-xs text-blue-300 placeholder-blue-600 focus:outline-none focus:border-blue-500"
            data-testid="input-swap-amount"
          />
          <div className="flex justify-between text-xs">
            <span className="text-blue-600">Balance: {(allTokens.find(t => t.symbol === selectedToken)?.balance || 0).toFixed(4)}</span>
            <button
              onClick={() => setFromAmount(String(allTokens.find(t => t.symbol === selectedToken)?.balance || 0))}
              className="text-blue-400 hover:text-blue-300 font-bold"
              data-testid="button-max-amount"
            >
              MAX
            </button>
          </div>
        </div>

        {/* Estimated Output */}
        {toAmount && (
          <div className="bg-black/30 p-3 rounded border border-blue-500/30">
            <p className="text-xs text-blue-600 mb-1">Recibirás aproximadamente:</p>
            <p className="text-sm font-bold text-blue-300">{toAmount} USDC</p>
            <p className="text-xs text-blue-700 mt-1">Fee (0.3%): {(parseFloat(fromAmount) * 0.003).toFixed(6)} {selectedToken}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          {!showPreview ? (
            <Button
              onClick={handleSwapPreview}
              disabled={isLoading || !fromAmount}
              className="w-full bg-blue-600/90 hover:bg-blue-500 disabled:opacity-50 text-white border-0 text-xs font-bold h-10 rounded"
              data-testid="button-swap-preview"
            >
              {isLoading ? '⏳ PROCESANDO...' : '👁️ REVISAR SWAP'}
            </Button>
          ) : (
            <>
              <Button
                onClick={handleSwap}
                disabled={isLoading}
                className="w-full bg-green-600/90 hover:bg-green-500 disabled:opacity-50 text-white border-0 text-xs font-bold h-10 rounded"
                data-testid="button-confirm-swap"
              >
                {isLoading ? '⏳ SWAPPEANDO...' : '✓ CONFIRMAR SWAP'}
              </Button>
              <Button
                onClick={() => {
                  setShowPreview(false);
                  setToAmount('');
                }}
                disabled={isLoading}
                className="w-full bg-gray-600/90 hover:bg-gray-500 disabled:opacity-50 text-white border-0 text-xs font-bold h-10 rounded"
                data-testid="button-cancel-swap"
              >
                ✕ CANCELAR
              </Button>
            </>
          )}
        </div>
      </Card>

      {/* Quick Tips */}
      <Card className="bg-black/30 border border-cyan-500/30 rounded-sm p-3 space-y-2">
        <p className="text-xs font-bold text-cyan-500">💡 TIPS</p>
        <ul className="text-xs text-cyan-600 space-y-1">
          <li>• Siempre revisa el precio antes de confirmar</li>
          <li>• Fee de swap: 0.3% del monto enviado</li>
          <li>• Puedes agregar tokens ERC-20 personalizados</li>
          <li>• Los precios se actualizan en tiempo real</li>
        </ul>
      </Card>
    </div>
  );
};

export default TokenSwap;
