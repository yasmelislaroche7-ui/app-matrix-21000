import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface WorldIDAuthProps {
  onVerificationComplete?: (verified: boolean, worldId?: string) => void;
}

export const WorldIDAuth: React.FC<WorldIDAuthProps> = ({ onVerificationComplete }) => {
  const [isVerified, setIsVerified] = useState(false);
  const [worldId, setWorldId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showVerification, setShowVerification] = useState(false);

  const handleWorldIDVerification = async () => {
    setIsLoading(true);
    try {
      // Simulación de verificación World ID
      await new Promise(r => setTimeout(r, 1500));
      
      // Generar un World ID simulado
      const simulatedWorldId = `0x${Math.random().toString(16).substring(2)}`;
      
      setIsVerified(true);
      setWorldId(simulatedWorldId);
      onVerificationComplete?.(true, simulatedWorldId);
      
      alert(`✓ World ID Verificado:\n${simulatedWorldId}`);
    } catch (error) {
      console.error('Error en verificación:', error);
      alert('⚠️ Error en la verificación de World ID');
    } finally {
      setIsLoading(false);
      setShowVerification(false);
    }
  };

  const handleSkipVerification = () => {
    setIsVerified(false);
    setWorldId(null);
    onVerificationComplete?.(false);
    setShowVerification(false);
  };

  return (
    <div className="space-y-3">
      {!isVerified ? (
        <>
          {!showVerification ? (
            <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-2 border-blue-500/60 rounded-sm p-3 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-2">
                  <span className="text-xl">🌍</span>
                  <div>
                    <p className="text-xs font-bold text-blue-400">WORLD ID VERIFICATION</p>
                    <p className="text-xs text-blue-600 mt-1">Verifica tu identidad con Worldcoin (opcional)</p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowVerification(true)}
                  className="bg-blue-600/80 hover:bg-blue-500 text-white border-0 text-xs font-bold h-8 px-3 rounded whitespace-nowrap"
                  data-testid="button-verify-world-id"
                >
                  🌐 VERIFICAR
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-2 border-purple-500/60 rounded-sm p-4 backdrop-blur-md space-y-3">
              <div className="space-y-2">
                <p className="text-xs font-bold text-purple-400">🔐 VERIFICACIÓN WORLD ID</p>
                <p className="text-xs text-purple-600">
                  Accede a funciones premium y mayor límite de transacciones verificando tu identidad.
                </p>
                
                <div className="bg-purple-900/30 border border-purple-500/50 p-3 rounded space-y-2 text-xs">
                  <p className="text-purple-400 font-bold">Beneficios de la verificación:</p>
                  <ul className="text-purple-600 space-y-1">
                    <li>✓ Acceso a modo Premium ilimitado</li>
                    <li>✓ Límites de transacción aumentados</li>
                    <li>✓ Recompensas WLD adicionales</li>
                    <li>✓ Prioridad en distribución de arbitrage</li>
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={handleWorldIDVerification}
                  disabled={isLoading}
                  className="bg-cyan-600/90 hover:bg-cyan-500 disabled:opacity-50 text-white border-0 text-xs font-bold h-9 rounded"
                  data-testid="button-confirm-verification"
                >
                  {isLoading ? '⏳ VERIFICANDO...' : '✓ VERIFICAR AHORA'}
                </Button>
                <Button
                  onClick={handleSkipVerification}
                  className="bg-gray-600/80 hover:bg-gray-500 text-white border-0 text-xs font-bold h-9 rounded"
                  data-testid="button-skip-verification"
                >
                  ⊗ SALTAR
                </Button>
              </div>
            </Card>
          )}
        </>
      ) : (
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-2 border-green-500/60 rounded-sm p-3 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">✓</span>
              <div>
                <p className="text-xs font-bold text-green-400">WORLD ID VERIFICADO</p>
                <p className="text-xs text-green-600 font-mono">{worldId?.substring(0, 16)}...</p>
              </div>
            </div>
            <Badge className="bg-green-500/20 text-green-400 border-green-500/40 border">
              ✓ VERIFIED
            </Badge>
          </div>
        </Card>
      )}
    </div>
  );
};

export default WorldIDAuth;
