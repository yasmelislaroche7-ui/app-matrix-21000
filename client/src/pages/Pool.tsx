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
import CandlestickChart, { generateMockCandleData } from "@/components/CandlestickChart";

const POOLS = {
  "1": { name: "WLD/USDC", tokens: ["WLD", "USDC"], icon: "🌍", color: "from-blue-500 to-cyan-500" },
  "2": { name: "SUSHI/WLD", tokens: ["SUSHI", "WLD"], icon: "🍣", color: "from-orange-500 to-red-500" },
  "3": { name: "SUSHI/USDC", tokens: ["SUSHI", "USDC"], icon: "🍣", color: "from-purple-500 to-pink-500" },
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
  const [balance0, setBalance0] = useState("1000.00");
  const [balance1, setBalance1] = useState("5000.00");
  const [candleData] = useState(() => generateMockCandleData(50));

  const pool = POOLS[id as keyof typeof POOLS] || POOLS["1"];

  const handlePercentage = (percentage: number, tokenIndex: 0 | 1) => {
    const balance = tokenIndex === 0 ? parseFloat(balance0) : parseFloat(balance1);
    const amount = (balance * percentage) / 100;
    if (tokenIndex === 0) {
      setAmount0(amount.toFixed(2));
    } else {
      setAmount1(amount.toFixed(2));
    }
  };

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
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="text-5xl">{pool.icon}</span>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">{pool.name}</h1>
            <p className="text-muted-foreground text-lg">Administra tu liquidez con precisión</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-tvl" className="border-border/30 bg-gradient-to-br from-blue-500/5 to-cyan-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">TVL Total</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">$2.4M</div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <p className="text-xs text-emerald-500 font-semibold">+2.5% últimas 24h</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-fee-tier" className="border-border/30 bg-gradient-to-br from-purple-500/5 to-pink-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Comisión del Pool</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">0.05%</div>
            <p className="text-xs text-muted-foreground font-medium">Estándar Uniswap V3</p>
          </CardContent>
        </Card>
        <Card data-testid="card-your-liquidity" className="border-border/30 bg-gradient-to-br from-emerald-500/5 to-teal-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Tu Liquidez</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">${poolData?.userLiquidity || "0"}</div>
            <p className="text-xs text-muted-foreground font-medium">En este pool</p>
          </CardContent>
        </Card>
      </div>

      <CandlestickChart 
        data={candleData} 
        title={`${pool.name} Trading Chart`}
        timeframe="1H"
      />

      <Card className="border-border/30 bg-card/50 backdrop-blur">
        <CardHeader className="pb-4">
          <div className="space-y-1">
            <CardTitle className="text-2xl">Operaciones de Liquidez</CardTitle>
            <CardDescription className="text-base">Gestiona tu posición en el pool con transacciones seguras</CardDescription>
          </div>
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
                  <div className="flex justify-between items-center mb-2">
                    <Label htmlFor="amount0">Cantidad {pool.tokens[0]} *</Label>
                    <span className="text-xs text-muted-foreground">Saldo: {balance0} {pool.tokens[0]}</span>
                  </div>
                  <Input
                    id="amount0"
                    data-testid="input-amount0"
                    type="number"
                    placeholder="0.00"
                    value={amount0}
                    onChange={(e) => setAmount0(e.target.value)}
                    className="mb-2"
                  />
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-[9px] h-4 px-1 py-0 font-medium"
                      onClick={() => handlePercentage(25, 0)}
                      data-testid="button-25-token0"
                    >
                      25%
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-[9px] h-4 px-1 py-0 font-medium"
                      onClick={() => handlePercentage(50, 0)}
                      data-testid="button-50-token0"
                    >
                      50%
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-[9px] h-4 px-1 py-0 font-medium"
                      onClick={() => handlePercentage(75, 0)}
                      data-testid="button-75-token0"
                    >
                      75%
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-[9px] h-4 px-1 py-0 font-medium"
                      onClick={() => handlePercentage(100, 0)}
                      data-testid="button-max-token0"
                    >
                      MAX
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center mb-2">
                    <Label htmlFor="amount1">Cantidad {pool.tokens[1]} *</Label>
                    <span className="text-xs text-muted-foreground">Saldo: {balance1} {pool.tokens[1]}</span>
                  </div>
                  <Input
                    id="amount1"
                    data-testid="input-amount1"
                    type="number"
                    placeholder="0.00"
                    value={amount1}
                    onChange={(e) => setAmount1(e.target.value)}
                    className="mb-2"
                  />
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-[9px] h-4 px-1 py-0 font-medium"
                      onClick={() => handlePercentage(25, 1)}
                      data-testid="button-25-token1"
                    >
                      25%
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-[9px] h-4 px-1 py-0 font-medium"
                      onClick={() => handlePercentage(50, 1)}
                      data-testid="button-50-token1"
                    >
                      50%
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-[9px] h-4 px-1 py-0 font-medium"
                      onClick={() => handlePercentage(75, 1)}
                      data-testid="button-75-token1"
                    >
                      75%
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-[9px] h-4 px-1 py-0 font-medium"
                      onClick={() => handlePercentage(100, 1)}
                      data-testid="button-max-token1"
                    >
                      MAX
                    </Button>
                  </div>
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
                className="w-full h-6 text-[11px]"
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
                            size="sm"
                            className="h-6 text-[11px]"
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
