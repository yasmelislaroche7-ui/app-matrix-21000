import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Brain, BarChart3, Settings, Shield, MessageCircle, Home, Zap } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/bots", icon: Brain, label: "BOTS IA" },
    { href: "/positions", icon: BarChart3, label: "POSICIONES" },
    { href: "/contracts", icon: Zap, label: "CONTRATOS" },
    { href: "/profile", icon: Settings, label: "PERFIL" },
    { href: "/chat", icon: MessageCircle, label: "CHAT" },
    { href: "/security", icon: Shield, label: "SEGURIDAD" },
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
      <nav className="fixed top-0 inset-x-0 bg-black/90 border-b border-green-500/30 z-40 backdrop-blur-md">
        <div className="max-w-full px-4 py-3 flex items-center justify-between">
          <Link href="/bots" className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-green-400" />
            <span className="text-sm font-bold tracking-wider text-green-500">{'>'}  TRADING IA V3</span>
          </Link>
          <div className="flex items-center gap-1 text-xs text-green-600">
            <span className="px-2 py-1 border border-green-500/50 rounded">[●] ONLINE</span>
          </div>
        </div>
      </nav>

      {/* Sidebar Navigation */}
      <aside className="fixed left-0 top-16 bottom-0 w-40 bg-black/80 border-r border-green-500/30 overflow-y-auto backdrop-blur-md z-30">
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded text-xs transition-all cursor-pointer",
                    isActive
                      ? "bg-green-500/20 text-green-400 border-l-2 border-green-500"
                      : "text-green-600/80 hover:text-green-500 hover:bg-green-500/10"
                  )}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="font-mono text-xs">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="ml-40 mt-16 min-h-[calc(100vh-4rem)] pb-4">
        <div className="relative z-10 p-4">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 inset-x-0 ml-40 bg-black/90 border-t border-green-500/30 backdrop-blur-md z-20">
        <div className="px-4 py-2 text-xs text-green-600 flex items-center justify-between">
          <span className="font-mono">{'>'}  SISTEMA ACTIVO | CONEXIÓN ESTABLE</span>
          <span className="text-green-400">[✓] VERIFICADO</span>
        </div>
      </footer>
    </div>
  );
}
