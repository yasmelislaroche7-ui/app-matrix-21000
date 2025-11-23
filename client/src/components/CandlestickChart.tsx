import { useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp } from "lucide-react";

export interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface CandlestickChartProps {
  data: CandleData[];
  title?: string;
  timeframe?: "15M" | "1H" | "4H" | "1D" | "1W";
  onTimeframeChange?: (timeframe: string) => void;
}

// Genera datos de velas mock para demostración
export function generateMockCandleData(count: number = 30): CandleData[] {
  const data: CandleData[] = [];
  let price = 2.45;

  for (let i = 0; i < count; i++) {
    const change = (Math.random() - 0.5) * 0.15;
    const open = price;
    const close = price + change;
    const high = Math.max(open, close) + Math.random() * 0.1;
    const low = Math.min(open, close) - Math.random() * 0.1;
    const volume = Math.random() * 1000000 + 500000;

    data.push({
      time: `${String(i).padStart(2, "0")}:00`,
      open: parseFloat(open.toFixed(4)),
      high: parseFloat(high.toFixed(4)),
      low: parseFloat(low.toFixed(4)),
      close: parseFloat(close.toFixed(4)),
      volume: parseFloat((volume / 1000000).toFixed(2)),
    });

    price = close;
  }

  return data;
}

// Custom shape para renderizar velas
const CandleStick = (props: any) => {
  const { x, y, width, height, payload } = props;

  if (!payload) return null;

  const { open, close, high, low } = payload;
  const yScale = props.yAxis.scale;

  const xPos = x + width / 2;
  const bodyTop = Math.min(yScale(open), yScale(close));
  const bodyHeight = Math.abs(yScale(open) - yScale(close)) || 2;

  const isGreen = close >= open;
  const color = isGreen ? "#10b981" : "#ef4444";

  return (
    <g>
      {/* Wick (pábilo) */}
      <line x1={xPos} y1={yScale(high)} x2={xPos} y2={yScale(low)} stroke={color} strokeWidth={1} />
      {/* Body */}
      <rect
        x={xPos - width / 3}
        y={bodyTop}
        width={(width / 3) * 2}
        height={Math.max(bodyHeight, 2)}
        fill={color}
        stroke={color}
        strokeWidth={1}
      />
    </g>
  );
};

// Tooltip personalizado
function CustomTooltip(props: any) {
  const { active, payload } = props;

  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isGreen = data.close >= data.open;

    return (
      <div className="bg-background/95 border border-border rounded-lg p-3 shadow-lg">
        <p className="text-xs font-semibold text-muted-foreground mb-2">{data.time}</p>
        <div className="space-y-1 text-xs">
          <p className="text-white">
            Open: <span className="font-semibold">${data.open.toFixed(4)}</span>
          </p>
          <p className="text-white">
            High: <span className="font-semibold">${data.high.toFixed(4)}</span>
          </p>
          <p className="text-white">
            Low: <span className="font-semibold">${data.low.toFixed(4)}</span>
          </p>
          <p className={isGreen ? "text-emerald-400" : "text-red-400"}>
            Close: <span className="font-semibold">${data.close.toFixed(4)}</span>
          </p>
          <p className="text-cyan-400 pt-1">
            Volume: <span className="font-semibold">{data.volume.toFixed(2)}M</span>
          </p>
        </div>
      </div>
    );
  }

  return null;
}

export default function CandlestickChart({
  data,
  title = "Trading Chart",
  timeframe = "1H",
  onTimeframeChange,
}: CandlestickChartProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>(timeframe);

  // Calcular estadísticas
  const stats = useMemo(() => {
    const closes = data.map((d) => d.close);
    const high = Math.max(...closes);
    const low = Math.min(...closes);
    const avg = closes.reduce((a, b) => a + b) / closes.length;
    const change = ((data[data.length - 1].close - data[0].open) / data[0].open) * 100;

    return { high, low, avg, change };
  }, [data]);

  const handleTimeframeChange = (tf: string) => {
    setSelectedTimeframe(tf);
    onTimeframeChange?.(tf);
  };

  return (
    <Card className="border-border/30 bg-gradient-to-br from-card/50 to-card/20 backdrop-blur">
      <CardHeader className="border-b border-border/20 pb-4">
        <div className="flex justify-between items-start mb-4">
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              {title}
            </CardTitle>
            <CardDescription className="text-sm">Professional trading candlestick analysis</CardDescription>
          </div>
          <div className="text-right">
            <div className={stats.change >= 0 ? "text-emerald-400" : "text-red-400"}>
              <p className="text-lg font-bold">${stats.avg.toFixed(4)}</p>
              <p className="text-xs font-semibold">{stats.change >= 0 ? "+" : ""}{stats.change.toFixed(2)}%</p>
            </div>
          </div>
        </div>

        {/* Timeframe buttons */}
        <div className="flex gap-2">
          {["15M", "1H", "4H", "1D", "1W"].map((tf) => (
            <Button
              key={tf}
              size="sm"
              variant={selectedTimeframe === tf ? "default" : "outline"}
              className={`h-7 text-[10px] px-2 ${
                selectedTimeframe === tf
                  ? "bg-primary text-white"
                  : "border-border/40 text-muted-foreground hover:bg-muted/50"
              }`}
              onClick={() => handleTimeframeChange(tf)}
              data-testid={`button-timeframe-${tf}`}
            >
              {tf}
            </Button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        {/* Price Chart with Candlesticks */}
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
            >
              <defs>
                <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />

              <XAxis
                dataKey="time"
                stroke="#9ca3af"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />

              <YAxis
                stroke="#9ca3af"
                tick={{ fontSize: 12 }}
                domain={["dataMin - 0.02", "dataMax + 0.02"]}
                width={60}
              />

              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(139, 92, 246, 0.1)" }} />

              {/* Close price line */}
              <Line
                type="monotone"
                dataKey="close"
                stroke="#60a5fa"
                dot={false}
                strokeWidth={2}
                isAnimationActive={false}
              />

              {/* High-Low range visualization */}
              <Line
                type="stepAfter"
                dataKey="high"
                stroke="transparent"
                dot={false}
                strokeWidth={0}
              />
              <Line
                type="stepAfter"
                dataKey="low"
                stroke="transparent"
                dot={false}
                strokeWidth={0}
              />

              <Legend wrapperStyle={{ paddingTop: "20px" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Volume Chart */}
        <div className="h-24 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
              <XAxis dataKey="time" hide={true} />
              <YAxis hide={true} />
              <Bar
                dataKey="volume"
                fill="url(#volumeGradient)"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-4 gap-3 p-4 rounded-lg bg-muted/30 border border-border/20">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">HIGH</p>
            <p className="text-lg font-bold text-emerald-400">${stats.high.toFixed(4)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">LOW</p>
            <p className="text-lg font-bold text-red-400">${stats.low.toFixed(4)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">AVG</p>
            <p className="text-lg font-bold text-cyan-400">${stats.avg.toFixed(4)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">CHANGE</p>
            <p className={`text-lg font-bold ${stats.change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {stats.change >= 0 ? "+" : ""}{stats.change.toFixed(2)}%
            </p>
          </div>
        </div>

        {/* Legend explanation */}
        <div className="flex gap-6 text-xs px-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-emerald-500" />
            <span className="text-muted-foreground">Bullish (Close {">"} Open)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-500" />
            <span className="text-muted-foreground">Bearish (Close {"<"} Open)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-cyan-400" />
            <span className="text-muted-foreground">Price Trend (Blue Line)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-purple-500" />
            <span className="text-muted-foreground">Volume</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
