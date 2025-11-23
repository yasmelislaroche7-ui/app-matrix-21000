import { useState, useEffect } from "react";
import { BarChart3, Plus, Zap, TrendingUp, Activity, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

interface Bot {
  id: string;
  name: string;
  tradingPair: string;
  status: string;
  currentBalance: string;
  profitLoss: string;
  profitLossPercentage: string;
}

export default function Dashboard() {
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalProfit, setTotalProfit] = useState("0");

  useEffect(() => {
    // Mock data for demo
    setBots([
      {
        id: "bot-1",
        name: "ETH Scalper",
        tradingPair: "USDC/ETH",
        status: "active",
        currentBalance: "5500.00",
        profitLoss: "500.00",
        profitLossPercentage: "10.00"
      },
      {
        id: "bot-2",
        name: "WLD Momentum",
        tradingPair: "USDC/WLD",
        status: "paused",
        currentBalance: "2900.00",
        profitLoss: "-100.00",
        profitLossPercentage: "-3.33"
      }
    ]);
    setLoading(false);
  }, []);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-display font-bold text-primary">Trading Bot Dashboard</h1>
            <p className="text-primary/60 mt-2">AI-powered automated trading on World Chain</p>
          </div>
          <Link href="/create">
            <Button className="gap-2 bg-primary text-black hover:bg-primary/80">
              <Plus className="w-4 h-4" />
              Create Bot
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Active Bots</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{bots.filter(b => b.status === "active").length}</div>
            <p className="text-xs text-primary/50 mt-1">Running</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Total Capital</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">$8,400</div>
            <p className="text-xs text-primary/50 mt-1">Deployed</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Total Profit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">$400.00</div>
            <p className="text-xs text-green-500/50 mt-1">4.76% return</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Win Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">68%</div>
            <p className="text-xs text-primary/50 mt-1">Successful trades</p>
          </CardContent>
        </Card>
      </div>

      {/* Bots List */}
      <div>
        <div className="mb-4">
          <h2 className="text-2xl font-display font-bold text-primary flex items-center gap-2">
            <Zap className="w-6 h-6" />
            Your Trading Bots
          </h2>
        </div>

        {loading ? (
          <Card className="border-primary/20 bg-black/40">
            <CardContent className="p-8 text-center text-primary/50">
              Loading bots...
            </CardContent>
          </Card>
        ) : bots.length === 0 ? (
          <Card className="border-primary/20 bg-black/40">
            <CardContent className="p-12 text-center">
              <AlertCircle className="w-12 h-12 text-primary/50 mx-auto mb-4" />
              <p className="text-primary/70 mb-4">No trading bots yet</p>
              <Link href="/create">
                <Button className="gap-2 bg-primary text-black">
                  <Plus className="w-4 h-4" />
                  Create Your First Bot
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {bots.map((bot) => (
              <Link key={bot.id} href={`/bot/${bot.id}`}>
                <Card className="border-primary/20 bg-black/40 hover:border-primary/50 transition-colors cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-primary">{bot.name}</CardTitle>
                        <CardDescription className="text-primary/50">{bot.tradingPair}</CardDescription>
                      </div>
                      <Badge 
                        className={`${
                          bot.status === "active" 
                            ? "bg-green-500/20 text-green-400 border-green-500" 
                            : "bg-yellow-500/20 text-yellow-400 border-yellow-500"
                        }`}
                      >
                        {bot.status === "active" ? "● Active" : "⏸ Paused"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-primary/50 mb-1">Balance</p>
                        <p className="text-lg font-bold text-primary">${parseFloat(bot.currentBalance).toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-primary/50 mb-1">P&L</p>
                        <p className={`text-lg font-bold ${parseFloat(bot.profitLoss) >= 0 ? "text-green-500" : "text-red-500"}`}>
                          ${parseFloat(bot.profitLoss).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-primary/50 mb-1">Return</p>
                        <p className={`text-lg font-bold ${parseFloat(bot.profitLossPercentage) >= 0 ? "text-green-500" : "text-red-500"}`}>
                          {parseFloat(bot.profitLossPercentage).toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
