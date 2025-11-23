import { useState, useEffect } from "react";
import { Zap, TrendingUp, Gift, ArrowDownUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { toast } = useToast();
  const [poolData, setPoolData] = useState<any>(null);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [processing, setProcessing] = useState(false);
  const walletAddress = "0x123456789..."; // Mock wallet

  useEffect(() => {
    // Mock data
    setPoolData({
      totalCapital: "150000.00",
      currentValue: "157500.00",
      totalGains: "7500.00",
      userCount: 42,
      tradingPair: "USDC/ETH",
      reserveBalance: "37500.00",
      maxDrawdown: 5,
      stopLossTriggered: false,
      recoveryMode: false,
      targetApy: 1000
    });

    setUserInfo({
      depositAmount: "5000.00",
      sharePercentage: "3.33",
      rewards: {
        totalEarned: "250.00",
        claimed: "50.00",
        pending: "200.00"
      }
    });

    setLoading(false);
  }, []);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid amount",
        className: "border-red-500/50 bg-black/90"
      });
      return;
    }

    setProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const amount = parseFloat(depositAmount);
      const commission = amount * 0.01;
      const netDeposit = amount - commission;
      
      const newDeposit = parseFloat(userInfo.depositAmount) + netDeposit;
      const newPoolTotal = parseFloat(poolData.totalCapital) + netDeposit;
      
      setUserInfo((prev: any) => ({
        ...prev,
        depositAmount: newDeposit.toFixed(2)
      }));

      setPoolData((prev: any) => ({
        ...prev,
        totalCapital: newPoolTotal.toFixed(2),
        currentValue: newPoolTotal.toFixed(2)
      }));

      toast({
        title: "Deposit Successful!",
        description: `$${amount.toFixed(2)} USDC added (1% commission: $${commission.toFixed(2)})`,
        className: "border-green-500/50 bg-black/90"
      });

      setDepositAmount("");
      setShowDepositModal(false);
    } catch (error: any) {
      toast({
        title: "Deposit Failed",
        description: error.message,
        className: "border-red-500/50 bg-black/90"
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid amount",
        className: "border-red-500/50 bg-black/90"
      });
      return;
    }

    if (parseFloat(withdrawAmount) > parseFloat(userInfo.depositAmount)) {
      toast({
        title: "Insufficient Balance",
        description: `You only have $${parseFloat(userInfo.depositAmount).toFixed(2)} deposited`,
        className: "border-red-500/50 bg-black/90"
      });
      return;
    }

    setProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newDeposit = parseFloat(userInfo.depositAmount) - parseFloat(withdrawAmount);
      const newPoolTotal = parseFloat(poolData.totalCapital) - parseFloat(withdrawAmount);
      
      setUserInfo((prev: any) => ({
        ...prev,
        depositAmount: newDeposit.toFixed(2)
      }));

      setPoolData((prev: any) => ({
        ...prev,
        totalCapital: newPoolTotal.toFixed(2),
        currentValue: newPoolTotal.toFixed(2)
      }));

      toast({
        title: "Withdrawal Successful!",
        description: `$${parseFloat(withdrawAmount).toFixed(2)} USDC withdrawn`,
        className: "border-green-500/50 bg-black/90"
      });

      setWithdrawAmount("");
      setShowWithdrawModal(false);
    } catch (error: any) {
      toast({
        title: "Withdrawal Failed",
        description: error.message,
        className: "border-red-500/50 bg-black/90"
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleClaimRewards = async () => {
    if (parseFloat(userInfo.rewards.pending) <= 0) {
      toast({
        title: "No Rewards",
        description: "You have no pending rewards to claim",
        className: "border-yellow-500/50 bg-black/90"
      });
      return;
    }

    setProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const pendingRewards = parseFloat(userInfo.rewards.pending);
      
      setUserInfo((prev: any) => ({
        ...prev,
        rewards: {
          ...prev.rewards,
          claimed: (parseFloat(prev.rewards.claimed) + pendingRewards).toFixed(2),
          pending: "0.00"
        }
      }));

      toast({
        title: "Rewards Claimed!",
        description: `$${pendingRewards.toFixed(2)} USDC claimed`,
        className: "border-green-500/50 bg-black/90"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        className: "border-red-500/50 bg-black/90"
      });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-primary/50">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-4xl font-display font-bold text-primary">Trading Pool</h1>
        <p className="text-primary/60 mt-2">Shared investment pool with automated trading</p>
      </div>

      {/* Safety Status */}
      {(poolData.stopLossTriggered || poolData.recoveryMode) && (
        <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-lg p-4">
          <p className="text-yellow-400 font-bold">⚠️ Safety Alert</p>
          {poolData.stopLossTriggered && <p className="text-yellow-400 text-sm mt-1">Stop Loss activated - Market volatility detected</p>}
          {poolData.recoveryMode && <p className="text-yellow-400 text-sm">Recovery mode active - Using reserve to stabilize</p>}
        </div>
      )}

      {/* Pool Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Pool Capital</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">${parseFloat(poolData.totalCapital).toFixed(2)}</div>
            <p className="text-xs text-primary/50 mt-1">{poolData.userCount} investors</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Pool Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">${parseFloat(poolData.currentValue).toFixed(2)}</div>
            <p className="text-xs text-green-500 mt-1">+${parseFloat(poolData.totalGains).toFixed(2)}</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Your Deposit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">${parseFloat(userInfo.depositAmount).toFixed(2)}</div>
            <p className="text-xs text-primary/50 mt-1">{parseFloat(userInfo.sharePercentage).toFixed(2)}% of pool</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Your Rewards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-500">${parseFloat(userInfo.rewards.pending).toFixed(2)}</div>
            <p className="text-xs text-yellow-500/50 mt-1">Pending claim</p>
          </CardContent>
        </Card>
      </div>

      {/* Safety Protections */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-blue-500/30 bg-blue-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-400">Reserve Fund</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">${parseFloat(poolData.reserveBalance || "0").toFixed(2)}</div>
            <p className="text-xs text-blue-400/50 mt-1">25% for recovery</p>
          </CardContent>
        </Card>

        <Card className="border-purple-500/30 bg-purple-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-400">Target APY</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-400">{poolData.targetApy}%</div>
            <p className="text-xs text-purple-400/50 mt-1">Annual yield target</p>
          </CardContent>
        </Card>

        <Card className="border-green-500/30 bg-green-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-400">Max Drawdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">{poolData.maxDrawdown}%</div>
            <p className="text-xs text-green-400/50 mt-1">Stop loss threshold</p>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Button
          onClick={() => setShowDepositModal(true)}
          className="gap-2 bg-green-500/20 text-green-400 border border-green-500/50 hover:bg-green-500/30"
          data-testid="button-deposit"
        >
          <ArrowDownUp className="w-4 h-4" />
          Deposit
        </Button>
        
        <Button
          onClick={() => setShowWithdrawModal(true)}
          className="gap-2 bg-blue-500/20 text-blue-400 border border-blue-500/50 hover:bg-blue-500/30"
          data-testid="button-withdraw"
        >
          <ArrowDownUp className="w-4 h-4" />
          Withdraw
        </Button>
        
        <Button
          onClick={handleClaimRewards}
          disabled={parseFloat(userInfo.rewards.pending) === 0 || processing}
          className="gap-2 bg-yellow-500/20 text-yellow-400 border border-yellow-500/50 hover:bg-yellow-500/30"
          data-testid="button-claim-rewards"
        >
          <Gift className="w-4 h-4" />
          Claim Rewards
        </Button>
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <Card className="border-primary/20 bg-black/40 p-4">
          <CardHeader>
            <CardTitle className="text-primary">Add to Investment Pool</CardTitle>
            <CardDescription className="text-primary/50">Your deposit will be invested in the pool</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleDeposit} className="space-y-4">
              <div>
                <label className="text-sm text-primary/70 mb-2 block">Amount (USDC)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="bg-black/60 border-primary/30 text-primary"
                  disabled={processing}
                  data-testid="input-deposit-amount"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDepositModal(false)}
                  className="border-primary/30"
                  disabled={processing}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-green-500 text-black hover:bg-green-600"
                  disabled={processing}
                  data-testid="button-confirm-deposit"
                >
                  {processing ? "Processing..." : "Confirm Deposit"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <Card className="border-primary/20 bg-black/40 p-4">
          <CardHeader>
            <CardTitle className="text-primary">Withdraw from Pool</CardTitle>
            <CardDescription className="text-primary/50">Max: ${parseFloat(userInfo.depositAmount).toFixed(2)}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <label className="text-sm text-primary/70 mb-2 block">Amount (USDC)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="bg-black/60 border-primary/30 text-primary"
                  disabled={processing}
                  data-testid="input-withdraw-amount"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowWithdrawModal(false)}
                  className="border-primary/30"
                  disabled={processing}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-blue-500 text-black hover:bg-blue-600"
                  disabled={processing}
                  data-testid="button-confirm-withdraw"
                >
                  {processing ? "Processing..." : "Confirm Withdrawal"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Reward Distribution Info */}
      <Card className="border-primary/20 bg-black/40 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-primary font-bold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              How It Works
            </h3>
            <ul className="text-sm text-primary/70 space-y-2">
              <li>✓ All deposits join one shared pool</li>
              <li>✓ Bot invests total pool in trading pairs</li>
              <li>✓ Gains distributed automatically</li>
              <li>✓ 5% to platform, 95% to users</li>
              <li>✓ Your share = your deposit %</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-primary font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Your Share
            </h3>
            <div className="bg-primary/10 rounded-lg p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-primary/60">Your Deposit</span>
                <span className="text-primary font-bold">${parseFloat(userInfo.depositAmount).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-primary/60">Pool Share</span>
                <span className="text-primary font-bold">{parseFloat(userInfo.sharePercentage).toFixed(2)}%</span>
              </div>
              <div className="border-t border-primary/20 pt-3 flex justify-between text-sm">
                <span className="text-primary/60">Your Total Earnings</span>
                <span className="text-green-400 font-bold">${parseFloat(userInfo.rewards.totalEarned).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Trading Pairs */}
      <div>
        <h2 className="text-2xl font-display font-bold text-primary mb-4">Trading Pairs</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {["USDC/ETH", "USDC/WBTC", "USDC/WETH", "USDC/WLD", "USDC/SUSHI"].map(pair => (
            <Card key={pair} className="border-primary/20 bg-black/40">
              <CardContent className="p-4 text-center">
                <p className="text-primary font-bold">{pair}</p>
                <p className="text-xs text-primary/50 mt-1">Active</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
