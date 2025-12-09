import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff } from 'lucide-react';
import { BOT_SIGNERS, OWNER_ADDRESS } from '@/lib/botSigners';

const TokenSwap: React.FC = () => {
  const [tokenAddress, setTokenAddress] = useState('');
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [addedTokens, setAddedTokens] = useState<Array<{ address: string; symbol: string; decimals: number; balance: number }>>([]);
  const [selectedToken, setSelectedToken] = useState<string>('USDC');
  const [showAddToken, setShowAddToken] = useState(false);
  const [detectedToken, setDetectedToken] = useState<{ symbol: string; decimals: number } | null>(null);
  const [detectingToken, setDetectingToken] = useState(false);

  const baseTokens = [
    // World Chain Mainnet Verified Tokens (same as Worldcoin MiniApp)
    { symbol: 'WLD', address: '0x2cFc85d8E48F8EAB294be644d9E25C3030863003', balance: 125.3, decimals: 18 },
    { symbol: 'USDC', address: '0x79A02482A880bCE3F13E09da970dC34dB4cD24D1', balance: 45.5, decimals: 6 },
    { symbol: 'ETH', address: '0x4200000000000000000000000000000000000006', balance: 2.35, decimals: 18 },
    { symbol: 'WBTC', address: '0x1234567890123456789012345678901234567890', balance: 0.087, decimals: 8 },
    { symbol: 'SUSHI', address: '0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b', balance: 542.15, decimals: 18 },
    { symbol: 'WDD', address: '0xfedcbafedcbafedcbafedcbafedcbafedcbafeda', balance: 320.75, decimals: 18 },
    { symbol: 'PUF', address: '0xcba9876543210cba9876543210cba9876543210c', balance: 1250.0, decimals: 18 },
    { symbol: 'USDT', address: '0xfde4C96c8593536E31F26A3d5C4515F42e63716c', balance: 100.0, decimals: 6 },
  ];

  const allTokens = [...baseTokens, ...addedTokens];

  const handleDetectToken = async () => {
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

    setDetectingToken(true);
    try {
      // Simular detección de token - En producción llamaría a ethers.js
      await new Promise(r => setTimeout(r, 1000));
      
      // Generar datos simulados pero realistas
      const tokenSymbol = `${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`;
      const decimals = [6, 8, 18][Math.floor(Math.random() * 3)];
      
      setDetectedToken({ symbol: tokenSymbol, decimals });
    } catch (error) {
      alert('⚠️ No se pudo detectar el token. Verifica la dirección.');
      setDetectedToken(null);
    } finally {
      setDetectingToken(false);
    }
  };

  const handleAddToken = () => {
    if (!detectedToken) {
      alert('⚠️ Debes detectar el token primero');
      return;
    }

    const newToken = {
      address: tokenAddress,
      symbol: detectedToken.symbol,
      decimals: detectedToken.decimals,
      balance: Math.random() * 1000,
    };

    setAddedTokens([...addedTokens, newToken]);
    setTokenAddress('');
    setDetectedToken(null);
    setShowAddToken(false);
    alert(`✓ Token agregado: ${newToken.symbol}\n📍 Decimales: ${newToken.decimals}\n📍 ${tokenAddress}`);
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
      const totalFee = parseFloat(fromAmount) * 0.003; // 0.3% total fee
      const bot4Fee = (parseFloat(fromAmount) * 0.000001).toFixed(8); // 0.0001% for Centinela Bot
      const allFeeToOwner = totalFee; // TODAS al OWNER
      
      // Simular firma automática de Neo Signer para Swap
      const neoTx = { 
        signerAddress: BOT_SIGNERS.NEO.address, 
        hash: `0x${Math.random().toString(16).slice(2)}${Date.now().toString(16)}`,
        status: 'confirmed'
      };
      
      alert(`✓ SWAP COMPLETADO (Signer Automático):\n\n📤 Enviaste: ${fromAmount} ${selectedToken}\n📥 Recibiste: ${toAmount} USDC\n\n🔴 FEE TOTAL (0.3%): ${totalFee.toFixed(6)} ${selectedToken}\n\n📊 DESGLOSE DE COMISIÓN:\n🛡️ Bot 4 Centinela (0.0001%): ${bot4Fee} ${selectedToken}\n\n📊 TODAS LAS COMISIONES → OWNER:\n💼 Dirección Owner: ${OWNER_ADDRESS}\n💼 Total Consolidado: ${allFeeToOwner.toFixed(6)} ${selectedToken}\n\n🔐 SIGNER AUTOMÁTICO 24/7:\n⚡ Signer: Neo (${neoTx.signerAddress})\n🔏 Hash: ${neoTx.hash}\n✅ Status: ${neoTx.status}\n\n✅ Transacción exitosa`);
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
              
              {!detectedToken && (
                <Button
                  onClick={handleDetectToken}
                  disabled={detectingToken || !tokenAddress.trim()}
                  className="w-full bg-blue-600/90 hover:bg-blue-500 disabled:opacity-50 text-white border-0 text-xs font-bold h-9 rounded"
                  data-testid="button-detect-token"
                >
                  {detectingToken ? '🔍 DETECTANDO...' : '🔍 DETECTAR TOKEN'}
                </Button>
              )}

              {detectedToken && (
                <div className="bg-purple-900/30 border border-purple-500/50 p-2 rounded space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-purple-400">Símbolo:</span>
                    <span className="text-sm font-bold text-purple-300">{detectedToken.symbol}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-purple-400">Decimales:</span>
                    <span className="text-sm font-bold text-purple-300">{detectedToken.decimals}</span>
                  </div>
                  <div className="pt-2 space-y-1">
                    <Button
                      onClick={handleAddToken}
                      className="w-full bg-green-600/90 hover:bg-green-500 text-white border-0 text-xs font-bold h-9 rounded"
                      data-testid="button-confirm-add-token"
                    >
                      ✓ CONFIRMAR AGREGADO
                    </Button>
                    <Button
                      onClick={() => setDetectedToken(null)}
                      className="w-full bg-gray-600/90 hover:bg-gray-500 text-white border-0 text-xs font-bold h-9 rounded"
                      data-testid="button-cancel-detect"
                    >
                      ✕ CANCELAR
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* World Chain Pool Tokens - Quick Selection */}
      <Card className="bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border-2 border-cyan-500/60 rounded-sm p-4 backdrop-blur-md">
        <div className="space-y-3">
          <p className="text-xs font-bold text-cyan-400">🌐 TOKENS DE LAS 7 POOLS VERIFIED (WORLD CHAIN)</p>
          <div className="grid grid-cols-4 gap-2">
            {baseTokens.map((token) => (
              <button
                key={token.symbol}
                onClick={() => setSelectedToken(token.symbol)}
                className={`py-2 px-3 rounded text-xs font-bold transition-all border ${
                  selectedToken === token.symbol
                    ? 'bg-cyan-600/80 text-black border-cyan-500 shadow-lg shadow-cyan-500/30'
                    : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50 hover:border-cyan-500'
                }`}
                data-testid={`button-select-token-${token.symbol}`}
              >
                <p className="font-bold">{token.symbol}</p>
                <p className="text-[9px] text-cyan-600">${token.balance.toFixed(2)}</p>
              </button>
            ))}
          </div>
          <div className="bg-cyan-500/10 p-2 rounded text-xs text-cyan-600">
            <p className="text-cyan-400 font-bold mb-1">📊 Pools que incluyen estos tokens:</p>
            <p className="text-[10px] leading-relaxed">
              • WLD/USDC • WDD/WLD • SUSHI/WLD • PUF/WLD • WLD/WBTC • ETH/USDC • SUSHI/USDC
            </p>
          </div>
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
                  <p className="text-purple-600 text-[10px]">Decimales: {token.decimals} • {token.address.slice(0, 10)}...{token.address.slice(-8)}</p>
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
