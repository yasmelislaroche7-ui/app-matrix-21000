import { useState, useEffect } from "react";
import { BarChart3, ArrowDownUp, Gift, Zap, TrendingUp, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { toast } = useToast();
  const [bot, setBot] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    // Mock bot data - In real app, fetch from API
    setBot({
      id: "bot-1",
      walletAddress: "0x123456789...",
      status: "active",
      depositedAmount: "5000.00",
      currentBalance: "5500.00",
      totalRewards: "250.00",
      profitLoss: "500.00",
      profitLossPercentage: "10.00",
      totalTrades: 45,
      winRate: "68.89"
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
      // Simulate deposit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setBot((prev: any) => ({
        ...prev,
        depositedAmount: (parseFloat(prev.depositedAmount) + parseFloat(depositAmount)).toFixed(2),
        currentBalance: (parseFloat(prev.currentBalance) + parseFloat(depositAmount)).toFixed(2)
      }));

      toast({
        title: "Deposit Successful!",
        description: `$${parseFloat(depositAmount).toFixed(2)} USDC deposited`,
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

    if (parseFloat(withdrawAmount) > parseFloat(bot.currentBalance)) {
      toast({
        title: "Insufficient Balance",
        description: `You only have $${parseFloat(bot.currentBalance).toFixed(2)} available`,
        className: "border-red-500/50 bg-black/90"
      });
      return;
    }

    setProcessing(true);
    try {
      // Simulate withdrawal
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setBot((prev: any) => ({
        ...prev,
        currentBalance: (parseFloat(prev.currentBalance) - parseFloat(withdrawAmount)).toFixed(2),
        depositedAmount: Math.max(0, parseFloat(prev.depositedAmount) - parseFloat(withdrawAmount)).toFixed(2)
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
    setProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const rewardAmount = parseFloat(bot.totalRewards);
      setBot((prev: any) => ({
        ...prev,
        currentBalance: (parseFloat(prev.currentBalance) + rewardAmount).toFixed(2),
        totalRewards: "0.00"
      }));

      toast({
        title: "Rewards Claimed!",
        description: `$${rewardAmount.toFixed(2)} USDC rewards claimed`,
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
      <div className="space-y-4">
        <div>
          <h1 className="text-4xl font-display font-bold text-primary">Trading Bot Dashboard</h1>
          <p className="text-primary/60 mt-2">AI-powered automated trading on World Chain</p>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Deposited</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">${parseFloat(bot.depositedAmount).toFixed(2)}</div>
            <p className="text-xs text-primary/50 mt-1">Capital</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Current Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">${parseFloat(bot.currentBalance).toFixed(2)}</div>
            <p className="text-xs text-primary/50 mt-1">Available</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Profit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">${parseFloat(bot.profitLoss).toFixed(2)}</div>
            <p className="text-xs text-green-500/50 mt-1">{parseFloat(bot.profitLossPercentage).toFixed(2)}%</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Rewards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-500">${parseFloat(bot.totalRewards).toFixed(2)}</div>
            <p className="text-xs text-yellow-500/50 mt-1">Available</p>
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
          disabled={parseFloat(bot.totalRewards) === 0 || processing}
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
            <CardTitle className="text-primary">Deposit USDC</CardTitle>
            <CardDescription className="text-primary/50">Add funds to your trading bot</CardDescription>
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
            <CardTitle className="text-primary">Withdraw USDC</CardTitle>
            <CardDescription className="text-primary/50">Max: ${parseFloat(bot.currentBalance).toFixed(2)}</CardDescription>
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

      {/* Trading Pairs Section */}
      <div>
        <h2 className="text-2xl font-display font-bold text-primary flex items-center gap-2 mb-4">
          <Zap className="w-6 h-6" />
          Auto Trading Pairs
        </h2>
        <p className="text-primary/60 mb-4">Your bot automatically invests across these verified pairs</p>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {["USDC/ETH", "USDC/WBTC", "USDC/WETH", "USDC/WLD", "USDC/SUSHI"].map(pair => (
            <Card key={pair} className="border-primary/20 bg-black/40 hover:border-primary/50 transition-colors">
              <CardContent className="p-4 text-center">
                <p className="text-primary font-bold">{pair}</p>
                <p className="text-xs text-primary/50 mt-1">Active</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Total Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">{bot.totalTrades}</p>
            <p className="text-xs text-primary/50 mt-1">Executed</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Win Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">{bot.winRate}%</p>
            <p className="text-xs text-primary/50 mt-1">Successful</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={bot.status === "active" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}>
              {bot.status === "active" ? "● Active" : "⏸ Paused"}
            </Badge>
            <p className="text-xs text-primary/50 mt-2">Live Trading</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
