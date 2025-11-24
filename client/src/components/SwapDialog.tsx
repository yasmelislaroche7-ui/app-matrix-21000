import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AlertCircle, ArrowRightLeft, Loader2 } from "lucide-react";
import { useState } from "react";

interface SwapDialogProps {
  isOpen: boolean;
  onConfirm: (amount: string, fromToken: string, toToken: string) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  poolName: string;
  token0Symbol: string;
  token1Symbol: string;
}

export function SwapDialog({
  isOpen,
  onConfirm,
  onCancel,
  isLoading,
  poolName,
  token0Symbol,
  token1Symbol,
}: SwapDialogProps) {
  const [amount, setAmount] = useState("");
  const [fromToken, setFromToken] = useState(token0Symbol);
  const [toToken, setToToken] = useState(token1Symbol);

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

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md border-border/50 bg-card/90 backdrop-blur-sm">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-cyan-400" />
            Intercambiar Tokens
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {poolName} - Intercambia tokens al mejor precio
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* From Token */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">
              De: {fromToken}
            </label>
            <div className="relative">
              <Input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="bg-muted/40 border-border/30 text-sm h-10"
                data-testid="input-swap-amount"
              />
              <button
                onClick={() => setAmount("1")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-primary transition-colors"
                data-testid="button-swap-amount-max"
              >
                Max
              </button>
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSwapTokens}
              className="h-8 w-8 p-0 rounded-full bg-primary/20 hover:bg-primary/40"
              data-testid="button-swap-tokens"
              title="Cambiar tokens"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </Button>
          </div>

          {/* To Token */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">
              Para: {toToken}
            </label>
            <div className="relative">
              <Input
                type="number"
                placeholder="0.00"
                value={estimatedOutput}
                disabled
                className="bg-muted/40 border-border/30 text-sm h-10 text-muted-foreground"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                Estimado
              </span>
            </div>
          </div>

          {/* Price Info */}
          <Card className="p-3 bg-muted/40 border-border/30">
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Precio ({fromToken}/{toToken})</span>
                <span className="font-semibold text-foreground">2.45</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Comisión (1%)</span>
                <span className="font-semibold text-orange-400">{swapFee} {fromToken}</span>
              </div>
              <div className="border-t border-border/30 pt-2 flex items-center justify-between">
                <span className="text-muted-foreground">Recibirás</span>
                <span className="font-semibold text-emerald-400">{estimatedOutput} {toToken}</span>
              </div>
            </div>
          </Card>

          {/* Warning */}
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-yellow-600 dark:text-yellow-400">Deslizamiento Esperado</p>
              <p className="text-yellow-600/90 dark:text-yellow-400/80">
                El precio puede variar hasta un 0.5% durante la ejecución
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-4 gap-2">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="h-3 text-[6px]"
            data-testid="button-cancel-swap"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSwap}
            disabled={isLoading || !amount || parseFloat(amount) <= 0}
            className="h-3 text-[6px]"
            data-testid="button-confirm-swap"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-2 h-2 mr-1 animate-spin" />
                Intercambiando...
              </>
            ) : (
              <>
                <ArrowRightLeft className="w-2 h-2 mr-1" />
                Intercambiar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
