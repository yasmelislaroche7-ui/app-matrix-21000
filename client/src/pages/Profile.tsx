import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Wallet, LogOut, TrendingUp, BarChart3 } from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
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
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Mi Perfil</h1>
          <p className="text-muted-foreground">Conecta tu cartera para ver tu perfil</p>
        </div>

        <Card className="text-center py-12">
          <CardContent>
            <Wallet className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h2 className="text-xl font-semibold mb-2">Cartera No Conectada</h2>
            <p className="text-muted-foreground mb-6">Conecta tu cartera para acceder a tu perfil</p>
            <Button
              onClick={() => connectWalletMutation.mutate()}
              disabled={connectWalletMutation.isPending}
              data-testid="button-connect-wallet"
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
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Mi Perfil</h1>
          <p className="text-muted-foreground">Administra tu cuenta y visualiza tus datos</p>
        </div>
        <Button
          variant="outline"
          onClick={disconnectWallet}
          data-testid="button-disconnect"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Desconectar
        </Button>
      </div>

      <Card data-testid="card-wallet-info">
        <CardHeader>
          <CardTitle>Información de Cartera</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Dirección:</span>
            <code className="bg-muted p-2 rounded text-sm" data-testid="text-wallet-address">{userWallet}</code>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Estado:</span>
            <Badge variant="default" className="bg-green-600" data-testid="badge-connected">Conectada</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-total-liquidity">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Liquidez Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${profile?.totalLiquidity || "0"}</div>
            <p className="text-xs text-muted-foreground mt-1">En todos los pools</p>
          </CardContent>
        </Card>
        <Card data-testid="card-pending-rewards">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Recompensas Pendientes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${profile?.pendingRewards || "0"}</div>
            <p className="text-xs text-muted-foreground mt-1">Disponibles para reclamar</p>
          </CardContent>
        </Card>
        <Card data-testid="card-total-fees">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Comisiones Totales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${profile?.totalCommissions || "0"}</div>
            <p className="text-xs text-muted-foreground mt-1">Acumuladas</p>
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
