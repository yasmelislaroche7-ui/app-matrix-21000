import { useParams, Link } from "wouter";
import { POOLS } from "@/lib/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowDown, TrendingUp, Activity, Wallet, Info } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Pool() {
  const { id } = useParams();
  const pool = POOLS[id as string];
  const [amount0, setAmount0] = useState("");
  const [amount1, setAmount1] = useState("");

  if (!pool) {
    return <div className="p-8 text-center">Pool not found</div>;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="flex -space-x-2">
              <div className="w-10 h-10 rounded-full bg-card border-2 border-background flex items-center justify-center text-lg shadow-sm z-10">
                {pool.token0.icon}
              </div>
              <div className="w-10 h-10 rounded-full bg-card border-2 border-background flex items-center justify-center text-lg shadow-sm z-0">
                {pool.token1.icon}
              </div>
            </div>
            <h1 className="text-3xl font-display font-bold">{pool.pair}</h1>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground text-sm font-mono">
            <span className="bg-primary/5 px-2 py-0.5 rounded-md text-primary border border-primary/20">V3 Pool</span>
            <span className="bg-primary/5 px-2 py-0.5 rounded-md text-primary">0.3% Fee Tier</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-green-600">
              <Activity className="w-3 h-3" /> Active
            </span>
          </div>
        </div>
        <Button variant="outline" className="gap-2 font-mono">
          <Wallet className="w-4 h-4" />
          0x3f...9a21
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Stats & Chart */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground mb-1">TVL</p>
                <p className="text-xl md:text-2xl font-mono font-semibold">{pool.tvl}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground mb-1">Volume (24h)</p>
                <p className="text-xl md:text-2xl font-mono font-semibold">{pool.volume24h}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground mb-1">APY</p>
                <p className="text-xl md:text-2xl font-mono font-semibold text-green-600">{pool.apy}</p>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <Card className="overflow-hidden border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Price History</span>
                <span className="text-sm font-normal font-mono text-muted-foreground">
                  1 {pool.token0.symbol} = {pool.price}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={pool.chartData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="time" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    dy={10}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2} 
                    dot={false}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Swap/Add Liquidity Interface */}
        <div className="space-y-6">
          <Card className="border-none shadow-xl bg-card/80 backdrop-blur-sm sticky top-8">
            <CardHeader>
              <CardTitle>Swap</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">You pay</span>
                  <span className="font-mono text-muted-foreground">Bal: 240.5</span>
                </div>
                <div className="relative">
                  <Input 
                    type="number" 
                    placeholder="0.0" 
                    className="pl-4 pr-24 h-14 text-lg font-mono bg-secondary/50 border-transparent focus:border-primary"
                    value={amount0}
                    onChange={(e) => setAmount0(e.target.value)}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 px-2 py-1 rounded-md bg-background shadow-xs">
                    <span>{pool.token0.icon}</span>
                    <span className="font-semibold text-sm">{pool.token0.symbol}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center -my-2 relative z-10">
                <div className="bg-card p-2 rounded-full border shadow-sm">
                  <ArrowDown className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">You receive</span>
                  <span className="font-mono text-muted-foreground">Bal: 0.00</span>
                </div>
                <div className="relative">
                  <Input 
                    type="number" 
                    placeholder="0.0" 
                    className="pl-4 pr-24 h-14 text-lg font-mono bg-secondary/50 border-transparent focus:border-primary"
                    value={amount1}
                    onChange={(e) => setAmount1(e.target.value)}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 px-2 py-1 rounded-md bg-background shadow-xs">
                    <span>{pool.token1.icon}</span>
                    <span className="font-semibold text-sm">{pool.token1.symbol}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Button className="w-full h-12 text-lg font-medium shadow-lg hover:shadow-xl transition-all">
                  Swap
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-900/50 flex gap-3 items-start">
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="text-sm text-blue-800 dark:text-blue-300">
              Verify your World ID to receive gas-free swaps on this pool. <Link href="/profile" className="underline font-medium">Verify now</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
