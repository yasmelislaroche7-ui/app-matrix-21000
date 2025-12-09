
import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { TrendingUp, TrendingDown, Droplet, Award, Settings, Info, Plus, Minus, Gift } from "lucide-react";
import { TransactionConfirmationDialog } from "@/components/TransactionConfirmationDialog";
import { RewardClaimDialog } from "@/components/RewardClaimDialog";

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
    pair: "USDC/SUSHI",
    token0: "USDC",
    token1: "SUSHI",
    tvl: "$3,200,000",
    volume24h: "$220,000",
    apy: "178.2%",
    fee: "1%",
    feeTier: 10000,
  },
  {
    id: "pool-2",
    pair: "WLD/SUSHI",
    token0: "WLD",
    token1: "SUSHI",
    tvl: "$1,800,000",
    volume24h: "$125,000",
    apy: "156.7%",
    fee: "1%",
    feeTier: 10000,
  },
  {
    id: "pool-3",
    pair: "ETH/SUSHI",
    token0: "ETH",
    token1: "SUSHI",
    tvl: "$2,100,000",
    volume24h: "$180,000",
    apy: "145.5%",
    fee: "0.3%",
    feeTier: 3000,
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
  const [activeTab, setActiveTab] = useState("add");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [showRewardDialog, setShowRewardDialog] = useState(false);
  const [isClaimingReward, setIsClaimingReward] = useState(false);
  const [selectedPositionForClaim, setSelectedPositionForClaim] = useState<any>(null);

  const selectedPool = POOLS.find(p => p.id === selectedPoolId);

  const { data: positions, isLoading: loadingPositions } = useQuery({
    queryKey: ["positions", userWallet],
    queryFn: async () => {
      const res = await fetch(`/api/liquidity/${userWallet}`);
      if (!res.ok) throw new Error("Failed to fetch positions");
      return res.json();
    },
  });

  const { data: poolData } = useQuery({
    queryKey: ["poolData", selectedPoolId],
    queryFn: async () => {
      if (!selectedPoolId) return null;
      const res = await fetch(`/api/pools/${selectedPoolId}`);
      if (!res.ok) throw new Error("Failed to fetch pool data");
      return res.json();
    },
    enabled: !!selectedPoolId,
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
      setShowConfirmation(false);
      queryClient.invalidateQueries({ queryKey: ["positions", userWallet] });
    },
    onError: (err: any) => {
      toast.error("❌ " + (err.message || "Error al depositar"));
      setShowConfirmation(false);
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

  const claimRewardsMutation = useMutation({
    mutationFn: async (poolId: string) => {
      const res = await fetch("/api/liquidity/claim-rewards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: userWallet,
          poolId,
        }),
      });
      if (!res.ok) throw new Error("Claim failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("🎉 Recompensas reclamadas exitosamente");
      setShowRewardDialog(false);
      setSelectedPositionForClaim(null);
      queryClient.invalidateQueries({ queryKey: ["positions", userWallet] });
    },
    onError: (err: any) => {
      toast.error("❌ " + (err.message || "Error al reclamar recompensas"));
      setShowRewardDialog(false);
    },
  });

  const handleDeposit = () => {
    if (!selectedPoolId || !amount0 || !amount1 || !minPrice || !maxPrice) {
      toast.error("Por favor completa todos los campos");
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirmDeposit = async () => {
    setIsConfirming(true);
    await depositMutation.mutateAsync({
      walletAddress: userWallet,
      poolId: selectedPoolId,
      token0Amount: amount0,
      token1Amount: amount1,
      minPrice,
      maxPrice,
    });
    setIsConfirming(false);
  };

  const handleClaimRewards = (position: any) => {
    setSelectedPositionForClaim(position);
    setShowRewardDialog(true);
  };

  const handleConfirmClaim = async () => {
    if (!selectedPositionForClaim) return;
    setIsClaimingReward(true);
    await claimRewardsMutation.mutateAsync(selectedPositionForClaim.poolId);
    setIsClaimingReward(false);
  };

  const liquidityCalc = useMemo(() => {
    if (!amount0 || !amount1 || !minPrice || !maxPrice) return null;

    const amt0 = parseFloat(amount0);
    const amt1 = parseFloat(amount1);
    const currentPrice = 1.0;
    const min = parseFloat(minPrice);
    const max = parseFloat(maxPrice);

    const totalValue = amt0 + amt1;
    const ratio = `${Math.round((amt0 / totalValue) * 100)}/${Math.round((amt1 / totalValue) * 100)}`;
    const inRange = currentPrice >= min && currentPrice <= max;

    return {
      totalValue: totalValue.toFixed(2),
      ratio,
      inRange,
      currentPrice: currentPrice.toFixed(4),
    };
  }, [amount0, amount1, minPrice, maxPrice]);

  const currentPrice = poolData?.realTimeData?.currentPrice || "1.0000";
  const inRange = poolData?.realTimeData?.inRange ?? true;

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold">Liquidity Pools</h1>
          <p className="text-muted-foreground">Provide liquidity and earn fees on World Chain</p>
        </div>

        {/* Pool Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {POOLS.map((pool) => (
            <Card
              key={pool.id}
              onClick={() => setSelectedPoolId(pool.id)}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                selectedPoolId === pool.id
                  ? "ring-2 ring-primary"
                  : "hover:ring-1 hover:ring-primary/50"
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{pool.pair}</CardTitle>
                  <Badge variant="outline">{pool.fee} fee</Badge>
                </div>
                <CardDescription>Fee tier: {pool.feeTier} basis points</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">TVL</span>
                  <span className="font-semibold">{pool.tvl}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Volume 24h</span>
                  <span className="font-semibold">{pool.volume24h}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">APY</span>
                  <span className="font-semibold text-green-600">{pool.apy}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Interface */}
        {selectedPool && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Add/Remove Liquidity */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-2xl">{selectedPool.pair}</CardTitle>
                      <CardDescription>Concentrated liquidity position</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={inRange ? "default" : "destructive"}>
                        {inRange ? "In Range" : "Out of Range"}
                      </Badge>
                      <Badge variant="outline">{selectedPool.fee}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="add">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Liquidity
                      </TabsTrigger>
                      <TabsTrigger value="remove">
                        <Minus className="w-4 h-4 mr-2" />
                        Remove Liquidity
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="add" className="space-y-6 mt-6">
                      {/* Price Range */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <Label className="text-base font-semibold">Set Price Range</Label>
                          <Button variant="ghost" size="sm">
                            <Settings className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Min Price</Label>
                            <Input
                              type="number"
                              placeholder="0.00"
                              value={minPrice}
                              onChange={(e) => setMinPrice(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                              {selectedPool.token1} per {selectedPool.token0}
                            </p>
                          </div>
                          <div className="space-y-2">
                            <Label>Max Price</Label>
                            <Input
                              type="number"
                              placeholder="0.00"
                              value={maxPrice}
                              onChange={(e) => setMaxPrice(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                              {selectedPool.token1} per {selectedPool.token0}
                            </p>
                          </div>
                        </div>

                        <div className="p-3 bg-muted rounded-lg">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Current Price</span>
                            <span className="font-semibold">{currentPrice}</span>
                          </div>
                        </div>
                      </div>

                      <Separator />

                      {/* Deposit Amounts */}
                      <div className="space-y-4">
                        <Label className="text-base font-semibold">Deposit Amounts</Label>
                        
                        <div className="space-y-2">
                          <Label>{selectedPool.token0}</Label>
                          <Input
                            type="number"
                            placeholder="0.00"
                            value={amount0}
                            onChange={(e) => setAmount0(e.target.value)}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>{selectedPool.token1}</Label>
                          <Input
                            type="number"
                            placeholder="0.00"
                            value={amount1}
                            onChange={(e) => setAmount1(e.target.value)}
                          />
                        </div>
                      </div>

                      {liquidityCalc && (
                        <Card className="bg-muted/50">
                          <CardContent className="pt-6 space-y-3">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Total Value</span>
                              <span className="font-semibold">${liquidityCalc.totalValue}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Ratio</span>
                              <span className="font-semibold">{liquidityCalc.ratio}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Status</span>
                              <Badge variant={liquidityCalc.inRange ? "default" : "destructive"}>
                                {liquidityCalc.inRange ? "In Range" : "Out of Range"}
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      <Button
                        onClick={handleDeposit}
                        disabled={depositMutation.isPending}
                        className="w-full"
                        size="lg"
                      >
                        <Droplet className="w-4 h-4 mr-2" />
                        Add Liquidity
                      </Button>
                    </TabsContent>

                    <TabsContent value="remove" className="mt-6">
                      <p className="text-center text-muted-foreground py-8">
                        Select a position below to remove liquidity
                      </p>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Pool Stats */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pool Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">TVL</span>
                      <span className="font-semibold">{selectedPool.tvl}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Volume 24h</span>
                      <span className="font-semibold">{selectedPool.volume24h}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Fees 24h</span>
                      <span className="font-semibold text-green-600">$2,200</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">APY</span>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="font-semibold text-green-600">{selectedPool.apy}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Your Liquidity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Value</span>
                    <span className="font-semibold">$0.00</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Unclaimed Fees</span>
                    <span className="font-semibold text-green-600">$0.00</span>
                  </div>
                  <Progress value={0} className="h-2" />
                  <p className="text-xs text-muted-foreground text-center">
                    Your share: 0%
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* User Positions */}
        {positions && positions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Your Positions
              </CardTitle>
              <CardDescription>Manage your liquidity positions and claim rewards</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {positions.map((position: any) => {
                const pool = POOLS.find(p => p.id === position.poolId);
                const hasRewards = parseFloat(position.feesAccumulated || "0") > 0;
                
                return (
                  <Card key={position.poolId} className="border-border/50">
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-lg">{pool?.pair}</h3>
                            <Badge variant={position.status === 'in_range' ? 'default' : 'secondary'}>
                              {position.status === 'in_range' ? 'In Range' : 'Out of Range'}
                            </Badge>
                            <Badge variant="outline">{pool?.fee}</Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Liquidity</p>
                              <p className="font-semibold">${position.value}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Unclaimed Fees</p>
                              <p className="font-semibold text-green-600">${position.feesAccumulated}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">{pool?.token0}</p>
                              <p className="font-semibold">{parseFloat(position.token0Amount).toFixed(4)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">{pool?.token1}</p>
                              <p className="font-semibold">{parseFloat(position.token1Amount).toFixed(4)}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <Button
                            onClick={() => handleClaimRewards(position)}
                            disabled={!hasRewards || claimRewardsMutation.isPending}
                            variant="default"
                            size="sm"
                          >
                            <Gift className="w-4 h-4 mr-2" />
                            Claim Rewards
                          </Button>
                          <Button
                            onClick={() => withdrawMutation.mutate(position.poolId)}
                            disabled={withdrawMutation.isPending}
                            variant="outline"
                            size="sm"
                          >
                            Remove Liquidity
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Info Footer */}
        <Card className="bg-muted/30">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1 text-sm text-muted-foreground">
                <p className="font-semibold">Uniswap V3 Concentrated Liquidity</p>
                <p>
                  Provide liquidity in a specific price range to earn trading fees. 
                  Your position will only earn fees when the price is within your selected range.
                </p>
                <p className="text-xs">
                  Fee Tier: {selectedPool?.fee} • Network: World Chain • Protocol: Uniswap V3
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Dialogs */}
      {selectedPool && (
        <TransactionConfirmationDialog
          isOpen={showConfirmation}
          onConfirm={handleConfirmDeposit}
          onCancel={() => setShowConfirmation(false)}
          isLoading={isConfirming}
          poolName={selectedPool.pair}
          token0Symbol={selectedPool.token0}
          token1Symbol={selectedPool.token1}
          amount0={amount0}
          amount1={amount1}
          minPrice={minPrice}
          maxPrice={maxPrice}
        />
      )}

      {selectedPositionForClaim && (
        <RewardClaimDialog
          isOpen={showRewardDialog}
          onConfirm={handleConfirmClaim}
          onCancel={() => {
            setShowRewardDialog(false);
            setSelectedPositionForClaim(null);
          }}
          isLoading={isClaimingReward}
          poolName={POOLS.find(p => p.id === selectedPositionForClaim.poolId)?.pair || ""}
          token0Symbol={POOLS.find(p => p.id === selectedPositionForClaim.poolId)?.token0 || ""}
          token1Symbol={POOLS.find(p => p.id === selectedPositionForClaim.poolId)?.token1 || ""}
          rewardToken0={(parseFloat(selectedPositionForClaim.feesAccumulated) * 0.4).toFixed(4)}
          rewardToken1={(parseFloat(selectedPositionForClaim.feesAccumulated) * 0.6).toFixed(4)}
          totalReward={selectedPositionForClaim.feesAccumulated}
        />
      )}
    </div>
  );
}
