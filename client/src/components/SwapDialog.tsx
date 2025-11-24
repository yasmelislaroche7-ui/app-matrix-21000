import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, ArrowRightLeft, Loader2, TrendingUp, ChevronLeft } from "lucide-react";
import { useState, useEffect } from "react";

interface SwapDialogProps {
  isOpen: boolean;
  onConfirm: (amount: string, fromToken: string, toToken: string) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  availablePools?: Array<{ name: string; token0: string; token1: string }>;
}

const TOKENS = ["WLD", "USDC", "SUSHI"];
const DEFAULT_POOLS = [
  { name: "WLD/USDC", token0: "WLD", token1: "USDC" },
  { name: "SUSHI/WLD", token0: "SUSHI", token1: "WLD" },
  { name: "SUSHI/USDC", token0: "SUSHI", token1: "USDC" },
];

export function SwapDialog({
  isOpen,
  onConfirm,
  onCancel,
  isLoading,
  availablePools = DEFAULT_POOLS,
}: SwapDialogProps) {
  const [amount, setAmount] = useState("");
  const [fromToken, setFromToken] = useState("WLD");
  const [toToken, setToToken] = useState("USDC");
  const [selectedPool, setSelectedPool] = useState("WLD/USDC");
  const [slippage, setSlippage] = useState("0.5");
  const [priceImpact, setPriceImpact] = useState("0.12%");

  // Update selected pool when tokens change
  useEffect(() => {
    const pool = availablePools.find(
      p => (p.token0 === fromToken && p.token1 === toToken) ||
           (p.token0 === toToken && p.token1 === fromToken)
    );
    if (pool) {
      setSelectedPool(pool.name);
    }
  }, [fromToken, toToken, availablePools]);

  const handleSwap = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      return;
    }
    await onConfirm(amount, fromToken, toToken);
    setAmount("");
  };

  const handleSwapTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
  };

  const estimatedOutput = amount ? (parseFloat(amount) * 2.45).toFixed(4) : "0.00";
  const swapFee = amount ? (parseFloat(amount) * 0.01).toFixed(4) : "0.00";
  const netOutput = amount ? (parseFloat(estimatedOutput) - parseFloat(swapFee)).toFixed(4) : "0.00";

  return (
    <>
      {/* Floating Back Button - Always visible when swap is open */}
      {isOpen && (
        <div 
          onClick={onCancel}
          className="fixed inset-0 z-40"
          style={{ pointerEvents: 'none' }}
        />
      )}
      
      {isOpen && (
        <button
          onClick={onCancel}
          className="fixed top-6 left-6 z-50 flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-red-600 to-pink-600 text-white hover:from-red-700 hover:to-pink-700 transition-all duration-200 shadow-2xl hover:shadow-2xl hover:scale-125 font-bold"
          data-testid="button-swap-back-floating"
          title="Cerrar Swap"
        >
          <ChevronLeft className="w-8 h-8" strokeWidth={3} />
        </button>
      )}
      
      <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
        <DialogContent className="max-w-md border-border/50 bg-gradient-to-b from-card/95 to-card/85 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent text-center justify-center">
              <ArrowRightLeft className="w-5 h-5 text-cyan-400" />
              Intercambiar Tokens
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground text-center">
              Pool: {selectedPool} • Deslizamiento: {slippage}%
            </DialogDescription>
          </DialogHeader>

        <div className="space-y-4 py-2">
          {/* From Token */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">
                Enviar
              </label>
              <span className="text-xs text-muted-foreground">Balance: 1000.00</span>
            </div>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="bg-muted/40 border-border/30 text-base h-12 font-semibold"
                data-testid="input-swap-amount"
              />
              <Select value={fromToken} onValueChange={setFromToken}>
                <SelectTrigger className="w-24 bg-muted/40 border-border/30 h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/30">
                  {TOKENS.map((token) => (
                    <SelectItem key={token} value={token}>
                      {token}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAmount("100")}
                className="h-12 text-xs bg-primary/20 hover:bg-primary/30 border-primary/30"
                data-testid="button-swap-amount-max"
              >
                Max
              </Button>
            </div>
          </div>

          {/* Swap Arrow */}
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSwapTokens}
              className="h-9 w-9 p-0 rounded-full bg-gradient-to-br from-cyan-500/30 to-blue-500/30 hover:from-cyan-500/50 hover:to-blue-500/50 border border-cyan-500/30 transition-all duration-200"
              data-testid="button-swap-tokens"
              title="Cambiar direccion"
            >
              <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
            </Button>
          </div>

          {/* To Token */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">
                Recibir
              </label>
              <span className="text-xs text-emerald-400 font-semibold">≈ {estimatedOutput}</span>
            </div>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="0.00"
                value={estimatedOutput}
                disabled
                className="bg-muted/40 border-border/30 text-base h-12 font-semibold text-muted-foreground"
              />
              <Select value={toToken} onValueChange={setToToken}>
                <SelectTrigger className="w-24 bg-muted/40 border-border/30 h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/30">
                  {TOKENS.map((token) => (
                    <SelectItem key={token} value={token}>
                      {token}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
          </div>

          {/* Swap Details */}
          <Card className="p-3 bg-muted/30 border-border/30 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Precio</span>
              <span className="font-semibold text-foreground">1 {fromToken} = 2.45 {toToken}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Impacto de Precio</span>
              <span className="font-semibold text-yellow-400">{priceImpact}</span>
            </div>
            <div className="border-t border-border/30 pt-2 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Comisión (1%)</span>
              <span className="font-semibold text-orange-400">{swapFee} {fromToken}</span>
            </div>
            <div className="border-t border-border/30 pt-2 flex items-center justify-between text-xs font-semibold">
              <span className="text-foreground">Total a Recibir</span>
              <span className="text-emerald-400 text-sm">{netOutput} {toToken}</span>
            </div>
          </Card>

          {/* Slippage Settings */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">
              Tolerancia de Deslizamiento
            </label>
            <div className="flex gap-2">
              {["0.1", "0.5", "1.0"].map((value) => (
                <Button
                  key={value}
                  variant={slippage === value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSlippage(value)}
                  className="flex-1 text-xs"
                  data-testid={`button-slippage-${value}`}
                >
                  {value}%
                </Button>
              ))}
            </div>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-yellow-600 dark:text-yellow-400">Verificar transacción</p>
              <p className="text-yellow-600/90 dark:text-yellow-400/80">
                Revisa el precio y la comisión antes de confirmar
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-4 gap-2">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="h-10 text-sm"
            data-testid="button-cancel-swap"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSwap}
            disabled={isLoading || !amount || parseFloat(amount) <= 0}
            className="h-10 text-sm bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
            data-testid="button-confirm-swap"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                <ArrowRightLeft className="w-4 h-4 mr-2" />
                Intercambiar Ahora
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
