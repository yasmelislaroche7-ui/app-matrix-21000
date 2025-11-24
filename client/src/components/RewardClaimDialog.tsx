import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertCircle, Gift, Loader2, CheckCircle2 } from "lucide-react";

interface RewardClaimDialogProps {
  isOpen: boolean;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  poolName: string;
  token0Symbol: string;
  token1Symbol: string;
  rewardToken0: string;
  rewardToken1: string;
  totalReward: string;
}

export function RewardClaimDialog({
  isOpen,
  onConfirm,
  onCancel,
  isLoading,
  poolName,
  token0Symbol,
  token1Symbol,
  rewardToken0,
  rewardToken1,
  totalReward,
}: RewardClaimDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md border-border/50 bg-card/90 backdrop-blur-sm">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Gift className="w-5 h-5 text-amber-400" />
            Reclamar Recompensas
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Retira las comisiones ganadas de tu posición
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Pool Info */}
          <Card className="p-3 bg-muted/40 border-border/30">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Pool</p>
            <p className="text-sm font-semibold">{poolName}</p>
          </Card>

          {/* Token 0 Reward */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">Recompensas por Token</p>
            <div className="grid grid-cols-2 gap-2">
              <Card className="p-3 bg-blue-500/10 border-blue-500/20">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{token0Symbol}</p>
                    <p className="text-sm font-bold text-blue-400">{rewardToken0}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-blue-400" />
                </div>
              </Card>

              {/* Token 1 Reward */}
              <Card className="p-3 bg-purple-500/10 border-purple-500/20">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{token1Symbol}</p>
                    <p className="text-sm font-bold text-purple-400">{rewardToken1}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-purple-400" />
                </div>
              </Card>
            </div>
          </div>

          {/* Total Reward */}
          <Card className="p-3 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Valor Total Estimado</span>
              <span className="text-lg font-bold text-amber-400">${totalReward}</span>
            </div>
          </Card>

          {/* Details */}
          <div className="space-y-2 pt-2 border-t border-border/30">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Comisión a Aplicar (2%)</span>
              <span className="text-orange-400 font-semibold">${(parseFloat(totalReward) * 0.02).toFixed(4)}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">A Recibir Neto</span>
              <span className="text-emerald-400 font-semibold">${(parseFloat(totalReward) * 0.98).toFixed(4)}</span>
            </div>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-yellow-600 dark:text-yellow-400">Retiro de Comisiones</p>
              <p className="text-yellow-600/90 dark:text-yellow-400/80">
                Los fondos se transferirán a tu wallet en aproximadamente 1-2 bloques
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
            data-testid="button-cancel-claim"
          >
            Cancelar
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className="h-3 text-[6px]"
            data-testid="button-confirm-claim"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-2 h-2 mr-1 animate-spin" />
                Reclamando...
              </>
            ) : (
              <>
                <Gift className="w-2 h-2 mr-1" />
                Reclamar Recompensas
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
