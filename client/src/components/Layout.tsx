import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Brain, BarChart3, Settings, Shield, MessageCircle, Zap, Power } from "lucide-react";
import { useState } from "react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isPaused, setIsPaused] = useState(false);

  const navItems = [
    { href: "/bots", icon: Brain, label: "BOTS IA", emoji: "🤖" },
    { href: "/funds", icon: Brain, label: "FONDOS", emoji: "💰" },
    { href: "/rewards", icon: Brain, label: "RECOMPENSAS", emoji: "🎁" },
    { href: "/subscriptions", icon: Brain, label: "PREMIUM", emoji: "💎" },
    { href: "/accounting", icon: BarChart3, label: "CONTABILIDAD", emoji: "📊" },
    { href: "/chat", icon: MessageCircle, label: "CHAT", emoji: "💬" },
    { href: "/positions", icon: BarChart3, label: "POSICIONES", emoji: "📈" },
    { href: "/contracts", icon: Zap, label: "CONTRATOS", emoji: "⚡" },
    { href: "/profile", icon: Settings, label: "PERFIL", emoji: "⚙️" },
    { href: "/worldcoin-compliance", icon: Shield, label: "COMPLIANCE", emoji: "✓" },
    { href: "/security", icon: Shield, label: "SEGURIDAD", emoji: "🔒" },
  ];

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono overflow-hidden">
      {/* Matrix background with enhanced digital rain and visual effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Enhanced Digital Rain SVG Layer */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <style>{`
              @keyframes rainFast { 
                0% { transform: translateY(-100px); opacity: 0; } 
                5% { opacity: 1; } 
                95% { opacity: 1; } 
                100% { transform: translateY(1000px); opacity: 0; } 
              }
              @keyframes rainMedium { 
                0% { transform: translateY(-100px); opacity: 0; } 
                5% { opacity: 0.9; } 
                95% { opacity: 0.9; } 
                100% { transform: translateY(1000px); opacity: 0; } 
              }
              @keyframes rainSlow { 
                0% { transform: translateY(-100px); opacity: 0; } 
                5% { opacity: 0.8; } 
                95% { opacity: 0.8; } 
                100% { transform: translateY(1000px); opacity: 0; } 
              }
              @keyframes pulse-glow {
                0%, 100% { opacity: 0.6; }
                50% { opacity: 1; }
              }
              @keyframes flicker {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.7; }
              }
              .rain-stream-fast { animation: rainFast 3s linear infinite; }
              .rain-stream-medium { animation: rainMedium 5s linear infinite; }
              .rain-stream-slow { animation: rainSlow 7s linear infinite; }
              .glow-text { filter: url(#glow); }
              .pulse { animation: pulse-glow 2s ease-in-out infinite; }
              .flicker-text { animation: flicker 0.15s infinite; }
            `}</style>
          </defs>

          {/* Vertical data streams - Fast */}
          {Array.from({ length: 50 }).map((_, i) => {
            const x = (i / 50) * 1400;
            const chars = ['0', '1', '█', '▓', '▒', '░', '│', '─', '┤', '├', '┬', '┴', '└', '┘', '┼'];
            return (
              <g key={`stream-fast-${i}`}>
                {Array.from({ length: 8 }).map((_, j) => (
                  <text
                    key={`text-${j}`}
                    x={x}
                    y={j * 30}
                    fontSize="16"
                    fill={j % 2 === 0 ? '#00ff00' : '#00ffaa'}
                    className="rain-stream-fast glow-text flicker-text"
                    style={{
                      animationDelay: `${Math.random() * 3}s`,
                      fontWeight: 'bold',
                    }}
                  >
                    {chars[Math.floor(Math.random() * chars.length)]}
                  </text>
                ))}
              </g>
            );
          })}

          {/* Medium speed streams */}
          {Array.from({ length: 30 }).map((_, i) => {
            const x = Math.random() * 1400;
            return (
              <text
                key={`stream-medium-${i}`}
                x={x}
                y={0}
                fontSize="14"
                fill="#00ff88"
                className="rain-stream-medium glow-text"
                style={{
                  animationDelay: `${Math.random() * 5}s`,
                  fontWeight: 'bold',
                }}
              >
                {String.fromCharCode(48 + Math.floor(Math.random() * 10))}
              </text>
            );
          })}

          {/* Glowing data points */}
          {Array.from({ length: 40 }).map((_, i) => (
            <circle
              key={`glow-${i}`}
              cx={Math.random() * 1400}
              cy={Math.random() * 800}
              r="2"
              fill="#00ff00"
              className="pulse"
              style={{ animationDelay: `${Math.random() * 2}s` }}
              opacity="0.6"
            />
          ))}
        </svg>

        {/* Scanline effect */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(0, 255, 0, 0.03) 0px, rgba(0, 255, 0, 0.03) 1px, transparent 1px, transparent 2px)',
          animation: 'scanlines 8s linear infinite',
        }}/>

        {/* Enhanced floating code strings */}
        <div className="absolute inset-0 overflow-hidden">
          {Array.from({ length: 12 }).map((_, i) => {
            const codeLines = [
              'λ(x,y) => {render(matrix)}',
              '┤ NEURO_LOAD: 98.7% │',
              '█▓▒░ TRADING_ENGINE ░▒▓█',
              '◇ WORLDCOIN_VERIFIED ◇',
              '→ UNISWAP_V3_ACTIVE ←',
              '│ LIQUID_POOLS: 4/4 │',
            ];
            const code = codeLines[i % codeLines.length];
            return (
              <div
                key={`float-${i}`}
                className="absolute font-mono text-xs font-bold whitespace-nowrap"
                style={{
                  left: `${(i / 12) * 100}%`,
                  top: `${Math.random() * 100}%`,
                  color: i % 3 === 0 ? '#00ff00' : i % 3 === 1 ? '#00ffaa' : '#00ff88',
                  animation: `floatCode ${20 + i * 2}s linear infinite`,
                  textShadow: '0 0 10px currentColor',
                  animationDelay: `${i * 1.5}s`,
                }}
              >
                {code}
              </div>
            );
          })}
        </div>

        {/* Animated grid background */}
        <svg className="absolute inset-0 w-full h-full opacity-10">
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#00ff00" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        <style>{`
          @keyframes scanlines {
            0% { transform: translateY(0); }
            100% { transform: translateY(10px); }
          }
          @keyframes floatCode {
            0% { transform: translateY(-100px) translateX(0px); opacity: 0; }
            10% { opacity: 0.7; }
            90% { opacity: 0.7; }
            100% { transform: translateY(1000px) translateX(100px); opacity: 0; }
          }
        `}</style>
      </div>

      {/* Top Navigation Bar */}
      <nav className="fixed top-0 inset-x-0 bg-black/10 border-b border-green-500/50 z-40 backdrop-blur-md">
        <div className="max-w-full px-3 py-1.5 flex items-center justify-between">
          <Link href="/bots" className="flex items-center gap-1.5 hover:scale-105 transition-transform">
            <span className="text-lg">🚀</span>
            <div>
              <span className="text-[11px] font-bold tracking-wider text-green-500">{'>'}  NEURAL AI TRADING</span>
              <p className="text-[10px] text-green-700">🌐 Uniswap V3</p>
            </div>
          </Link>
          <div className="flex items-center gap-2 text-[11px] text-green-600">
            <div className="flex items-center gap-0.5">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              <span>[●] ON</span>
            </div>
            <div className="flex flex-col items-end gap-0">
              <div className="text-green-500 font-bold text-[10px]">⚡ ACTIVO</div>
              <div className="text-green-500 font-bold text-[10px]">● OPERATIVO</div>
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar Navigation */}
      <aside className="fixed left-0 top-12 bottom-0 w-44 bg-black/10 border-r border-green-500/50 overflow-y-auto backdrop-blur-md z-30 p-2 space-y-0.5">
        {/* Pause/Resume Operations Button */}
        <div
          onClick={() => setIsPaused(!isPaused)}
          className={cn(
            "flex items-center justify-between px-2 py-1.5 rounded text-[10px] transition-all cursor-pointer hover:scale-105 active:scale-95 mb-2 border-l-2",
            isPaused
              ? "bg-red-500/20 text-red-400 border-red-500 shadow-lg shadow-red-500/20"
              : "bg-green-500/20 text-green-400 border-green-500 shadow-lg shadow-green-500/20"
          )}
          data-testid="button-pause-resume"
        >
          <div className="flex items-center gap-1.5 flex-1">
            <Power className="w-3 h-3" />
            <span className="font-mono text-[10px] font-bold">
              {isPaused ? "PAUSADO" : "ACTIVO"}
            </span>
          </div>
          <span className={cn(
            "w-1.5 h-1.5 rounded-full animate-pulse",
            isPaused ? "bg-red-500" : "bg-green-500"
          )}/>
        </div>

        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-1.5 px-2 py-1.5 rounded text-[10px] transition-all cursor-pointer hover:scale-105 active:scale-95",
                  isActive
                    ? "bg-green-500/20 text-green-400 border-l-2 border-green-500 shadow-lg shadow-green-500/20"
                    : "text-green-600/80 hover:text-green-500 hover:bg-green-500/10"
                )}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <span className="text-sm">{item.emoji}</span>
                <span className="font-mono text-[10px] font-bold">{item.label}</span>
                {isActive && <span className="ml-auto text-green-400 text-xs">▶</span>}
              </div>
            </Link>
          );
        })}
        
        {/* Sidebar footer info */}
        <div className="absolute bottom-2 left-2 right-2 text-[10px] text-green-700 border-t border-green-500/20 pt-1.5">
          <p className="text-[10px] text-green-600">{'>'}  SYS</p>
          <p className="text-[9px] text-green-700 font-mono">[v3.0]</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-44 mt-12 min-h-[calc(100vh-3rem)] pb-16">
        <div className="relative z-10 p-4">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 inset-x-0 ml-44 bg-black/20 border-t border-green-500/30 backdrop-blur-md z-20">
        <div className="px-2 py-0.5 text-[9px] text-green-600 flex items-center justify-between gap-1">
          <span className="font-mono truncate">{'>'}  SYS</span>
          <span className="text-green-400 animate-pulse flex-shrink-0">[✓]</span>
        </div>
      </footer>
    </div>
  );
}
