import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpRight, ArrowDownLeft, DollarSign, TrendingUp } from "lucide-react";
import { useParams } from "wouter";
import { toast } from "sonner";

const POOLS = {
  "1": { name: "WLD/USDC", tokens: ["WLD", "USDC"], icon: "💱" },
  "2": { name: "SUSHI/WLD", tokens: ["SUSHI", "WLD"], icon: "🍣" },
  "3": { name: "SUSHI/USDC", tokens: ["SUSHI", "USDC"], icon: "🍣" },
};

export default function Pool() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("deposit");
  const [amount0, setAmount0] = useState("");
  const [amount1, setAmount1] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [userWallet, setUserWallet] = useState<string | null>(null);

  const pool = POOLS[id as keyof typeof POOLS] || POOLS["1"];

  useEffect(() => {
    setUserWallet(localStorage.getItem("userWallet"));
  }, []);

  const { data: poolData, isLoading } = useQuery({
    queryKey: ["pool", id],
    queryFn: async () => {
      const res = await fetch(`/api/pools/${id}`);
      if (!res.ok) throw new Error("Failed to fetch pool data");
      return res.json();
    },
  });

  const { data: positions } = useQuery({
    queryKey: ["positions", userWallet],
    queryFn: async () => {
      if (!userWallet) return [];
      const res = await fetch(`/api/positions/${userWallet}`);
      if (!res.ok) throw new Error("Failed to fetch positions");
      return res.json();
    },
    enabled: !!userWallet,
  });

  const depositMutation = useMutation({
    mutationFn: async () => {
      if (!userWallet) throw new Error("Wallet not connected");
      const res = await fetch("/api/positions/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: userWallet,
          poolId: `pool-${id}`,
          amount0: parseFloat(amount0),
          amount1: parseFloat(amount1),
          minPrice: parseFloat(minPrice),
          maxPrice: parseFloat(maxPrice),
        }),
      });
      if (!res.ok) throw new Error("Deposit failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Depósito realizado");
      setAmount0("");
      setAmount1("");
      setMinPrice("");
      setMaxPrice("");
      queryClient.invalidateQueries({ queryKey: ["positions", userWallet] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Error en depósito");
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async (positionId: string) => {
      if (!userWallet) throw new Error("Wallet not connected");
      const res = await fetch(`/api/positions/${positionId}/withdraw`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: userWallet,
          percentage: 100,
        }),
      });
      if (!res.ok) throw new Error("Withdrawal failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Retiro realizado");
      queryClient.invalidateQueries({ queryKey: ["positions", userWallet] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Error en retiro");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Cargando pool...</h1>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{pool.name}</h1>
        <p className="text-muted-foreground">Administrar liquidez en el pool</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-tvl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">TVL Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$2.4M</div>
            <p className="text-xs text-muted-foreground mt-1">+2.5% últimas 24h</p>
          </CardContent>
        </Card>
        <Card data-testid="card-fee-tier">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Comisión del Pool</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0.05%</div>
            <p className="text-xs text-muted-foreground mt-1">Estándar Uniswap V3</p>
          </CardContent>
        </Card>
        <Card data-testid="card-your-liquidity">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Tu Liquidez</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${poolData?.userLiquidity || "0"}</div>
            <p className="text-xs text-muted-foreground mt-1">En este pool</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Operaciones</CardTitle>
          <CardDescription>Deposita o retira liquidez del pool</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="deposit" data-testid="tab-deposit">
                <ArrowUpRight className="w-4 h-4 mr-2" />
                Depositar
              </TabsTrigger>
              <TabsTrigger value="withdraw" data-testid="tab-withdraw">
                <ArrowDownLeft className="w-4 h-4 mr-2" />
                Retirar
              </TabsTrigger>
            </TabsList>

            <TabsContent value="deposit" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount0">Cantidad {pool.tokens[0]} *</Label>
                  <Input
                    id="amount0"
                    data-testid="input-amount0"
                    type="number"
                    placeholder="0.00"
                    value={amount0}
                    onChange={(e) => setAmount0(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount1">Cantidad {pool.tokens[1]} *</Label>
                  <Input
                    id="amount1"
                    data-testid="input-amount1"
                    type="number"
                    placeholder="0.00"
                    value={amount1}
                    onChange={(e) => setAmount1(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="minPrice">Precio Mínimo *</Label>
                  <Input
                    id="minPrice"
                    data-testid="input-min-price"
                    type="number"
                    placeholder="0.00"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxPrice">Precio Máximo *</Label>
                  <Input
                    id="maxPrice"
                    data-testid="input-max-price"
                    type="number"
                    placeholder="0.00"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>
              </div>

              <Button
                onClick={() => depositMutation.mutate()}
                disabled={depositMutation.isPending || !amount0 || !amount1}
                className="w-full"
                data-testid="button-deposit"
              >
                {depositMutation.isPending ? "Depositando..." : "Depositar Liquidez"}
              </Button>
            </TabsContent>

            <TabsContent value="withdraw" className="space-y-4 mt-4">
              {positions && positions.filter((p: any) => p.pool_id === `pool-${id}`).length > 0 ? (
                <div className="space-y-3">
                  {positions
                    .filter((p: any) => p.pool_id === `pool-${id}`)
                    .map((position: any) => (
                      <Card key={position.id} className="p-4">
                        <div className="flex justify-between items-center mb-3">
                          <div>
                            <p className="font-medium">{position.pair}</p>
                            <p className="text-sm text-muted-foreground">${position.total_value}</p>
                          </div>
                          <Button
                            onClick={() => withdrawMutation.mutate(position.id)}
                            disabled={withdrawMutation.isPending}
                            variant="outline"
                            data-testid={`button-withdraw-${position.id}`}
                          >
                            {withdrawMutation.isPending ? "Retirando..." : "Retirar"}
                          </Button>
                        </div>
                      </Card>
                    ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">No tienes posiciones en este pool</p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
