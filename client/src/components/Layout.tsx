import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Brain, BarChart3, Settings, Shield, MessageCircle, Zap } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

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
      {/* Matrix background with digital rain and city code */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* City Matrix Background */}
        <div className="absolute inset-0 opacity-20">
          <svg className="w-full h-full" viewBox="0 0 1400 800">
            <defs>
              <pattern id="cityPattern" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
                {/* Building 1 */}
                <rect x="10" y="20" width="40" height="160" fill="none" stroke="#00ff00" strokeWidth="1" />
                <line x1="15" y1="30" x2="45" y2="30" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="15" y1="45" x2="45" y2="45" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="15" y1="60" x2="45" y2="60" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="15" y1="75" x2="45" y2="75" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="15" y1="90" x2="45" y2="90" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="15" y1="105" x2="45" y2="105" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="15" y1="120" x2="45" y2="120" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="15" y1="135" x2="45" y2="135" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="15" y1="150" x2="45" y2="150" stroke="#00ff00" strokeWidth="0.5" />
                
                {/* Building 2 */}
                <rect x="60" y="40" width="35" height="140" fill="none" stroke="#00ff00" strokeWidth="1" />
                <line x1="65" y1="50" x2="90" y2="50" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="65" y1="65" x2="90" y2="65" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="65" y1="80" x2="90" y2="80" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="65" y1="95" x2="90" y2="95" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="65" y1="110" x2="90" y2="110" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="65" y1="125" x2="90" y2="125" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="65" y1="140" x2="90" y2="140" stroke="#00ff00" strokeWidth="0.5" />
                
                {/* Building 3 */}
                <rect x="110" y="50" width="45" height="130" fill="none" stroke="#00ff00" strokeWidth="1" />
                <line x1="118" y1="60" x2="145" y2="60" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="118" y1="75" x2="145" y2="75" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="118" y1="90" x2="145" y2="90" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="118" y1="105" x2="145" y2="105" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="118" y1="120" x2="145" y2="120" stroke="#00ff00" strokeWidth="0.5" />
                <line x1="118" y1="135" x2="145" y2="135" stroke="#00ff00" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="1400" height="800" fill="url(#cityPattern)" />
          </svg>
        </div>

        {/* Digital Rain - Multiple layers */}
        <svg className="absolute inset-0 w-full h-full opacity-40">
          <defs>
            <style>{`
              @keyframes rain1 { 
                0% { transform: translateY(-100px); opacity: 0; } 
                10% { opacity: 0.8; } 
                90% { opacity: 0.8; } 
                100% { transform: translateY(800px); opacity: 0; } 
              }
              @keyframes rain2 { 
                0% { transform: translateY(-100px); opacity: 0; } 
                10% { opacity: 0.6; } 
                90% { opacity: 0.6; } 
                100% { transform: translateY(800px); opacity: 0; } 
              }
              @keyframes rain3 { 
                0% { transform: translateY(-100px); opacity: 0; } 
                10% { opacity: 0.4; } 
                90% { opacity: 0.4; } 
                100% { transform: translateY(800px); opacity: 0; } 
              }
              .rain-fast { animation: rain1 4s linear infinite; }
              .rain-medium { animation: rain2 6s linear infinite; }
              .rain-slow { animation: rain3 8s linear infinite; }
            `}</style>
          </defs>
          
          {/* Fast rain layer */}
          {Array.from({ length: 40 }).map((_, i) => (
            <text
              key={`fast-${i}`}
              x={Math.random() * 1400}
              y={Math.random() * 800}
              fontSize="12"
              fill="#00ff00"
              className="rain-fast"
              style={{ animationDelay: `${Math.random() * 4}s` }}
            >
              {String.fromCharCode(33 + Math.random() * 94)}
            </text>
          ))}
          
          {/* Medium rain layer */}
          {Array.from({ length: 30 }).map((_, i) => (
            <text
              key={`medium-${i}`}
              x={Math.random() * 1400}
              y={Math.random() * 800}
              fontSize="14"
              fill="#00ff00"
              className="rain-medium"
              style={{ animationDelay: `${Math.random() * 6}s` }}
            >
              {String.fromCharCode(48 + Math.random() * 10)} {/* 0-9 */}
            </text>
          ))}
          
          {/* Slow rain layer with code-like characters */}
          {Array.from({ length: 25 }).map((_, i) => {
            const codeChars = ['0', '1', 'λ', 'ψ', 'Φ', '∴', '◇', '◆', 'ω', '∞'];
            return (
              <text
                key={`slow-${i}`}
                x={Math.random() * 1400}
                y={Math.random() * 800}
                fontSize="16"
                fill="#00ff00"
                className="rain-slow"
                style={{ 
                  animationDelay: `${Math.random() * 8}s`,
                  fontWeight: 'bold'
                }}
              >
                {codeChars[Math.floor(Math.random() * codeChars.length)]}
              </text>
            );
          })}
        </svg>

        {/* Code strings floating (city matrix effect) */}
        <div className="absolute inset-0 overflow-hidden opacity-30">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute font-mono text-xs text-green-500 whitespace-nowrap"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `float ${15 + Math.random() * 10}s infinite linear`,
                animationDelay: `${i * 2}s`,
              }}
            >
              {Array.from({ length: 20 }).map(() => 
                String.fromCharCode(48 + Math.random() * 10)
              ).join('')}
            </div>
          ))}
        </div>

        <style>{`
          @keyframes float {
            0% { transform: translateY(-50px) translateX(0px); opacity: 0; }
            10% { opacity: 0.3; }
            90% { opacity: 0.3; }
            100% { transform: translateY(800px) translateX(50px); opacity: 0; }
          }
        `}</style>
      </div>

      {/* Top Navigation Bar */}
      <nav className="fixed top-0 inset-x-0 bg-black/40 border-b border-green-500/50 z-40 backdrop-blur-lg">
        <div className="max-w-full px-4 py-3 flex items-center justify-between">
          <Link href="/bots" className="flex items-center gap-2 hover:scale-105 transition-transform">
            <span className="text-xl">🚀</span>
            <div>
              <span className="text-xs font-bold tracking-wider text-green-500">{'>'}  NEURAL AI TRADING</span>
              <p className="text-xs text-green-700">🌐 Uniswap V3 Liquidez Automática</p>
            </div>
          </Link>
          <div className="flex items-center gap-3 text-xs text-green-600">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span>[●] ONLINE</span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="text-green-500 font-bold">⚡ ACTIVO</div>
              <div className="text-green-500 font-bold">● OPERATIVO</div>
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar Navigation */}
      <aside className="fixed left-0 top-16 bottom-0 w-44 bg-black/30 border-r border-green-500/50 overflow-y-auto backdrop-blur-lg z-30 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-2 px-3 py-2.5 rounded text-xs transition-all cursor-pointer hover:scale-105 active:scale-95",
                  isActive
                    ? "bg-green-500/20 text-green-400 border-l-2 border-green-500 shadow-lg shadow-green-500/20"
                    : "text-green-600/80 hover:text-green-500 hover:bg-green-500/10"
                )}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <span className="text-lg">{item.emoji}</span>
                <span className="font-mono text-xs font-bold">{item.label}</span>
                {isActive && <span className="ml-auto text-green-400">▶</span>}
              </div>
            </Link>
          );
        })}
        
        {/* Sidebar footer info */}
        <div className="absolute bottom-4 left-3 right-3 text-xs text-green-700 border-t border-green-500/20 pt-3">
          <p className="text-xs text-green-600">{'>'}  SISTEMA</p>
          <p className="text-xs text-green-700 mt-1 font-mono">[v3.0]</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-44 mt-16 min-h-[calc(100vh-4rem)] pb-16">
        <div className="relative z-10 p-4">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 inset-x-0 ml-44 bg-black/95 border-t border-green-500/30 backdrop-blur-md z-20">
        <div className="px-3 py-1 text-[10px] text-green-600 flex items-center justify-between gap-2">
          <span className="font-mono truncate">{'>'}  SISTEMA</span>
          <span className="text-green-400 animate-pulse flex-shrink-0">[✓]</span>
        </div>
      </footer>
    </div>
  );
}
