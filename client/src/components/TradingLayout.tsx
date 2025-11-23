import { Link, useLocation } from "wouter";
import { BarChart3, Plus, Settings, Activity, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { PriceTicker } from "@/components/PriceTicker";

export function TradingLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: BarChart3, label: "Dashboard" },
    { href: "/create", icon: Plus, label: "Create Bot" },
  ];

  return (
    <div className="min-h-screen bg-black text-foreground font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Price Ticker */}
      <PriceTicker />
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 border-r border-primary/30 bg-gradient-to-b from-black to-gray-900 z-50">
        <div className="p-6 border-b border-primary/30">
          <h1 className="text-2xl font-display font-bold tracking-tighter">
            <span className="text-primary">Trading</span>
            <span className="text-primary/60">Bot</span>
            <span className="ml-2 text-xs bg-primary text-black px-1.5 py-0.5 rounded-sm align-top font-mono">AI</span>
          </h1>
          <p className="text-[10px] text-primary/50 mt-1">Automated Trading on World Chain</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item: any) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer group",
                    isActive
                      ? "bg-primary text-black shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                      : "hover:bg-primary/10 text-primary/70 hover:text-primary"
                  )}
                >
                  <item.icon className={cn("w-5 h-5", isActive ? "fill-current" : "")} />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-primary/30">
          <div className="p-3 rounded-lg bg-primary/5 border border-primary/30">
            <div className="flex items-center gap-2 text-xs font-mono text-primary mb-1">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              World Chain
            </div>
            <p className="text-[10px] text-primary/50">Live Trading Enabled</p>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-black/95 backdrop-blur-lg border-t border-primary/30 z-50 pb-safe">
        <div className="flex justify-around items-center p-2">
          {navItems.map((item: any) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn("flex flex-col items-center gap-1 p-2 rounded-lg", isActive ? "text-primary" : "text-primary/50")}>
                  <item.icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="md:pl-64 min-h-screen pb-20 md:pb-0">
        <div className="max-w-6xl mx-auto p-4 md:p-8 lg:p-12">
          {children}
        </div>
      </main>
    </div>
  );
}
