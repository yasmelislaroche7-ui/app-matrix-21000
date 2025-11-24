import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Wallet, LogOut, TrendingUp, BarChart3, ChevronLeft } from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [userWallet, setUserWallet] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    const wallet = localStorage.getItem("userWallet");
    setUserWallet(wallet);
  }, []);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile", userWallet],
    queryFn: async () => {
      if (!userWallet) return null;
      const res = await fetch(`/api/positions/${userWallet}`);
      if (!res.ok) throw new Error("Failed to fetch profile");
      const positions = await res.json();
      return {
        totalLiquidity: positions.reduce((sum: number, p: any) => sum + parseFloat(p.total_value || 0), 0),
        pendingRewards: "1,250.50",
        totalCommissions: "125.75",
      };
    },
    enabled: !!userWallet,
  });

  const { data: transactions } = useQuery({
    queryKey: ["transactions", userWallet],
    queryFn: async () => {
      if (!userWallet) return [];
      const res = await fetch(`/api/transactions/${userWallet}`);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      const data = await res.json();
      return data.transactions || [];
    },
    enabled: !!userWallet,
  });

  const { data: commissions } = useQuery({
    queryKey: ["commissions", userWallet],
    queryFn: async () => {
      if (!userWallet) return [];
      const res = await fetch(`/api/commissions/${userWallet}`);
      if (!res.ok) throw new Error("Failed to fetch commissions");
      return res.json();
    },
    enabled: !!userWallet,
  });

  const connectWalletMutation = useMutation({
    mutationFn: async () => {
      // In a real app, this would connect to MetaMask or another wallet
      const mockWallet = "0x" + Array(40).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join("");
      localStorage.setItem("userWallet", mockWallet);
      setUserWallet(mockWallet);
      return mockWallet;
    },
    onSuccess: () => {
      toast.success("Cartera conectada");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["commissions"] });
    },
    onError: () => {
      toast.error("Error al conectar cartera");
    },
  });

  const disconnectWallet = () => {
    localStorage.removeItem("userWallet");
    setUserWallet(null);
    queryClient.clear();
    toast.success("Cartera desconectada");
  };

  const claimRewardsMutation = useMutation({
    mutationFn: async () => {
      if (!userWallet) throw new Error("Wallet not connected");
      const res = await fetch("/api/claim-rewards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: userWallet }),
      });
      if (!res.ok) throw new Error("Claim failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Recompensas reclamadas");
      queryClient.invalidateQueries({ queryKey: ["profile", userWallet] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Error al reclamar");
    },
  });

  if (!userWallet) {
    return (
      <div className="space-y-8">
        <div className="flex items-start gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-muted/40 hover:bg-muted/60 transition-colors mt-1"
            data-testid="button-profile-back"
            title="Atrás"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="space-y-2 flex-1">
            <h1 className="text-4xl font-bold tracking-tight">Mi Perfil</h1>
            <p className="text-muted-foreground text-lg">Conecta tu cartera para ver tu información</p>
          </div>
        </div>

        <Card className="text-center py-16 border-border/30 bg-gradient-to-br from-card/50 to-card/20 backdrop-blur">
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20">
                <Wallet className="w-12 h-12 text-primary/60" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-2">Cartera No Conectada</h2>
              <p className="text-muted-foreground text-base">Conecta tu cartera de blockchain para acceder a tu perfil y administrar tu liquidez</p>
            </div>
            <Button
              onClick={() => connectWalletMutation.mutate()}
              disabled={connectWalletMutation.isPending}
              data-testid="button-connect-wallet"
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-primary/80"
            >
              {connectWalletMutation.isPending ? "Conectando..." : "Conectar Cartera"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Cargando perfil...</h1>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start gap-4">
        <button
          onClick={() => navigate("/")}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-muted/40 hover:bg-muted/60 transition-colors mt-1"
          data-testid="button-profile-back-connected"
          title="Atrás"
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="space-y-2 flex-1">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Mi Perfil</h1>
              <p className="text-muted-foreground text-lg">Administra tu cuenta y visualiza tus datos</p>
            </div>
            <Button
              variant="outline"
              onClick={disconnectWallet}
              data-testid="button-disconnect"
              className="border-red-500/30 text-red-500 hover:bg-red-500/10"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Desconectar
            </Button>
          </div>
        </div>
      </div>

      <Card data-testid="card-wallet-info" className="border-border/30 bg-gradient-to-br from-card/50 to-card/20">
        <CardHeader className="border-b border-border/20">
          <CardTitle className="text-xl">Información de Cartera</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted/70 transition-colors" onClick={() => {
            navigator.clipboard.writeText(userWallet || '');
            toast.success('Dirección copiada');
          }}>
            <span className="text-muted-foreground font-medium">Dirección:</span>
            <code className="bg-background/80 p-1.5 rounded-lg text-[10px] font-mono border border-border/30 break-all max-w-xs" data-testid="text-wallet-address">{userWallet}</code>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <span className="text-muted-foreground font-medium">Estado:</span>
            <Badge variant="default" className="bg-gradient-to-r from-emerald-500 to-teal-500 border-0" data-testid="badge-connected">Conectada</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-total-liquidity" className="border-border/30 bg-gradient-to-br from-purple-500/5 to-pink-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Liquidez Total</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">${profile?.totalLiquidity || "0"}</div>
            <p className="text-xs text-muted-foreground font-medium">En todos los pools</p>
          </CardContent>
        </Card>
        <Card data-testid="card-pending-rewards" className="border-border/30 bg-gradient-to-br from-emerald-500/5 to-teal-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Recompensas Pendientes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">${profile?.pendingRewards || "0"}</div>
            <p className="text-xs text-muted-foreground font-medium">Disponibles para reclamar</p>
          </CardContent>
        </Card>
        <Card data-testid="card-total-fees" className="border-border/30 bg-gradient-to-br from-amber-500/5 to-orange-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Comisiones Totales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">${profile?.totalCommissions || "0"}</div>
            <p className="text-xs text-muted-foreground font-medium">Acumuladas</p>
          </CardContent>
        </Card>
      </div>

      {profile?.pendingRewards && parseFloat(profile.pendingRewards) > 0 && (
        <Button
          onClick={() => claimRewardsMutation.mutate()}
          disabled={claimRewardsMutation.isPending}
          className="w-full"
          data-testid="button-claim-rewards"
        >
          {claimRewardsMutation.isPending ? "Reclamando..." : "Reclamar Recompensas"}
        </Button>
      )}

      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="transactions" data-testid="tab-transactions">
            Transacciones
          </TabsTrigger>
          <TabsTrigger value="commissions" data-testid="tab-commissions">
            Comisiones
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Historial de Transacciones</CardTitle>
              <CardDescription>Últimos movimientos en tus posiciones</CardDescription>
            </CardHeader>
            <CardContent>
              {transactions && transactions.length > 0 ? (
                <div className="space-y-3">
                  {transactions.map((tx: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-3 rounded-lg bg-muted/50"
                      data-testid={`row-transaction-${idx}`}
                    >
                      <div>
                        <p className="font-medium capitalize">{tx.transaction_type}</p>
                        <p className="text-sm text-muted-foreground">{tx.pair}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{tx.status}</p>
                        <p className="text-sm text-muted-foreground">{new Date(tx.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">No hay transacciones</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commissions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Historial de Comisiones</CardTitle>
              <CardDescription>Comisiones cobradas de tus actividades</CardDescription>
            </CardHeader>
            <CardContent>
              {commissions && commissions.length > 0 ? (
                <div className="space-y-3">
                  {commissions.map((comm: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-3 rounded-lg bg-muted/50"
                      data-testid={`row-commission-${idx}`}
                    >
                      <div>
                        <p className="font-medium capitalize">{comm.commission_type}</p>
                        <p className="text-sm text-muted-foreground">{comm.token_symbol}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{comm.commission_percentage}%</p>
                        <p className="text-sm text-muted-foreground">{comm.commission_amount}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">No hay comisiones</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
