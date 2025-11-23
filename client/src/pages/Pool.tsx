import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpRight, ArrowDownLeft, DollarSign, TrendingUp, AlertCircle } from "lucide-react";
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
  const [minPrice, setMinPrice] = useState("2.0");
  const [maxPrice, setMaxPrice] = useState("3.0");
  const [userWallet, setUserWallet] = useState<string | null>(null);
  const [balance0, setBalance0] = useState("1000.00");
  const [balance1, setBalance1] = useState("5000.00");
  const [candleData] = useState(() => generateMockCandleData(50));
  const [currentPrice] = useState("2.45"); // Precio actual del pool
  const [activeInput, setActiveInput] = useState<"token0" | "token1">("token0");

  const pool = POOLS[id as keyof typeof POOLS] || POOLS["1"];

  // Cálculo dinámico de liquidez basado en Uniswap V3
  const liquidityCalc = useMemo(() => {
    if (!amount0 && !amount1 && !minPrice && !maxPrice) {
      return null;
    }

    if (activeInput === "token0" && amount0) {
      // Token0 fue ingresado, calcular token1
      const calc = calculateLiquidity(
        amount0,
        minPrice,
        maxPrice,
        currentPrice,
        "token0"
      );
      return calc;
    } else if (activeInput === "token1" && amount1) {
      // Token1 fue ingresado, calcular token0
      const calc = calculateLiquidity(
        amount1,
        minPrice,
        maxPrice,
        currentPrice,
        "token1"
      );
      return calc;
    }
    return null;
  }, [amount0, amount1, minPrice, maxPrice, activeInput]);

  // Función para calcular liquidez
  const calculateLiquidity = (
    amount: string,
    minPrice: string,
    maxPrice: string,
    currentPrice: string,
    activeToken: "token0" | "token1"
  ) => {
    const amt = parseFloat(amount) || 0;
    const minP = parseFloat(minPrice) || 0;
    const maxP = parseFloat(maxPrice) || 0;
    const curP = parseFloat(currentPrice) || 2.45;

    if (amt === 0 || minP === 0 || maxP === 0) {
      return null;
    }

    if (minP >= maxP) {
      return {
        error: "Precio mín debe ser menor a máx",
      };
    }

    if (curP < minP || curP > maxP) {
      return {
        warning: "⚠️ Precio fuera de rango",
        isInRange: false,
        token0: activeToken === "token0" ? amount : "0",
        token1: activeToken === "token1" ? amount : "0",
        ratio: activeToken === "token0" ? "100/0" : "0/100",
        totalValue: amount,
        priceAtMin: minPrice,
        priceAtMax: maxPrice,
      };
    }

    // Cálculo Uniswap V3
    const priceRange = maxP - minP;
    const priceFromMin = curP - minP;
    const proportion = priceFromMin / priceRange;

    const midPrice = (minP + maxP) / 2;

    let token0, token1;

    if (activeToken === "token0") {
      token0 = amt;
      token1 = amt * midPrice * proportion;
    } else {
      token1 = amt;
      token0 = amt / midPrice / (proportion || 0.5);
    }

    const totalValue = token0 + token1;
    const token0Pct = (token0 / totalValue) * 100;
    const token1Pct = 100 - token0Pct;

    return {
      token0: token0.toFixed(4),
      token1: token1.toFixed(4),
      totalValue: totalValue.toFixed(2),
      ratio: `${Math.round(token0Pct)}/${Math.round(token1Pct)}`,
      priceAtMin: minPrice,
      priceAtMax: maxPrice,
      isInRange: true,
    };
  };

  const handlePercentage = (percentage: number, tokenIndex: 0 | 1) => {
    const balance = tokenIndex === 0 ? parseFloat(balance0) : parseFloat(balance1);
    const amount = (balance * percentage) / 100;
    if (tokenIndex === 0) {
      setAmount0(amount.toFixed(2));
      setActiveInput("token0");
    } else {
      setAmount1(amount.toFixed(2));
      setActiveInput("token1");
    }
  };

  const handleAmount0Change = (value: string) => {
    setAmount0(value);
    setActiveInput("token0");
  };

  const handleAmount1Change = (value: string) => {
    setAmount1(value);
    setActiveInput("token1");
  };

  const handleMinPriceChange = (value: string) => {
    setMinPrice(value);
    // Recalcular montos cuando cambia el rango
    if (activeInput === "token0" && amount0) {
      const calc = calculateLiquidity(amount0, value, maxPrice, currentPrice, "token0");
      if (calc && calc.token1 && !calc.error && calc.token1 !== "0") {
        setAmount1(calc.token1);
      }
    } else if (activeInput === "token1" && amount1) {
      const calc = calculateLiquidity(amount1, value, maxPrice, currentPrice, "token1");
      if (calc && calc.token0 && !calc.error && calc.token0 !== "0") {
        setAmount0(calc.token0);
      }
    }
  };

  const handleMaxPriceChange = (value: string) => {
    setMaxPrice(value);
    // Recalcular montos cuando cambia el rango
    if (activeInput === "token0" && amount0) {
      const calc = calculateLiquidity(amount0, minPrice, value, currentPrice, "token0");
      if (calc && calc.token1 && !calc.error && calc.token1 !== "0") {
        setAmount1(calc.token1);
      }
    } else if (activeInput === "token1" && amount1) {
      const calc = calculateLiquidity(amount1, minPrice, value, currentPrice, "token1");
      if (calc && calc.token0 && !calc.error && calc.token0 !== "0") {
        setAmount0(calc.token0);
      }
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
                    onChange={(e) => handleAmount0Change(e.target.value)}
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
                    onChange={(e) => handleAmount1Change(e.target.value)}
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
                    onChange={(e) => handleMinPriceChange(e.target.value)}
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
                    onChange={(e) => handleMaxPriceChange(e.target.value)}
                  />
                </div>
              </div>

              {/* Cálculo dinámico de liquidez */}
              {liquidityCalc && !liquidityCalc.error && (
                <Card className="border-border/40 bg-muted/40 p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground font-medium">Precio Actual</span>
                      <span className="text-sm font-semibold text-cyan-400">${currentPrice}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground font-medium">Rango de Precios</span>
                      <span className="text-sm font-semibold text-blue-400">${liquidityCalc.priceAtMin || minPrice} - ${liquidityCalc.priceAtMax || maxPrice}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground font-medium">Ratio Estimado</span>
                      <span className={`text-sm font-semibold ${liquidityCalc.isInRange ? 'text-emerald-400' : 'text-yellow-400'}`}>
                        {liquidityCalc.ratio}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground font-medium">Valor Total</span>
                      <span className="text-sm font-semibold text-purple-400">${liquidityCalc.totalValue}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground font-medium">Estado</span>
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                        liquidityCalc.isInRange 
                          ? 'bg-emerald-500/20 text-emerald-400' 
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {liquidityCalc.isInRange ? '✓ IN RANGE' : '⚠ OUT OF RANGE'}
                      </span>
                    </div>
                  </div>
                </Card>
              )}

              {liquidityCalc?.warning && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                  <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-yellow-600 dark:text-yellow-400">{liquidityCalc.warning}</p>
                </div>
              )}

              {liquidityCalc?.error && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                  <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-600 dark:text-red-400">{liquidityCalc.error}</p>
                </div>
              )}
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

      {/* Botones flotantes centrados en la parte inferior */}
      <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 pb-6 z-50">
        <div className="flex gap-2 justify-center items-center bg-background/80 backdrop-blur-sm rounded-full px-4 py-3 border border-border shadow-lg">
          <Button
            onClick={() => {
              setAmount0("");
              setAmount1("");
              setMinPrice("2.0");
              setMaxPrice("3.0");
            }}
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0 rounded-full text-[10px]"
            data-testid="button-clear"
            title="Limpiar"
          >
            ✕
          </Button>
          <Button
            onClick={() => depositMutation.mutate()}
            disabled={depositMutation.isPending || !amount0 || !amount1}
            size="sm"
            className="h-8 px-3 text-[10px]"
            data-testid="button-deposit"
            title="Depositar"
          >
            {depositMutation.isPending ? "..." : "Depositar"}
          </Button>
          <Button
            onClick={() => {
              if (positions && positions.length > 0) {
                withdrawMutation.mutate(positions[0].id);
              }
            }}
            disabled={withdrawMutation.isPending || !positions || positions.length === 0}
            size="sm"
            variant="outline"
            className="h-8 px-3 text-[10px]"
            data-testid="button-withdraw-floating"
            title="Retirar"
          >
            {withdrawMutation.isPending ? "..." : "Retirar"}
          </Button>
          <Button
            onClick={() => setActiveTab(activeTab === "deposit" ? "withdraw" : "deposit")}
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 rounded-full text-[10px]"
            data-testid="button-toggle-tab"
            title={activeTab === "deposit" ? "Ver Retiros" : "Ver Depósitos"}
          >
            ↔
          </Button>
        </div>
      </div>
    </div>
  );
}
