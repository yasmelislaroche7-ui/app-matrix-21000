import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Shield, Pause, Play } from "lucide-react";
import { toast } from "sonner";

const OWNER_WALLET = "0xf64631733443d6d3c637fef03de7e24088daf12c";

export default function EmergencyControl() {
  const [userWallet, setUserWallet] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [refundWallet, setRefundWallet] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    const wallet = localStorage.getItem("userWallet");
    setUserWallet(wallet);
    setIsOwner(wallet?.toLowerCase() === OWNER_WALLET.toLowerCase());
  }, []);

  const { data: contractStatus } = useQuery({
    queryKey: ["contract-status"],
    queryFn: async () => {
      const res = await fetch("/api/contract-status");
      if (!res.ok) throw new Error("Failed to fetch status");
      return res.json();
    },
  });

  const pauseMutation = useMutation({
    mutationFn: async () => {
      if (!isOwner) throw new Error("Only owner can pause");
      const res = await fetch("/api/contract/pause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress: userWallet }),
      });
      if (!res.ok) throw new Error("Pause failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Contrato pausado");
      queryClient.invalidateQueries({ queryKey: ["contract-status"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Error al pausar");
    },
  });

  const resumeMutation = useMutation({
    mutationFn: async () => {
      if (!isOwner) throw new Error("Only owner can resume");
      const res = await fetch("/api/contract/unpause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress: userWallet }),
      });
      if (!res.ok) throw new Error("Resume failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Contrato reanudado");
      queryClient.invalidateQueries({ queryKey: ["contract-status"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Error al reanudar");
    },
  });

  const emergencyRefundMutation = useMutation({
    mutationFn: async () => {
      if (!isOwner) throw new Error("Only owner can trigger refunds");
      if (!refundWallet.trim()) throw new Error("Wallet address required");
      
      const res = await fetch("/api/emergency/initiate-refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerWallet: userWallet,
          targetWallet: refundWallet,
          reason: "Manual emergency refund by owner",
        }),
      });
      if (!res.ok) throw new Error("Refund failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Reembolso de emergencia iniciado");
      setRefundWallet("");
      queryClient.invalidateQueries({ queryKey: ["contract-status"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Error en reembolso");
    },
  });

  if (!isOwner) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">Control de Emergencia</h1>
          <p className="text-muted-foreground text-lg">Solo el propietario puede acceder a esta sección</p>
        </div>

        <Alert className="border-red-500/30 bg-red-500/10 rounded-xl">
          <AlertTriangle className="h-5 w-5 text-red-500" />
          <AlertDescription className="text-red-500 text-base font-medium ml-2">
            No tienes permisos para acceder a esta sección. Solo el propietario del contrato puede usar estas funciones.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Control de Emergencia</h1>
        <p className="text-muted-foreground text-lg">Funciones avanzadas de administración (Solo propietario)</p>
      </div>

      <Alert className="border-yellow-600/50 bg-yellow-600/5">
        <AlertTriangle className="h-4 w-4 text-yellow-600" />
        <AlertDescription className="text-yellow-600">
          Estas funciones solo deben usarse en situaciones de emergencia. Procede con cuidado.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-owner-status">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Estado del Propietario
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="default" className="bg-green-600">
              Autorizado
            </Badge>
            <p className="text-xs text-muted-foreground mt-2 truncate">{userWallet}</p>
          </CardContent>
        </Card>

        <Card data-testid="card-contract-status">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Estado del Contrato</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge
              variant={contractStatus?.isPaused ? "destructive" : "default"}
              className={contractStatus?.isPaused ? "bg-red-600" : "bg-green-600"}
              data-testid={`badge-contract-${contractStatus?.isPaused ? "paused" : "active"}`}
            >
              {contractStatus?.isPaused ? "PAUSADO" : "ACTIVO"}
            </Badge>
          </CardContent>
        </Card>

        <Card data-testid="card-paused-count">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Pausados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{contractStatus?.pausedCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Sin acceso temporal</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Pause className="w-5 h-5" />
            Control de Contrato
          </CardTitle>
          <CardDescription>Pausar o reanudar toda la plataforma</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Button
              onClick={() => pauseMutation.mutate()}
              disabled={pauseMutation.isPending || contractStatus?.isPaused}
              variant="destructive"
              className="flex-1"
              data-testid="button-pause-contract"
            >
              <Pause className="w-4 h-4 mr-2" />
              {pauseMutation.isPending ? "Pausando..." : "Pausar Contrato"}
            </Button>
            <Button
              onClick={() => resumeMutation.mutate()}
              disabled={resumeMutation.isPending || !contractStatus?.isPaused}
              variant="outline"
              className="flex-1"
              data-testid="button-resume-contract"
            >
              <Play className="w-4 h-4 mr-2" />
              {resumeMutation.isPending ? "Reanudando..." : "Reanudar Contrato"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            Reembolso de Emergencia
          </CardTitle>
          <CardDescription>Desencadenar reembolso de emergencia para un usuario</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="refund-wallet">Dirección del Usuario *</Label>
            <Input
              id="refund-wallet"
              placeholder="0x..."
              value={refundWallet}
              onChange={(e) => setRefundWallet(e.target.value)}
              data-testid="input-refund-wallet"
            />
          </div>

          <Button
            onClick={() => emergencyRefundMutation.mutate()}
            disabled={emergencyRefundMutation.isPending || !refundWallet.trim()}
            variant="destructive"
            className="w-full"
            data-testid="button-emergency-refund"
          >
            {emergencyRefundMutation.isPending ? "Procesando..." : "Iniciar Reembolso de Emergencia"}
          </Button>

          <p className="text-xs text-muted-foreground">
            ⚠️ Esta acción iniciará el proceso de reembolso para el usuario. No se puede deshacer.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
