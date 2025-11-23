import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Zap, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CreateBot() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "My Trading Bot",
    tradingPair: "USDC/ETH",
    baseAmount: "5000",
    riskLevel: "medium",
    maxTradeSize: "500",
    minProfitTarget: "2",
    stopLossLevel: "3"
  });

  const tradingPairs = ["USDC/ETH", "USDC/WLD", "USDC/SUSHI"];
  const riskLevels = ["low", "medium", "high"];

  const handleCreateBot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/bots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          walletAddress: "0x123...", // Would be user's actual wallet
          currentBalance: formData.baseAmount,
          profitLoss: "0",
          profitLossPercentage: "0",
          status: "active",
          aiAnalysisFrequency: 300
        })
      });

      if (!response.ok) throw new Error("Failed to create bot");

      const bot = await response.json();
      toast({
        title: "Bot Created!",
        description: `${formData.name} is now trading`,
        className: "border-primary/50 bg-black/90 text-white"
      });

      navigate(`/bot/${bot.id}`, { replace: true });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        className: "border-red-500/50 bg-black/90 text-white"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/")}
          className="p-2 hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-primary" />
        </button>
        <div>
          <h1 className="text-4xl font-display font-bold text-primary">Create Trading Bot</h1>
          <p className="text-primary/60 mt-1">Configure your AI-powered trading strategy</p>
        </div>
      </div>

      <form onSubmit={handleCreateBot} className="space-y-6">
        {/* Bot Configuration */}
        <Card className="border-primary/20 bg-black/40">
          <CardHeader>
            <CardTitle className="text-primary">Bot Configuration</CardTitle>
            <CardDescription className="text-primary/50">Basic settings for your trading bot</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm text-primary/70 mb-2 block">Bot Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-black/60 border-primary/30 text-primary"
                placeholder="e.g., ETH Scalper"
              />
            </div>

            <div>
              <label className="text-sm text-primary/70 mb-2 block">Trading Pair</label>
              <select
                value={formData.tradingPair}
                onChange={(e) => setFormData({ ...formData, tradingPair: e.target.value })}
                className="w-full bg-black/60 border border-primary/30 rounded-md px-3 py-2 text-primary"
              >
                {tradingPairs.map(pair => (
                  <option key={pair} value={pair}>{pair}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-primary/70 mb-2 block">Base Amount (USDC)</label>
                <Input
                  type="number"
                  value={formData.baseAmount}
                  onChange={(e) => setFormData({ ...formData, baseAmount: e.target.value })}
                  className="bg-black/60 border-primary/30 text-primary"
                  placeholder="5000"
                />
              </div>
              <div>
                <label className="text-sm text-primary/70 mb-2 block">Max Trade Size</label>
                <Input
                  type="number"
                  value={formData.maxTradeSize}
                  onChange={(e) => setFormData({ ...formData, maxTradeSize: e.target.value })}
                  className="bg-black/60 border-primary/30 text-primary"
                  placeholder="500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Settings */}
        <Card className="border-primary/20 bg-black/40">
          <CardHeader>
            <CardTitle className="text-primary">Risk Management</CardTitle>
            <CardDescription className="text-primary/50">Set your trading parameters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm text-primary/70 mb-3 block">Risk Level</label>
              <div className="flex gap-3">
                {riskLevels.map(level => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFormData({ ...formData, riskLevel: level })}
                    className={`px-4 py-2 rounded-lg transition-colors capitalize ${
                      formData.riskLevel === level
                        ? "bg-primary text-black"
                        : "bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-primary/70 mb-2 block">Min Profit Target (%)</label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.minProfitTarget}
                  onChange={(e) => setFormData({ ...formData, minProfitTarget: e.target.value })}
                  className="bg-black/60 border-primary/30 text-primary"
                  placeholder="2"
                />
              </div>
              <div>
                <label className="text-sm text-primary/70 mb-2 block">Stop Loss Level (%)</label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.stopLossLevel}
                  onChange={(e) => setFormData({ ...formData, stopLossLevel: e.target.value })}
                  className="bg-black/60 border-primary/30 text-primary"
                  placeholder="3"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Features */}
        <Card className="border-primary/20 bg-black/40 border-primary/40">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              <CardTitle className="text-primary">AI-Powered Features</CardTitle>
            </div>
            <CardDescription className="text-primary/50">Your bot includes advanced AI capabilities</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge className="bg-primary/20 text-primary border-primary">✓</Badge>
              <span className="text-primary/70">Real-time market analysis with AI</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-primary/20 text-primary border-primary">✓</Badge>
              <span className="text-primary/70">Automatic order adjustment based on market conditions</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-primary/20 text-primary border-primary">✓</Badge>
              <span className="text-primary/70">Sentiment analysis for better timing</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-primary/20 text-primary border-primary">✓</Badge>
              <span className="text-primary/70">USDC-backed safe trading with insurance</span>
            </div>
          </CardContent>
        </Card>

        {/* Warning */}
        <div className="flex gap-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-500/80">
            <p className="font-medium mb-1">Disclaimer</p>
            <p>Trading involves risk. Start with small amounts and monitor your bot regularly. Past performance does not guarantee future results.</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-6 py-2 border border-primary/30 rounded-lg text-primary hover:bg-primary/10 transition-colors"
          >
            Cancel
          </button>
          <Button
            type="submit"
            disabled={loading}
            className="flex-1 gap-2 bg-primary text-black hover:bg-primary/80"
          >
            {loading ? "Creating..." : "Create Trading Bot"}
          </Button>
        </div>
      </form>
    </div>
  );
}
