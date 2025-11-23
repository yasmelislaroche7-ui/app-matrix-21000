import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, TrendingUp, TrendingDown, Minus, Plus, LogOut, Loader2, X, Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useOutOfRangeAlert } from "@/lib/out-of-range-context";
import { Link } from "wouter";

interface OpenPosition {
  id: string;
  walletAddress: string;
  poolId: string;
  pair: string;
  token0Symbol: string;
  token1Symbol: string;
  minPrice: string;
  maxPrice: string;
  currentPrice: string;
  amount0: string;
  amount1: string;
  totalValue: string;
  inRange: boolean;
  feeTier: string;
  feesAccumulated: string;
  createdAt: string;
  updatedAt: string;
}

export default function OpenPositions() {
  const { toast } = useToast();
  const { showAlert, clearAlert } = useOutOfRangeAlert();
  const [positions, setPositions] = useState<OpenPosition[]>([
    {
      id: "pos-1",
      walletAddress: "0x3f...9a21",
      poolId: "1",
      pair: "WLD / USDC",
      token0Symbol: "WLD",
      token1Symbol: "USDC",
      minPrice: "4.50",
      maxPrice: "5.20",
      currentPrice: "4.82",
      amount0: "100.5",
      amount1: "500.00",
      totalValue: "1002.41",
      inRange: true,
      feeTier: "0.3",
      feesAccumulated: "12.45",
      createdAt: "2025-11-20T10:30:00Z",
      updatedAt: "2025-11-23T07:15:00Z",
    },
    {
      id: "pos-2",
      walletAddress: "0x3f...9a21",
      poolId: "2",
      pair: "SUSHI / WLD",
      token0Symbol: "SUSHI",
      token1Symbol: "WLD",
      minPrice: "0.35",
      maxPrice: "0.50",
      currentPrice: "0.42",
      amount0: "250.0",
      amount1: "85.5",
      totalValue: "835.50",
      inRange: true,
      feeTier: "0.3",
      feesAccumulated: "8.32",
      createdAt: "2025-11-18T14:20:00Z",
      updatedAt: "2025-11-23T02:10:00Z",
    },
    {
      id: "pos-3",
      walletAddress: "0x3f...9a21",
      poolId: "3",
      pair: "SUSHI / USDC",
      token0Symbol: "SUSHI",
      token1Symbol: "USDC",
      minPrice: "1.40",
      maxPrice: "1.65",
      currentPrice: "1.52",
      amount0: "520.0",
      amount1: "850.00",
      totalValue: "1954.40",
      inRange: false,
      feeTier: "0.3",
      feesAccumulated: "5.25",
      createdAt: "2025-11-15T08:45:00Z",
      updatedAt: "2025-11-23T06:00:00Z",
    },
  ]);

  const [closingId, setClosingId] = useState<string | null>(null);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const handleClosePosition = (positionId: string) => {
    setClosingId(positionId);
    const position = positions.find(p => p.id === positionId);
    const isOutOfRange = position && !position.inRange;
    
    setTimeout(() => {
      setPositions(positions.filter(p => p.id !== positionId));
      setClosingId(null);
      
      if (isOutOfRange) {
        showAlert();
        setTimeout(() => {
          clearAlert();
        }, 5000);
      }
      
      toast({
        title: "Position Closed",
        description: isOutOfRange 
          ? "Out-of-range position closed - Check Positions for details" 
          : "Your position has been successfully closed",
        className: "border-primary/50 bg-black/90 text-white"
      });
    }, 1500);
  };

  const handleWithdraw = (positionId: string, percentage: number) => {
    setWithdrawingId(`${positionId}-${percentage}`);
    setTimeout(() => {
      setWithdrawingId(null);
      toast({
        title: `Withdrawn ${percentage}%`,
        description: `Successfully withdrew ${percentage}% of your position`,
        className: "border-primary/50 bg-black/90 text-white"
      });
    }, 1200);
  };

  const handleClaimRewards = (positionId: string) => {
    setClaimingId(positionId);
    const position = positions.find(p => p.id === positionId);
    
    setTimeout(() => {
      if (position) {
        const feesAmount = parseFloat(position.feesAccumulated);
        // Split fees equally between both tokens
        const feeEachToken = feesAmount / 2;
        // Calculate 2% commission on each token's fees
        const commission0 = (feeEachToken * 0.02).toFixed(4);
        const commission1 = (feeEachToken * 0.02).toFixed(4);
        
        setPositions(positions.map(p => 
          p.id === positionId 
            ? { ...p, feesAccumulated: "0.00" }
            : p
        ));
      }
      setClaimingId(null);
      
      if (position) {
        const feesAmount = parseFloat(position.feesAccumulated);
        const feeEachToken = feesAmount / 2;
        const commission0 = (feeEachToken * 0.02).toFixed(4);
        const commission1 = (feeEachToken * 0.02).toFixed(4);
        const claimed0 = (feeEachToken - parseFloat(commission0)).toFixed(4);
        const claimed1 = (feeEachToken - parseFloat(commission1)).toFixed(4);
        
        toast({
          title: "Rewards Claimed",
          description: `Claimed ${claimed0} ${position.token0Symbol} + ${claimed1} ${position.token1Symbol} • Commission (2% each): ${commission0} + ${commission1}`,
          className: "border-primary/50 bg-black/90 text-white"
        });
      }
    }, 1500);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-display font-bold mb-2">Open Positions</h1>
        <p className="text-muted-foreground">
          Manage your active V3 liquidity positions and track in-range/out-of-range status.
        </p>
      </div>

      {/* Fund Locations Card */}
      <Card className="border-2 border-primary/50 bg-gradient-to-br from-primary/10 to-background relative overflow-hidden shadow-[0_0_30px_rgba(34,197,94,0.2)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5 text-primary" />
            Your Fund Locations
          </CardTitle>
          <CardDescription>Overview of capital allocated across all pools</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/pool/1">
              <div className="bg-black/40 border border-primary/20 p-4 rounded-lg hover:border-primary/40 cursor-pointer transition-all group hover:bg-black/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">⚫💲</span>
                    <div>
                      <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">WLD / USDC</p>
                      <p className="text-xs text-muted-foreground">100.5 WLD + 500 USDC</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Total Value:</span>
                  <p className="font-mono text-sm font-bold text-primary">$1,002.41</p>
                </div>
              </div>
            </Link>
            <Link href="/pool/2">
              <div className="bg-black/40 border border-primary/20 p-4 rounded-lg hover:border-primary/40 cursor-pointer transition-all group hover:bg-black/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🍣⚫</span>
                    <div>
                      <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">SUSHI / WLD</p>
                      <p className="text-xs text-muted-foreground">250 SUSHI + 85.5 WLD</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Total Value:</span>
                  <p className="font-mono text-sm font-bold text-primary">$835.50</p>
                </div>
              </div>
            </Link>
            <Link href="/pool/3">
              <div className="bg-black/40 border border-primary/20 p-4 rounded-lg hover:border-primary/40 cursor-pointer transition-all group hover:bg-black/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🍣💲</span>
                    <div>
                      <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">SUSHI / USDC</p>
                      <p className="text-xs text-muted-foreground">520 SUSHI + 850 USDC</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Total Value:</span>
                  <p className="font-mono text-sm font-bold text-primary">$1,954.40</p>
                </div>
              </div>
            </Link>
          </div>
          <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg mt-4 flex items-center justify-between">
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Total Capital Invested</p>
            <p className="font-mono font-bold text-2xl text-primary">$3,792.31</p>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-panel border-none">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase mb-1">Total Positions</p>
            <p className="text-2xl font-bold text-primary">{positions.length}</p>
          </CardContent>
        </Card>
        <Card className="glass-panel border-none">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase mb-1">In Range</p>
            <p className="text-2xl font-bold text-green-500">{positions.filter(p => p.inRange).length}</p>
          </CardContent>
        </Card>
        <Card className="glass-panel border-none">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase mb-1">Out of Range</p>
            <p className="text-2xl font-bold text-red-500">{positions.filter(p => !p.inRange).length}</p>
          </CardContent>
        </Card>
        <Card className="glass-panel border-none">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase mb-1">Total Value</p>
            <p className="text-2xl font-bold text-white">
              ${positions.reduce((sum, p) => sum + parseFloat(p.totalValue), 0).toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Positions List */}
      <div className="space-y-4">
        {positions.map((position) => (
          <Card key={position.id} className="glass-panel border-none overflow-hidden hover:border-primary/30 transition-colors">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div>
                    <CardTitle className="text-lg">{position.pair}</CardTitle>
                    <CardDescription>Pool ID: {position.poolId} · Fee Tier: {position.feeTier}%</CardDescription>
                  </div>
                </div>
                <Badge className={position.inRange ? "bg-green-500/10 text-green-400 border-green-500/30" : "bg-red-500/10 text-red-400 border-red-500/30"}>
                  {position.inRange ? "✓ In Range" : "⚠ Out of Range"}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Price Range and Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-black/40 p-3 rounded border border-white/5">
                  <p className="text-xs text-muted-foreground uppercase">Min Price</p>
                  <p className="font-mono text-lg font-bold text-white">{position.minPrice}</p>
                  <p className="text-[10px] text-muted-foreground">{position.token1Symbol} per {position.token0Symbol}</p>
                </div>

                <div className={`bg-black/40 p-3 rounded border ${position.inRange ? 'border-primary/50' : 'border-red-500/50'}`}>
                  <p className="text-xs text-muted-foreground uppercase">Current Price</p>
                  <p className={`font-mono text-lg font-bold ${position.inRange ? 'text-primary' : 'text-red-400'}`}>
                    {position.currentPrice}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{position.token1Symbol} per {position.token0Symbol}</p>
                </div>

                <div className="bg-black/40 p-3 rounded border border-white/5">
                  <p className="text-xs text-muted-foreground uppercase">Max Price</p>
                  <p className="font-mono text-lg font-bold text-white">{position.maxPrice}</p>
                  <p className="text-[10px] text-muted-foreground">{position.token1Symbol} per {position.token0Symbol}</p>
                </div>
              </div>

              {/* Liquidity and Fees */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-black/40 p-3 rounded border border-white/5">
                  <p className="text-xs text-muted-foreground uppercase">Amount {position.token0Symbol}</p>
                  <p className="font-mono text-lg font-bold text-white">{position.amount0}</p>
                </div>

                <div className="bg-black/40 p-3 rounded border border-white/5">
                  <p className="text-xs text-muted-foreground uppercase">Amount {position.token1Symbol}</p>
                  <p className="font-mono text-lg font-bold text-white">{position.amount1}</p>
                </div>

                <div className="bg-primary/5 p-3 rounded border border-primary/30">
                  <p className="text-xs text-muted-foreground uppercase">Accumulated Fees</p>
                  <p className="font-mono text-lg font-bold text-primary">{position.feesAccumulated}</p>
                  <p className="text-[10px] text-primary/70">Claimable rewards</p>
                </div>
              </div>

              {/* Total Value */}
              <div className="bg-black/40 p-4 rounded border border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase">Position Value</p>
                  <p className="text-2xl font-mono font-bold text-white">${position.totalValue}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-primary/30" />
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3 pt-2">
                {/* Claim Rewards Button */}
                <Button 
                  className="w-full bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 transition-all font-semibold"
                  onClick={() => handleClaimRewards(position.id)}
                  disabled={claimingId === position.id || parseFloat(position.feesAccumulated) === 0}
                  data-testid={`button-claim-rewards-${position.id}`}
                >
                  {claimingId === position.id ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" /> Claiming...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-4 h-4 mr-2" /> Claim Both Tokens • {(parseFloat(position.feesAccumulated) / 2).toFixed(4)} {position.token0Symbol} + {(parseFloat(position.feesAccumulated) / 2).toFixed(4)} {position.token1Symbol}
                    </>
                  )}
                </Button>

                {/* Close Position */}
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-all"
                      data-testid={`button-close-position-${position.id}`}
                    >
                      <X className="w-4 h-4 mr-2" /> Close Position
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-black border border-primary/20">
                    <DialogHeader>
                      <DialogTitle className="text-white">Close Position?</DialogTitle>
                    </DialogHeader>
                    <p className="text-muted-foreground">
                      This will close your entire {position.pair} position and withdraw all liquidity.
                    </p>
                    <div className="flex gap-3 mt-6">
                      <Button 
                        variant="outline" 
                        className="flex-1 border-white/10 hover:bg-white/5"
                      >
                        Cancel
                      </Button>
                      <Button 
                        className="flex-1 bg-red-500 hover:bg-red-600"
                        onClick={() => handleClosePosition(position.id)}
                        disabled={closingId === position.id}
                      >
                        {closingId === position.id ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        {closingId === position.id ? "Closing..." : "Close Position"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Withdraw Options */}
                <div className="grid grid-cols-4 gap-2">
                  {[25, 50, 75, 100].map((percentage) => (
                    <Button
                      key={percentage}
                      variant="outline"
                      className={`text-xs border-primary/30 hover:bg-primary/10 ${percentage === 100 ? 'col-span-2 md:col-span-1' : ''}`}
                      onClick={() => handleWithdraw(position.id, percentage)}
                      disabled={withdrawingId === `${position.id}-${percentage}`}
                      data-testid={`button-withdraw-${position.id}-${percentage}`}
                    >
                      {withdrawingId === `${position.id}-${percentage}` ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <>
                          <LogOut className="w-3 h-3 mr-1" /> {percentage}%
                        </>
                      )}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {positions.length === 0 && (
        <Card className="glass-panel border-none">
          <CardContent className="p-12 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">No open positions yet</p>
            <p className="text-sm text-muted-foreground mt-2">Start by adding liquidity to a pool</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
