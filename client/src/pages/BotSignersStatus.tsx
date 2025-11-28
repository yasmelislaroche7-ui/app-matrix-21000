import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BOT_SIGNERS, OWNER_ADDRESS } from '@/lib/botSigners';

const BotSignersStatus: React.FC = () => {
  return (
    <div className="space-y-6 relative z-10">
      {/* Exit Button */}
      <Link href="/bots">
        <Button className="bg-red-600 hover:bg-red-700 text-white border-0 text-xs font-bold h-8 rounded px-3" data-testid="button-exit">
          ✕ SALIR
        </Button>
      </Link>

      {/* Header */}
      <div className="border-b border-purple-500/40 pb-4">
        <h1 className="text-xs font-bold tracking-widest text-purple-500">{'>'}  SIGNERS AUTOMÁTICOS 24/7 | BOT OPERADORES</h1>
        <p className="text-xs text-purple-700 mt-2">{'>'}  Los 4 bots firman automáticamente transacciones sin multisig</p>
      </div>

      {/* Owner Address */}
      <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/60 rounded-sm p-4 backdrop-blur-md">
        <div className="space-y-2">
          <p className="text-xs text-yellow-500 font-bold">👤 DIRECCIÓN DEL OWNER (Destino de Todas las Comisiones)</p>
          <div className="bg-black/30 border border-yellow-500/30 rounded px-3 py-2 break-all">
            <p className="text-xs text-yellow-400 font-mono">{OWNER_ADDRESS}</p>
          </div>
          <p className="text-xs text-yellow-600 mt-2">💰 TODAS las comisiones de depósitos, retiros, recompensas y swaps van a esta dirección</p>
        </div>
      </Card>

      {/* Signers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {Object.entries(BOT_SIGNERS).map(([key, signer]) => (
          <Card key={key} className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 border-2 border-purple-500/60 rounded-sm p-4 backdrop-blur-md">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-purple-500 font-bold">{signer.emoji} {signer.name} - SIGNER ACTIVO</p>
                  <p className="text-xs text-purple-600 mt-1">{signer.role}</p>
                </div>
                <div className="text-lg animate-pulse">🟢</div>
              </div>

              <div className="bg-black/30 border border-purple-500/30 rounded px-2 py-1.5 space-y-1">
                <p className="text-xs text-purple-700">Dirección Signer:</p>
                <p className="text-xs text-purple-400 font-mono break-all">{signer.address}</p>
              </div>

              <div className="space-y-1 text-xs text-purple-600">
                <p>📋 {signer.description}</p>
                <p className="text-purple-400">⏱️ Disponible: 24/7</p>
                <p className="text-purple-400">🔐 Modo: Signing Automático</p>
                <p className="text-purple-400">✅ Multisig: Deshabilitado</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Automation Info */}
      <Card className="bg-cyan-500/10 border-cyan-500/50 border rounded-sm p-4 backdrop-blur-md">
        <h2 className="text-xs font-bold text-cyan-400 mb-3">{'>'}  🤖 AUTOMATIZACIÓN 24/7</h2>
        <div className="space-y-2 text-xs text-cyan-600">
          <p>✅ <span className="text-cyan-400 font-bold">Depósitos:</span> Firmados por Neo - Comisión al Owner</p>
          <p>✅ <span className="text-cyan-400 font-bold">Retiros:</span> Firmados por Trinity - Comisión al Owner</p>
          <p>✅ <span className="text-cyan-400 font-bold">Recompensas:</span> Firmados por Morpheo - Comisión al Owner</p>
          <p>✅ <span className="text-cyan-400 font-bold">Swaps:</span> Firmados por Neo - Comisión al Owner</p>
          <p>✅ <span className="text-cyan-400 font-bold">Recompensas Bot 4:</span> Firmados por Centinela - Comisión al Owner</p>
        </div>
      </Card>

      {/* Commission Consolidation */}
      <Card className="bg-emerald-500/10 border-emerald-500/50 border rounded-sm p-4 backdrop-blur-md">
        <h2 className="text-xs font-bold text-emerald-400 mb-3">{'>'}  💼 CONSOLIDACIÓN DE COMISIONES</h2>
        <div className="space-y-2 text-xs text-emerald-600">
          <p><span className="text-emerald-400 font-bold">Estructura:</span> Descentralizada pero Centralizada</p>
          <p>• 4 Signers independientes (Neo, Trinity, Morpheo, Centinela)</p>
          <p>• Todas las comisiones se envían automáticamente a 1 dirección</p>
          <p>• Sin Multisig requerido - cada signer actúa independientemente</p>
          <p className="mt-3 text-emerald-400">🎯 <span className="font-bold">Resultado Final:</span> Centralización de ganancias sin comprometer seguridad</p>
        </div>
      </Card>

      {/* Status Badge */}
      <div className="text-center py-6">
        <div className="inline-block">
          <div className="text-4xl mb-2">✅</div>
          <p className="text-xs text-emerald-400 font-bold">TODOS LOS SIGNERS OPERACIONALES</p>
          <p className="text-xs text-emerald-600 mt-1">Sistema de automatización 24/7 activo</p>
        </div>
      </div>
    </div>
  );
};

export default BotSignersStatus;
