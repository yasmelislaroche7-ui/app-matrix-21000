
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Pool {
  id: string;
  pair: string;
  token0: string;
  token1: string;
  tvl: string;
  apy: string;
  fee: string;
}

const POOLS: Pool[] = [
  {
    id: "pool-1",
    pair: "USDC/SUSHI",
    token0: "USDC",
    token1: "SUSHI",
    tvl: "$3.2M",
    apy: "178.2%",
    fee: "1%",
  },
  {
    id: "pool-2",
    pair: "WLD/SUSHI",
    token0: "WLD",
    token1: "SUSHI",
    tvl: "$1.8M",
    apy: "156.7%",
    fee: "1%",
  },
  {
    id: "pool-3",
    pair: "ETH/SUSHI",
    token0: "ETH",
    token1: "SUSHI",
    tvl: "$2.1M",
    apy: "145.5%",
    fee: "0.3%",
  },
];

export default function LiquidityPage() {
  const queryClient = useQueryClient();
  const [selectedPoolId, setSelectedPoolId] = useState<string | null>(null);
  const [amount0, setAmount0] = useState("");
  const [amount1, setAmount1] = useState("");
  const [minPrice, setMinPrice] = useState("0.8");
  const [maxPrice, setMaxPrice] = useState("1.2");
  const [userWallet] = useState("0x1234567890123456789012345678901234567890");

  const selectedPool = POOLS.find(p => p.id === selectedPoolId);

  const { data: positions } = useQuery({
    queryKey: ["positions", userWallet],
    queryFn: async () => {
      const res = await fetch(`/api/liquidity/${userWallet}`);
      if (!res.ok) throw new Error("Failed to fetch positions");
      return res.json();
    },
  });

  const depositMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/liquidity/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Deposit failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("✅ Liquidez depositada exitosamente");
      setAmount0("");
      setAmount1("");
      queryClient.invalidateQueries({ queryKey: ["positions", userWallet] });
    },
    onError: (err: any) => {
      toast.error("❌ " + (err.message || "Error al depositar"));
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async (poolId: string) => {
      const res = await fetch("/api/liquidity/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: userWallet,
          poolId,
          percentage: 100,
        }),
      });
      if (!res.ok) throw new Error("Withdrawal failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("✅ Liquidez retirada exitosamente");
      queryClient.invalidateQueries({ queryKey: ["positions", userWallet] });
    },
    onError: (err: any) => {
      toast.error("❌ " + (err.message || "Error al retirar"));
    },
  });

  const handleDeposit = () => {
    if (!selectedPoolId || !amount0 || !amount1 || !minPrice || !maxPrice) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    depositMutation.mutate({
      walletAddress: userWallet,
      poolId: selectedPoolId,
      token0Amount: amount0,
      token1Amount: amount1,
      minPrice,
      maxPrice,
    });
  };

  const liquidityCalc = useMemo(() => {
    if (!amount0 || !amount1 || !minPrice || !maxPrice) return null;

    const amt0 = parseFloat(amount0);
    const amt1 = parseFloat(amount1);
    const totalValue = amt0 + amt1;
    const ratio = `${Math.round((amt0 / totalValue) * 100)}/${Math.round((amt1 / totalValue) * 100)}`;

    return {
      totalValue: totalValue.toFixed(2),
      ratio,
    };
  }, [amount0, amount1, minPrice, maxPrice]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            World Chain Liquidity Pools
          </h1>
          <p className="text-slate-400">Provee liquidez y gana comisiones en World Chain</p>
        </div>

        {/* Pool Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {POOLS.map((pool) => (
            <Card
              key={pool.id}
              onClick={() => setSelectedPoolId(pool.id)}
              className={`cursor-pointer transition-all hover:scale-105 ${
                selectedPoolId === pool.id
                  ? "border-2 border-cyan-500 bg-gradient-to-br from-cyan-500/20 to-purple-500/20"
                  : "border border-slate-700 bg-slate-800/50 hover:border-cyan-500/50"
              }`}
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-xl font-bold text-cyan-400">{pool.pair}</span>
                  <Badge className="bg-purple-600">{pool.fee}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">TVL</span>
                  <span className="font-bold text-emerald-400">{pool.tvl}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">APY</span>
                  <span className="font-bold text-purple-400">{pool.apy}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Deposit Form */}
        {selectedPool && (
          <Card className="border border-slate-700 bg-slate-800/50">
            <CardHeader>
              <CardTitle className="text-2xl text-cyan-400">
                Depositar en {selectedPool.pair}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount0" className="text-slate-300">
                    Cantidad {selectedPool.token0}
                  </Label>
                  <Input
                    id="amount0"
                    type="number"
                    placeholder="0.00"
                    value={amount0}
                    onChange={(e) => setAmount0(e.target.value)}
                    className="bg-slate-900 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount1" className="text-slate-300">
                    Cantidad {selectedPool.token1}
                  </Label>
                  <Input
                    id="amount1"
                    type="number"
                    placeholder="0.00"
                    value={amount1}
                    onChange={(e) => setAmount1(e.target.value)}
                    className="bg-slate-900 border-slate-600 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="minPrice" className="text-slate-300">
                    Precio Mínimo
                  </Label>
                  <Input
                    id="minPrice"
                    type="number"
                    placeholder="0.00"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="bg-slate-900 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxPrice" className="text-slate-300">
                    Precio Máximo
                  </Label>
                  <Input
                    id="maxPrice"
                    type="number"
                    placeholder="0.00"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="bg-slate-900 border-slate-600 text-white"
                  />
                </div>
              </div>

              {liquidityCalc && (
                <Card className="bg-gradient-to-r from-purple-900/30 to-cyan-900/30 border-purple-500/30">
                  <CardContent className="pt-6 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Valor Total</span>
                      <span className="font-bold text-emerald-400">${liquidityCalc.totalValue}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Ratio</span>
                      <span className="font-bold text-purple-400">{liquidityCalc.ratio}</span>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Button
                onClick={handleDeposit}
                disabled={depositMutation.isPending}
                className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-bold py-6 text-lg"
              >
                {depositMutation.isPending ? "Depositando..." : "💧 Depositar Liquidez"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* User Positions */}
        {positions && positions.length > 0 && (
          <Card className="border border-slate-700 bg-slate-800/50">
            <CardHeader>
              <CardTitle className="text-2xl text-cyan-400">Tus Posiciones</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {positions.map((position: any) => {
                const pool = POOLS.find(p => p.id === position.poolId);
                return (
                  <Card key={position.poolId} className="bg-slate-900/50 border-slate-700">
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold text-lg text-cyan-400">{pool?.pair}</p>
                          <p className="text-slate-400">Valor: ${position.value}</p>
                          <p className="text-emerald-400 text-sm">Comisiones: ${position.feesAccumulated}</p>
                        </div>
                        <Button
                          onClick={() => withdrawMutation.mutate(position.poolId)}
                          disabled={withdrawMutation.isPending}
                          variant="outline"
                          className="border-red-500 text-red-400 hover:bg-red-500/20"
                        >
                          {withdrawMutation.isPending ? "Retirando..." : "Retirar"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Footer Info */}
        <Card className="border border-cyan-500/30 bg-cyan-500/10">
          <CardContent className="pt-6">
            <p className="text-sm text-cyan-300 text-center">
              🌍 World Chain • Tecnología Uniswap V3 • Comisión de depósito: 1%
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
