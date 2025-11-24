import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface TransactionConfirmationDialogProps {
  isOpen: boolean;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  transactionDetails: {
    token0: string;
    token1: string;
    amount0: string;
    amount1: string;
    minPrice: string;
    maxPrice: string;
    totalValue: string;
    fee0: string;
    fee1: string;
    poolName: string;
  };
}

export function TransactionConfirmationDialog({
  isOpen,
  onConfirm,
  onCancel,
  isLoading,
  transactionDetails,
}: TransactionConfirmationDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md border-border/50 bg-card/90 backdrop-blur-sm">
        <DialogHeader>
          <DialogTitle className="text-xl">Revisar Transacción</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Confirma los detalles antes de ejecutar en blockchain
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Pool Info */}
          <Card className="p-3 bg-muted/40 border-border/30">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Pool</p>
            <p className="text-sm font-semibold">{transactionDetails.poolName}</p>
          </Card>

          {/* Amounts */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold mb-2">Montos a Depositar</p>
            <div className="grid grid-cols-2 gap-2">
              <Card className="p-2.5 bg-blue-500/10 border-blue-500/20">
                <p className="text-xs text-muted-foreground mb-1">{transactionDetails.token0}</p>
                <p className="text-sm font-bold text-blue-400">{transactionDetails.amount0}</p>
              </Card>
              <Card className="p-2.5 bg-purple-500/10 border-purple-500/20">
                <p className="text-xs text-muted-foreground mb-1">{transactionDetails.token1}</p>
                <p className="text-sm font-bold text-purple-400">{transactionDetails.amount1}</p>
              </Card>
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold mb-2">Rango de Precios</p>
            <div className="grid grid-cols-2 gap-2">
              <Card className="p-2.5 bg-emerald-500/10 border-emerald-500/20">
                <p className="text-xs text-muted-foreground mb-1">Mín</p>
                <p className="text-sm font-bold text-emerald-400">${transactionDetails.minPrice}</p>
              </Card>
              <Card className="p-2.5 bg-cyan-500/10 border-cyan-500/20">
                <p className="text-xs text-muted-foreground mb-1">Máx</p>
                <p className="text-sm font-bold text-cyan-400">${transactionDetails.maxPrice}</p>
              </Card>
            </div>
          </div>

          {/* Total Value */}
          <Card className="p-3 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Valor Total</span>
              <span className="text-lg font-bold text-primary">${transactionDetails.totalValue}</span>
            </div>
          </Card>

          {/* Fees */}
          <div className="space-y-1 pt-2 border-t border-border/30">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold mb-2">Comisiones</p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Comisión Pool (Uniswap)</span>
              <span className="text-orange-400 font-semibold">0.05%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Comisión Depósito</span>
              <span className="text-amber-400 font-semibold">1.00%</span>
            </div>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-yellow-600 dark:text-yellow-400">Acción Irreversible</p>
              <p className="text-yellow-600/90 dark:text-yellow-400/80">Una vez confirmada, la transacción se ejecutará en blockchain</p>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-4 gap-2">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="h-3 text-[6px]"
            data-testid="button-cancel-transaction"
          >
            Cancelar
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className="h-3 text-[6px]"
            data-testid="button-confirm-transaction"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-2 h-2 mr-1 animate-spin" />
                Ejecutando...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-2 h-2 mr-1" />
                Confirmar Transacción
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
