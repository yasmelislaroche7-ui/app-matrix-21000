import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import WorldIDAuth from '@/components/WorldIDAuth';

const Welcome: React.FC = () => {
  const [hasVerifiedWorldID, setHasVerifiedWorldID] = useState(false);
  const [userAccessed, setUserAccessed] = useState(false);

  const handleWorldIDVerification = (verified: boolean, worldId?: string) => {
    if (verified) {
      setHasVerifiedWorldID(true);
      localStorage.setItem('worldIDVerified', 'true');
      localStorage.setItem('worldID', worldId || '');
    }
  };

  const handleAccessWithoutVerification = () => {
    localStorage.setItem('appAccessed', 'true');
    setUserAccessed(true);
  };

  if (userAccessed) {
    return (
      <div className="space-y-6 relative z-10">
        <div className="border-b border-green-500/40 pb-4">
          <h1 className="text-xs font-bold tracking-widest text-green-500">{'>'}  BIENVENIDO A NEURAL TRADING NETWORK V3.0</h1>
          <p className="text-xs text-green-700 mt-2">{'>'}  MATRIX AGENTS | WORLDCOIN MINIAPP</p>
        </div>

        <Card className="bg-gradient-to-br from-green-500/20 to-cyan-500/20 border-2 border-green-500/60 rounded-sm p-4 backdrop-blur-md space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🤖</span>
            <div>
              <p className="text-xs font-bold text-green-400">ACCESO PERMITIDO</p>
              <p className="text-xs text-green-600">Accediste a la aplicación exitosamente</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-green-500/10 p-3 rounded">
              <p className="text-green-700">Status World ID</p>
              <p className="text-green-400 font-bold">{hasVerifiedWorldID ? '✓ Verificado' : '○ No verificado'}</p>
            </div>
            <div className="bg-blue-500/10 p-3 rounded">
              <p className="text-blue-700">Acceso MiniApp</p>
              <p className="text-blue-400 font-bold">✓ Activo</p>
            </div>
          </div>

          <p className="text-xs text-green-600 border-t border-green-500/30 pt-3">
            🌐 Estás usando la aplicación como MiniApp de Worldcoin. 
            {!hasVerifiedWorldID && ' Puedes verificar tu World ID para acceso premium en cualquier momento.'}
          </p>

          <Link href="/bots">
            <Button className="w-full bg-cyan-600/80 hover:bg-cyan-500 text-white border-0 text-xs font-bold h-10 rounded" data-testid="button-go-to-bots">
              🚀 IR A BOTS IA
            </Button>
          </Link>
        </Card>

        {!hasVerifiedWorldID && (
          <Card className="bg-blue-500/10 border border-blue-500/40 rounded-sm p-4">
            <p className="text-xs font-bold text-blue-400 mb-3">💡 RECOMENDACIÓN</p>
            <p className="text-xs text-blue-600 mb-3">
              Verifica tu World ID para desbloquear funciones premium, mayores límites de transacción y recompensas WLD adicionales.
            </p>
            <Link href="/profile">
              <Button className="w-full bg-blue-600/80 hover:bg-blue-500 text-white border-0 text-xs font-bold h-9 rounded" data-testid="button-verify-world-id">
                🌍 VERIFICAR WORLD ID
              </Button>
            </Link>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 relative z-10 min-h-screen flex flex-col justify-center">
      {/* Header */}
      <div className="border-b border-green-500/40 pb-4 text-center">
        <h1 className="text-sm font-bold tracking-widest text-green-500 mb-2">{'>'}  NEURAL TRADING NETWORK V3.0</h1>
        <p className="text-xs text-green-700">{'>'}  POWERED BY WORLDCOIN • MATRIX AGENTS • AI TRADING</p>
      </div>

      {/* Welcome Card */}
      <Card className="bg-gradient-to-br from-cyan-500/20 to-green-500/20 border-2 border-cyan-500/60 rounded-sm p-6 backdrop-blur-md space-y-4">
        <div className="text-center space-y-3">
          <span className="text-5xl block">🌍</span>
          <h2 className="text-sm font-bold text-cyan-400">BIENVENIDO A WORLDCOIN MINIAPP</h2>
          <p className="text-xs text-cyan-600">
            Sistema automático de trading con IA para Uniswap V3 en World Chain
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="bg-cyan-500/10 p-2 rounded text-center">
            <p className="text-cyan-700 font-bold">🤖</p>
            <p className="text-cyan-600 text-[10px] mt-1">4 Bots IA</p>
          </div>
          <div className="bg-purple-500/10 p-2 rounded text-center">
            <p className="text-purple-700 font-bold">💧</p>
            <p className="text-purple-600 text-[10px] mt-1">7 Pools</p>
          </div>
          <div className="bg-yellow-500/10 p-2 rounded text-center">
            <p className="text-yellow-700 font-bold">💰</p>
            <p className="text-yellow-600 text-[10px] mt-1">Rewards WLD</p>
          </div>
        </div>
      </Card>

      {/* World ID Verification Section */}
      <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-2 border-purple-500/60 rounded-sm p-4 backdrop-blur-md">
        <p className="text-xs font-bold text-purple-400 mb-3">🔐 VERIFICACIÓN WORLDCOIN</p>
        <WorldIDAuth onVerificationComplete={handleWorldIDVerification} />
      </Card>

      {/* Features */}
      <Card className="bg-black/30 border border-cyan-500/40 rounded-sm p-4 space-y-3">
        <p className="text-xs font-bold text-cyan-400">✨ CARACTERÍSTICAS</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex gap-2">
            <span className="text-green-400">✓</span>
            <p className="text-cyan-600">Trading Automatizado</p>
          </div>
          <div className="flex gap-2">
            <span className="text-green-400">✓</span>
            <p className="text-cyan-600">Modo Safe/Volatil</p>
          </div>
          <div className="flex gap-2">
            <span className="text-green-400">✓</span>
            <p className="text-cyan-600">Arbitrage Service</p>
          </div>
          <div className="flex gap-2">
            <span className="text-green-400">✓</span>
            <p className="text-cyan-600">Rewards Automáticas</p>
          </div>
          <div className="flex gap-2">
            <span className="text-green-400">✓</span>
            <p className="text-cyan-600">Smart Token Swap</p>
          </div>
          <div className="flex gap-2">
            <span className="text-green-400">✓</span>
            <p className="text-cyan-600">World Chain Only</p>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="space-y-2">
        <Button
          onClick={handleAccessWithoutVerification}
          className="w-full bg-cyan-600/80 hover:bg-cyan-500 text-white border-0 text-xs font-bold h-11 rounded"
          data-testid="button-access-app"
        >
          → ACCEDER A LA APLICACIÓN
        </Button>
        
        <div className="text-center">
          <p className="text-xs text-cyan-600">
            <span className="text-green-400">ℹ️</span> Puedes acceder sin World ID y verificar después
          </p>
        </div>
      </div>

      {/* Footer Info */}
      <Card className="bg-blue-500/10 border border-blue-500/40 rounded-sm p-3">
        <p className="text-xs text-blue-600">
          <span className="font-bold">🌐 MiniApp Info:</span> Esta es una aplicación de Worldcoin. 
          World ID es opcional para acceso basic, requerido para funciones premium.
        </p>
      </Card>
    </div>
  );
};

export default Welcome;
