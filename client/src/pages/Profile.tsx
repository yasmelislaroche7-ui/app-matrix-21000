import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Wallet, LogOut, TrendingUp, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import { BackButton } from "@/components/BackButton";
import WorldIDAuth from "@/components/WorldIDAuth";

export default function Profile() {
  const queryClient = useQueryClient();
  const [userWallet, setUserWallet] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [worldIDVerified, setWorldIDVerified] = useState(false);
  const [worldID, setWorldID] = useState<string | null>(null);

  useEffect(() => {
    const wallet = localStorage.getItem("userWallet");
    setUserWallet(wallet);
    
    const verified = localStorage.getItem("worldIDVerified");
    const wid = localStorage.getItem("worldID");
    if (verified) {
      setWorldIDVerified(true);
      setWorldID(wid);
    }
  }, []);

  const handleWorldIDVerification = (verified: boolean, wid?: string) => {
    setWorldIDVerified(verified);
    if (verified && wid) {
      setWorldID(wid);
      localStorage.setItem('worldIDVerified', 'true');
      localStorage.setItem('worldID', wid);
    }
  };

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
      <div className="relative space-y-6">
        <BackButton />
        <div className="space-y-4">
          <div className="border-b border-purple-500/40 pb-4">
            <h1 className="text-xs font-bold tracking-widest text-purple-500">{'>'}  MY PROFILE | MI PERFIL</h1>
            <p className="text-xs text-purple-700 mt-1">{'>'}  WORLDCOIN MINIAPP AUTHENTICATION</p>
          </div>

          {/* World ID Section */}
          <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-2 border-purple-500/60 rounded-sm p-4 backdrop-blur-md">
            <WorldIDAuth onVerificationComplete={handleWorldIDVerification} />
          </Card>

          <Card className="text-center py-8 border-purple-500/40 bg-gradient-to-br from-purple-500/10 to-purple-500/5 backdrop-blur rounded-sm">
            <CardContent className="space-y-4">
              <div className="flex justify-center">
                <div className="p-3 rounded text-2xl">
                  💼
                </div>
              </div>
              <div>
                <h2 className="text-xs font-bold text-purple-400 mb-2">CONECTA TU CARTERA</h2>
                <p className="text-xs text-purple-600">Conecta tu cartera de blockchain para ver tu perfil en World Chain</p>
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
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="relative">
        <BackButton />
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Cargando perfil...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="relative space-y-6">
      <BackButton />
      
      {/* World ID Status Card */}
      {worldIDVerified && (
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-2 border-green-500/60 rounded-sm p-4 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">✓</span>
              <div>
                <p className="text-xs font-bold text-green-400">WORLD ID VERIFICADO</p>
                <p className="text-xs text-green-600 font-mono">{worldID?.substring(0, 20)}...</p>
              </div>
            </div>
            <Badge className="bg-green-500/20 text-green-400 border-green-500/40 border">PREMIUM ACCESS</Badge>
          </div>
        </Card>
      )}

      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <h1 className="text-xs font-bold tracking-widest text-purple-500">{'>'}  MI PERFIL</h1>
            <p className="text-xs text-purple-700">Administra tu cuenta en Worldcoin MiniApp</p>
          </div>
          <Button
            variant="outline"
            onClick={disconnectWallet}
            data-testid="button-disconnect"
            className="border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs h-8"
          >
            <LogOut className="w-3 h-3 mr-1" />
            Desconectar
          </Button>
        </div>

      <Card data-testid="card-wallet-info" className="border-purple-500/40 bg-gradient-to-br from-purple-500/10 to-purple-500/5 rounded-sm">
        <CardHeader className="border-b border-purple-500/20 pb-2">
          <CardTitle className="text-xs font-bold text-purple-400">💼 INFORMACIÓN DE CARTERA</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pt-3">
          <div className="flex items-center justify-between p-2 rounded-lg bg-purple-500/10 cursor-pointer hover:bg-purple-500/20 transition-colors text-xs" onClick={() => {
            navigator.clipboard.writeText(userWallet || '');
            toast.success('Dirección copiada');
          }}>
            <span className="text-purple-600 font-bold">Dirección:</span>
            <code className="text-purple-400 font-mono text-[9px]" data-testid="text-wallet-address">{userWallet?.substring(0, 10)}...{userWallet?.substring(-8)}</code>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-green-500/10 border border-green-500/20 text-xs">
            <span className="text-green-600 font-bold">Estado:</span>
            <Badge className="bg-green-500/20 text-green-400 border-0 text-[10px]" data-testid="badge-connected">✓ Conectada</Badge>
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
    </div>
  );
}
