import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Zap, TrendingUp, Activity, BarChart3, Play, Pause, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function BotDetails() {
  const [, navigate] = useLocation();
  const { botId } = useParams() as { botId: string };
  const [bot, setBot] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState<any>(null);

  useEffect(() => {
    const loadBotDetails = async () => {
      setLoading(true);
      // Mock data
      setBot({
        id: botId,
        name: "ETH Scalper",
        tradingPair: "USDC/ETH",
        status: "active",
        currentBalance: "5500.00",
        baseAmount: "5000",
        profitLoss: "500.00",
        profitLossPercentage: "10.00",
        riskLevel: "medium",
        maxTradeSize: "500",
        minProfitTarget: "2",
        stopLossLevel: "3",
        totalTrades: 45,
        winRate: "68.89"
      });

      setAnalysis({
        marketTrend: "bullish",
        sentimentScore: "65",
        confidence: "85",
        recommendation: "strong_buy",
        analysis: "ETH showing strong bullish momentum with support at $2400. AI recommends moderate position increase."
      });
      setLoading(false);
    };

    loadBotDetails();
  }, [botId]);

  if (loading || !bot) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-primary/50">Loading bot details...</p>
      </div>
    );
  }

  const chartData = [
    { time: "00:00", value: 5000 },
    { time: "04:00", value: 5150 },
    { time: "08:00", value: 5200 },
    { time: "12:00", value: 5350 },
    { time: "16:00", value: 5450 },
    { time: "20:00", value: 5500 }
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate("/")}
          className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-primary" />
        </button>
        <div className="flex-1">
          <h1 className="text-4xl font-display font-bold text-primary">{bot.name}</h1>
          <p className="text-primary/60 mt-1">{bot.tradingPair} • {bot.riskLevel} risk</p>
        </div>
        <Badge className={bot.status === "active" ? "bg-green-500/20 text-green-400 border-green-500" : "bg-yellow-500/20 text-yellow-400"}>
          {bot.status === "active" ? "● Active" : "⏸ Paused"}
        </Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Current Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">${parseFloat(bot.currentBalance).toFixed(2)}</p>
            <p className="text-xs text-primary/50 mt-1">Initial: ${parseFloat(bot.baseAmount).toFixed(2)}</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Total P&L</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-500">${parseFloat(bot.profitLoss).toFixed(2)}</p>
            <p className="text-xs text-green-500/50 mt-1">{parseFloat(bot.profitLossPercentage).toFixed(2)}% return</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Total Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">{bot.totalTrades}</p>
            <p className="text-xs text-primary/50 mt-1">Win rate: {bot.winRate}%</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Last Update</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">5min ago</p>
            <p className="text-xs text-primary/50 mt-1">Live trading</p>
          </CardContent>
        </Card>
      </div>

      {/* Portfolio Chart */}
      <Card className="border-primary/20 bg-black/40">
        <CardHeader>
          <CardTitle className="text-primary flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Portfolio Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(34, 197, 94, 0.1)" />
              <XAxis dataKey="time" stroke="rgba(34, 197, 94, 0.5)" />
              <YAxis stroke="rgba(34, 197, 94, 0.5)" />
              <Tooltip 
                contentStyle={{ backgroundColor: "rgba(0, 0, 0, 0.8)", border: "1px solid rgba(34, 197, 94, 0.3)" }}
                formatter={(value: any) => `$${value.toFixed(2)}`}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#22c55e" 
                strokeWidth={2}
                dot={{ fill: "#22c55e", r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* AI Analysis */}
      {analysis && (
        <Card className="border-primary/20 bg-black/40 border-primary/40">
          <CardHeader>
            <CardTitle className="text-primary flex items-center gap-2">
              <Zap className="w-5 h-5" />
              AI Market Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-primary/50 mb-1">Market Trend</p>
                <Badge className="bg-green-500/20 text-green-400 border-green-500 capitalize">
                  {analysis.marketTrend}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-primary/50 mb-1">Sentiment</p>
                <p className="text-lg font-bold text-primary">{analysis.sentimentScore}</p>
              </div>
              <div>
                <p className="text-xs text-primary/50 mb-1">Confidence</p>
                <p className="text-lg font-bold text-primary">{analysis.confidence}%</p>
              </div>
              <div>
                <p className="text-xs text-primary/50 mb-1">Recommendation</p>
                <Badge className="bg-primary/20 text-primary border-primary capitalize">
                  {analysis.recommendation.replace(/_/g, " ")}
                </Badge>
              </div>
            </div>
            <p className="text-sm text-primary/70 p-3 bg-primary/5 rounded-lg border border-primary/20">
              {analysis.analysis}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant="outline"
          className="gap-2 border-primary/30 text-primary hover:bg-primary/10"
        >
          <Pause className="w-4 h-4" />
          {bot.status === "active" ? "Pause Bot" : "Resume Bot"}
        </Button>
        <Button
          variant="outline"
          className="gap-2 border-red-500/30 text-red-400 hover:bg-red-500/10"
        >
          Stop Bot
        </Button>
        <Button
          className="gap-2 bg-primary text-black hover:bg-primary/80 flex-1 sm:flex-none"
        >
          <Activity className="w-4 h-4" />
          View Orders
        </Button>
      </div>
    </div>
  );
}
