import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Brain, BarChart3, Settings, Shield, MessageCircle, Zap } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/bots", icon: Brain, label: "BOTS IA", emoji: "🤖" },
    { href: "/positions", icon: BarChart3, label: "POSICIONES", emoji: "📊" },
    { href: "/contracts", icon: Zap, label: "CONTRATOS", emoji: "⚡" },
    { href: "/profile", icon: Settings, label: "PERFIL", emoji: "⚙️" },
    { href: "/chat", icon: MessageCircle, label: "CHAT", emoji: "💬" },
    { href: "/security", icon: Shield, label: "SEGURIDAD", emoji: "🔒" },
  ];

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono overflow-hidden">
      {/* Matrix background */}
      <div className="fixed inset-0 pointer-events-none opacity-10">
        <svg className="w-full h-full" viewBox="0 0 1200 600">
          <g fill="currentColor">
            {Array.from({ length: 80 }).map((_, i) => (
              <text
                key={i}
                x={Math.random() * 1200}
                y={Math.random() * 600}
                fontSize="10"
                opacity={Math.random() * 0.3}
                style={{
                  animation: `fall ${5 + Math.random() * 8}s linear infinite`,
                  animationDelay: `${Math.random() * 3}s`,
                }}
              >
                {String.fromCharCode(33 + Math.random() * 94)}
              </text>
            ))}
          </g>
          <style>{`
            @keyframes fall {
              from { transform: translateY(-50px); opacity: 0.3; }
              to { transform: translateY(600px); opacity: 0; }
            }
          `}</style>
        </svg>
      </div>

      {/* Top Navigation Bar */}
      <nav className="fixed top-0 inset-x-0 bg-black/95 border-b border-green-500/30 z-40 backdrop-blur-md">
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
            <div className="text-green-500 font-bold">⚡ ACTIVO</div>
          </div>
        </div>
      </nav>

      {/* Sidebar Navigation */}
      <aside className="fixed left-0 top-16 bottom-0 w-44 bg-black/90 border-r border-green-500/30 overflow-y-auto backdrop-blur-md z-30 p-3 space-y-1">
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
          <p className="text-xs text-green-500 font-bold">🟢 OPERATIVO</p>
          <p className="text-xs text-green-700 mt-1 font-mono">[v3.0]</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-44 mt-16 min-h-[calc(100vh-4rem)] pb-4">
        <div className="relative z-10 p-4">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 inset-x-0 ml-44 bg-black/95 border-t border-green-500/30 backdrop-blur-md z-20">
        <div className="px-4 py-2 text-xs text-green-600 flex items-center justify-between">
          <span className="font-mono">{'>'}  SISTEMA NEURAL ACTIVO | BOTS TRADING V3.0</span>
          <span className="text-green-400 animate-pulse">[✓] VERIFICADO</span>
        </div>
      </footer>
    </div>
  );
}
