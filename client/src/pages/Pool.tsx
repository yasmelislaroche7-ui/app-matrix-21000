import { useParams, Link } from "wouter";
import { POOLS } from "@/lib/mockData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowDown, TrendingUp, Activity, Wallet, Info, Plus, Minus, Sparkles, Settings2, AlertCircle } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export default function Pool() {
  const { id } = useParams();
  const pool = POOLS[id as string];
  
  // Swap State
  const [amount0, setAmount0] = useState("");
  const [amount1, setAmount1] = useState("");
  
  // Liquidity State
  const [minPrice, setMinPrice] = useState(pool ? (pool.currentPrice * 0.9).toFixed(2) : "0");
  const [maxPrice, setMaxPrice] = useState(pool ? (pool.currentPrice * 1.1).toFixed(2) : "0");
  const [depositAmount0, setDepositAmount0] = useState("");
  const [depositAmount1, setDepositAmount1] = useState("");
  const [feeTier, setFeeTier] = useState("0.3");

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
            <span className="flex items-center gap-1 text-green-600 bg-green-500/10 px-2 py-0.5 rounded-md border border-green-500/20">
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
            <Card className="glass-panel border-none">
              <CardContent className="p-6">
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">TVL</p>
                <p className="text-sm md:text-base font-mono text-foreground/80">{pool.tvl}</p>
              </CardContent>
            </Card>
            <Card className="glass-panel border-none">
              <CardContent className="p-6">
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Volume (24h)</p>
                <p className="text-sm md:text-base font-mono text-foreground/80">{pool.volume24h}</p>
              </CardContent>
            </Card>
            <Card className="glass-panel border-none">
              <CardContent className="p-6">
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">APY</p>
                <p className="text-lg md:text-xl font-mono font-bold text-green-500">{pool.apy}</p>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <Card className="overflow-hidden border-none shadow-lg glass-panel">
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
                      backgroundColor: 'rgba(0,0,0,0.8)', 
                      border: '1px solid hsl(var(--primary))',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,255,0,0.1)',
                      color: '#fff'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2} 
                    dot={false}
                    activeDot={{ r: 6, strokeWidth: 0, fill: "hsl(var(--primary))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Unclaimed Fees Section */}
          <Card className="bg-gradient-to-br from-secondary/50 to-background border border-primary/20 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-3 opacity-20 pointer-events-none">
               <Sparkles className="w-24 h-24 text-primary" />
             </div>
            <CardContent className="p-6 flex items-center justify-between relative z-10">
              <div>
                 <h3 className="font-display font-semibold text-lg flex items-center gap-2 text-primary">
                   <Sparkles className="w-4 h-4" /> Unclaimed Fees
                 </h3>
                 <p className="text-muted-foreground text-sm mt-1">
                   Rewards earned from your liquidity positions.
                 </p>
              </div>
              <div className="text-right">
                 <p className="text-2xl font-mono font-bold text-foreground">{pool.unclaimedFees}</p>
                 <Button size="sm" className="mt-2 bg-primary text-black hover:bg-primary/80 font-bold">Collect Rewards</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Tabs for Swap / Liquidity */}
        <div className="space-y-6">
          <Tabs defaultValue="swap" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4 bg-secondary/50">
              <TabsTrigger value="swap" className="data-[state=active]:bg-primary data-[state=active]:text-black font-medium">Swap</TabsTrigger>
              <TabsTrigger value="liquidity" className="data-[state=active]:bg-primary data-[state=active]:text-black font-medium">Add Liquidity</TabsTrigger>
            </TabsList>
            
            {/* Swap Content */}
            <TabsContent value="swap">
              <Card className="border-none shadow-xl glass-panel">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Swap
                    <Settings2 className="w-5 h-5 text-muted-foreground hover:text-primary cursor-pointer" />
                  </CardTitle>
                  <CardDescription>Trade tokens instantly</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">You pay</span>
                      <span className="font-mono text-muted-foreground text-xs">Bal: {pool.token0.balance}</span>
                    </div>
                    <div className="relative">
                      <Input 
                        type="number" 
                        placeholder="0.0" 
                        className="pl-4 pr-24 h-14 text-lg font-mono bg-black/40 border-primary/20 focus:border-primary focus-visible:ring-0"
                        value={amount0}
                        onChange={(e) => setAmount0(e.target.value)}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 px-2 py-1 rounded-md bg-secondary/50 shadow-xs border border-white/5">
                        <span>{pool.token0.icon}</span>
                        <span className="font-semibold text-sm">{pool.token0.symbol}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center -my-2 relative z-10">
                    <div className="bg-black p-2 rounded-full border border-primary/30 shadow-[0_0_10px_rgba(0,255,0,0.2)]">
                      <ArrowDown className="w-4 h-4 text-primary" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">You receive</span>
                      <span className="font-mono text-muted-foreground text-xs">Bal: {pool.token1.balance}</span>
                    </div>
                    <div className="relative">
                      <Input 
                        type="number" 
                        placeholder="0.0" 
                        className="pl-4 pr-24 h-14 text-lg font-mono bg-black/40 border-primary/20 focus:border-primary focus-visible:ring-0"
                        value={amount1}
                        onChange={(e) => setAmount1(e.target.value)}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 px-2 py-1 rounded-md bg-secondary/50 shadow-xs border border-white/5">
                        <span>{pool.token1.icon}</span>
                        <span className="font-semibold text-sm">{pool.token1.symbol}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button className="w-full h-12 text-lg font-medium shadow-[0_0_20px_rgba(0,255,0,0.3)] hover:shadow-[0_0_30px_rgba(0,255,0,0.5)] transition-all bg-primary text-black hover:bg-primary/90">
                      Swap
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Liquidity Content */}
            <TabsContent value="liquidity">
               <Card className="border-none shadow-xl glass-panel">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Add Liquidity V3
                    <div className="flex items-center gap-1 text-xs font-normal bg-primary/10 text-primary px-2 py-1 rounded border border-primary/20">
                      <AlertCircle className="w-3 h-3" /> 
                      Concentrated
                    </div>
                  </CardTitle>
                  <CardDescription>Earn fees by providing liquidity</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  
                  {/* Fee Tier Selection */}
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Fee Tier</label>
                    <div className="grid grid-cols-4 gap-2">
                      {["0.01", "0.05", "0.3", "1.0"].map((tier) => (
                        <div 
                          key={tier}
                          onClick={() => setFeeTier(tier)}
                          className={cn(
                            "cursor-pointer p-2 rounded-md border text-center transition-all",
                            feeTier === tier 
                              ? "bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(34,197,94,0.2)]" 
                              : "bg-secondary/20 border-white/5 text-muted-foreground hover:border-white/20"
                          )}
                        >
                          <div className="font-mono font-bold text-sm">{tier}%</div>
                          <div className="text-[10px] opacity-70">{tier === "0.3" ? "Best fit" : "Volatile"}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Price Range */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Set Price Range</h4>
                    <div className="flex gap-4">
                      <div className="space-y-2 flex-1">
                        <label className="text-[10px] text-muted-foreground uppercase">Min Price</label>
                        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-md border border-primary/20">
                           <Button variant="ghost" size="icon" className="h-8 w-8 rounded hover:bg-primary/20 hover:text-primary" onClick={() => setMinPrice((parseFloat(minPrice) * 0.99).toFixed(2))}><Minus className="w-3 h-3"/></Button>
                           <Input 
                            className="h-8 text-center font-mono bg-transparent border-none p-0 focus-visible:ring-0 text-sm" 
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                           />
                           <Button variant="ghost" size="icon" className="h-8 w-8 rounded hover:bg-primary/20 hover:text-primary" onClick={() => setMinPrice((parseFloat(minPrice) * 1.01).toFixed(2))}><Plus className="w-3 h-3"/></Button>
                        </div>
                        <p className="text-[10px] text-center text-muted-foreground">{pool.token1.symbol} per {pool.token0.symbol}</p>
                      </div>
                      
                      <div className="space-y-2 flex-1">
                        <label className="text-[10px] text-muted-foreground uppercase">Max Price</label>
                         <div className="flex items-center gap-1 bg-black/40 p-1 rounded-md border border-primary/20">
                           <Button variant="ghost" size="icon" className="h-8 w-8 rounded hover:bg-primary/20 hover:text-primary" onClick={() => setMaxPrice((parseFloat(maxPrice) * 0.99).toFixed(2))}><Minus className="w-3 h-3"/></Button>
                           <Input 
                            className="h-8 text-center font-mono bg-transparent border-none p-0 focus-visible:ring-0 text-sm" 
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                           />
                           <Button variant="ghost" size="icon" className="h-8 w-8 rounded hover:bg-primary/20 hover:text-primary" onClick={() => setMaxPrice((parseFloat(maxPrice) * 1.01).toFixed(2))}><Plus className="w-3 h-3"/></Button>
                        </div>
                        <p className="text-[10px] text-center text-muted-foreground">{pool.token1.symbol} per {pool.token0.symbol}</p>
                      </div>
                    </div>
                  </div>

                  {/* Deposit Amounts */}
                  <div className="space-y-4 border-t border-white/10 pt-4">
                     <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Deposit Amounts</h4>
                     
                     <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span>{pool.token0.symbol}</span>
                          <span className="font-mono text-muted-foreground">Bal: {pool.token0.balance}</span>
                        </div>
                        <div className="relative">
                          <Input 
                            type="number" 
                            placeholder="0.0" 
                            className="pl-3 pr-20 h-12 font-mono bg-black/40 border-primary/20 focus:border-primary"
                            value={depositAmount0}
                            onChange={(e) => setDepositAmount0(e.target.value)}
                          />
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-1 rounded bg-secondary/50 text-xs border border-white/5">
                            {pool.token0.icon} {pool.token0.symbol}
                          </div>
                        </div>
                     </div>

                     <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span>{pool.token1.symbol}</span>
                          <span className="font-mono text-muted-foreground">Bal: {pool.token1.balance}</span>
                        </div>
                        <div className="relative">
                          <Input 
                            type="number" 
                            placeholder="0.0" 
                            className="pl-3 pr-20 h-12 font-mono bg-black/40 border-primary/20 focus:border-primary"
                            value={depositAmount1}
                            onChange={(e) => setDepositAmount1(e.target.value)}
                          />
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-1 rounded bg-secondary/50 text-xs border border-white/5">
                            {pool.token1.icon} {pool.token1.symbol}
                          </div>
                        </div>
                     </div>
                  </div>

                  <div className="pt-2">
                    <Button className="w-full h-10 font-medium bg-primary text-black hover:bg-primary/90 shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                      Add Liquidity
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          
          <div className="bg-blue-900/20 p-4 rounded-lg border border-blue-500/30 flex gap-3 items-start backdrop-blur-md">
            <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-sm text-blue-300">
              Verify your World ID to receive gas-free swaps on this pool. <Link href="/profile" className="underline font-medium hover:text-blue-200">Verify now</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
