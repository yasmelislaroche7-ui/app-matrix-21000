import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Settings, Plus, Minus, TrendingUp, Droplets, ArrowDown, Wallet } from "lucide-react";
import { Link } from "wouter";

interface Pool {
  id: string;
  pair: string;
  token0: string;
  token1: string;
  tvl: string;
  volume24h: string;
  apy: string;
  fee: string;
  feeTier: number;
}

const POOLS: Pool[] = [
  {
    id: "pool-1",
    pair: "WLD/USDC",
    token0: "WLD",
    token1: "USDC",
    tvl: "$942,860",
    volume24h: "$116,870",
    apy: "45.2%",
    fee: "1%",
    feeTier: 10000,
  },
  {
    id: "pool-2",
    pair: "SUSHI/WLD",
    token0: "SUSHI",
    token1: "WLD",
    tvl: "$42,935",
    volume24h: "$48,542",
    apy: "112.9%",
    fee: "1%",
    feeTier: 10000,
  },
  {
    id: "pool-3",
    pair: "ETH/USDC",
    token0: "ETH",
    token1: "USDC",
    tvl: "$28.1M",
    volume24h: "$412,856",
    apy: "68.2%",
    fee: "0.3%",
    feeTier: 3000,
  },
];

export default function LiquidityPage() {
  const queryClient = useQueryClient();
  const [selectedPoolId, setSelectedPoolId] = useState<string>("pool-1");
  const [amount0, setAmount0] = useState("");
  const [amount1, setAmount1] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [userWallet] = useState("0x1234567890123456789012345678901234567890");
  const [activeTab, setActiveTab] = useState("add");

  const selectedPool = POOLS.find(p => p.id === selectedPoolId) || POOLS[0];

  const { data: positions, isLoading: loadingPositions } = useQuery({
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
      toast.success("✅ Liquidity added successfully");
      setAmount0("");
      setAmount1("");
      setMinPrice("");
      setMaxPrice("");
      queryClient.invalidateQueries({ queryKey: ["positions", userWallet] });
    },
    onError: (err: any) => {
      toast.error("❌ " + (err.message || "Error adding liquidity"));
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
      toast.success("✅ Liquidity removed successfully");
      queryClient.invalidateQueries({ queryKey: ["positions", userWallet] });
    },
    onError: (err: any) => {
      toast.error("❌ " + (err.message || "Error removing liquidity"));
    },
  });

  const handleDeposit = async () => {
    if (!amount0 || !amount1 || !minPrice || !maxPrice) {
      toast.error("Please fill in all fields");
      return;
    }
    await depositMutation.mutateAsync({
      walletAddress: userWallet,
      poolId: selectedPoolId,
      token0Amount: amount0,
      token1Amount: amount1,
      minPrice,
      maxPrice,
    });
  };

  const currentPrice = "1.0000";
  const inRange = true;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-4 md:p-8">
      {/* Header Section - Uniswap Style */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
              <Droplets className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                Add Liquidity
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Provide liquidity to earn trading fees
              </p>
            </div>
          </div>
          <Link href="/trading-bots">
            <Button variant="outline" className="gap-2">
              <ArrowDown className="w-4 h-4" />
              Back to Trading
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Panel - Uniswap V3 Style */}
        <div className="lg:col-span-2">
          <Card className="border-2">
            <CardHeader className="border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle className="text-2xl font-bold">{selectedPool.pair}</CardTitle>
                  <Badge variant="secondary" className="text-xs font-semibold">
                    {selectedPool.fee} Fee
                  </Badge>
                  <Badge variant={inRange ? "default" : "destructive"} className="text-xs">
                    {inRange ? "In Range" : "Out of Range"}
                  </Badge>
                </div>
                <Button variant="ghost" size="icon">
                  <Settings className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="pt-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="add" className="gap-2">
                    <Plus className="w-4 h-4" />
                    Add Liquidity
                  </TabsTrigger>
                  <TabsTrigger value="remove" className="gap-2">
                    <Minus className="w-4 h-4" />
                    Remove
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="add" className="space-y-6">
                  {/* Pool Selection - Uniswap Style */}
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">Select Pool</Label>
                    <div className="grid grid-cols-3 gap-3">
                      {POOLS.map((pool) => (
                        <button
                          key={pool.id}
                          onClick={() => setSelectedPoolId(pool.id)}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            selectedPoolId === pool.id
                              ? 'border-pink-500 bg-pink-500/10'
                              : 'border-border hover:border-pink-500/50'
                          }`}
                        >
                          <div className="text-sm font-bold mb-1">{pool.pair}</div>
                          <div className="text-xs text-muted-foreground">{pool.fee}</div>
                          <div className="text-xs text-green-500 font-semibold mt-1">{pool.apy} APY</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Price Range - Uniswap V3 Style */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-bold">Set Price Range</Label>
                      <Button variant="outline" size="sm" className="text-xs">
                        Full Range
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Min Price</Label>
                        <div className="relative">
                          <Input
                            type="number"
                            placeholder="0.00"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            className="h-14 text-lg pr-20"
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                            {selectedPool.token1} per {selectedPool.token0}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Max Price</Label>
                        <div className="relative">
                          <Input
                            type="number"
                            placeholder="0.00"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            className="h-14 text-lg pr-20"
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                            {selectedPool.token1} per {selectedPool.token0}
                          </div>
                        </div>
                      </div>
                    </div>

                    <Card className="bg-muted/50 border-0">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Current Price</span>
                          <span className="font-bold">{currentPrice}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Separator />

                  {/* Deposit Amounts - Uniswap Style */}
                  <div className="space-y-4">
                    <Label className="text-base font-bold">Deposit Amounts</Label>

                    <div className="space-y-3">
                      <Card className="bg-muted/30 border-2">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <Label className="text-sm font-medium">{selectedPool.token0}</Label>
                            <span className="text-xs text-muted-foreground">Balance: 1000.00</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Input
                              type="number"
                              placeholder="0.00"
                              value={amount0}
                              onChange={(e) => setAmount0(e.target.value)}
                              className="text-2xl font-bold border-0 bg-transparent h-12 p-0"
                            />
                            <Button variant="outline" size="sm" onClick={() => setAmount0("1000")}>
                              MAX
                            </Button>
                          </div>
                        </CardContent>
                      </Card>

                      <div className="flex justify-center">
                        <div className="w-10 h-10 rounded-full bg-background border-2 flex items-center justify-center">
                          <Plus className="w-5 h-5" />
                        </div>
                      </div>

                      <Card className="bg-muted/30 border-2">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <Label className="text-sm font-medium">{selectedPool.token1}</Label>
                            <span className="text-xs text-muted-foreground">Balance: 1000.00</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Input
                              type="number"
                              placeholder="0.00"
                              value={amount1}
                              onChange={(e) => setAmount1(e.target.value)}
                              className="text-2xl font-bold border-0 bg-transparent h-12 p-0"
                            />
                            <Button variant="outline" size="sm" onClick={() => setAmount1("1000")}>
                              MAX
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  <Button
                    onClick={handleDeposit}
                    disabled={depositMutation.isPending}
                    className="w-full h-14 text-base font-bold bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
                    size="lg"
                  >
                    {depositMutation.isPending ? "Adding..." : "Add Liquidity"}
                  </Button>
                </TabsContent>

                <TabsContent value="remove" className="space-y-6">
                  <div className="text-center py-12 text-muted-foreground">
                    Select a position below to remove liquidity
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Positions */}
          {positions && positions.length > 0 && (
            <Card className="mt-6 border-2">
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5" />
                  Your Positions
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {positions.map((position: any) => {
                    const pool = POOLS.find(p => p.id === position.poolId);
                    return (
                      <Card key={position.poolId} className="border-2 hover:border-pink-500 transition-colors">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <h3 className="font-bold text-lg">{pool?.pair}</h3>
                              <Badge variant={position.status === 'in_range' ? 'default' : 'secondary'}>
                                {position.status === 'in_range' ? 'In Range' : 'Out of Range'}
                              </Badge>
                              <Badge variant="outline">{pool?.fee}</Badge>
                            </div>
                          </div>

                          <div className="grid grid-cols-4 gap-4 mb-4">
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Liquidity</p>
                              <p className="font-bold">${position.value}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Unclaimed Fees</p>
                              <p className="font-bold text-green-600">${position.feesAccumulated}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">{pool?.token0}</p>
                              <p className="font-bold">{parseFloat(position.token0Amount).toFixed(4)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">{pool?.token1}</p>
                              <p className="font-bold">{parseFloat(position.token1Amount).toFixed(4)}</p>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Button className="flex-1" variant="default">
                              Increase Liquidity
                            </Button>
                            <Button
                              onClick={() => withdrawMutation.mutate(position.poolId)}
                              disabled={withdrawMutation.isPending}
                              variant="outline"
                              className="flex-1"
                            >
                              Remove
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Sidebar - Pool Stats */}
        <div className="space-y-6">
          <Card className="border-2">
            <CardHeader className="border-b">
              <CardTitle className="text-lg">Pool Statistics</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Value Locked</span>
                  <span className="font-bold">{selectedPool.tvl}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Volume (24h)</span>
                  <span className="font-bold">{selectedPool.volume24h}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Fees (24h)</span>
                  <span className="font-bold text-green-600">$2,200</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">APY</span>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="font-bold text-green-600">{selectedPool.apy}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 bg-gradient-to-br from-pink-500/10 to-purple-600/10">
            <CardHeader>
              <CardTitle className="text-lg">Your Liquidity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Value</span>
                <span className="font-bold">$0.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Unclaimed Fees</span>
                <span className="font-bold text-green-600">$0.00</span>
              </div>
              <Separator />
              <p className="text-xs text-muted-foreground text-center">
                Add liquidity to start earning fees
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}