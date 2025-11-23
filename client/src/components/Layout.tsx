import { Link, useLocation } from "wouter";
import { LayoutDashboard, Wallet, Settings, ArrowRightLeft, UserCircle, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorldIDButton } from "@/components/WorldIDButton";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/pool/1", icon: LayoutDashboard, label: "WLD/USDC" },
    { href: "/pool/2", icon: ArrowRightLeft, label: "SUSHI/WLD" },
    { href: "/pool/3", icon: ArrowRightLeft, label: "SUSHI/USDC" },
    { href: "/positions", icon: Layers, label: "Positions" },
    { href: "/profile", icon: UserCircle, label: "Profile" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 border-r border-border bg-card/50 backdrop-blur-xl z-50">
        <div className="p-6 border-b border-border/50">
          <h1 className="text-2xl font-display font-bold tracking-tighter">
            World<span className="text-primary/60">Swap</span>
            <span className="ml-2 text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded-sm align-top font-mono">V3</span>
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer group",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg"
                      : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("w-5 h-5", isActive ? "stroke-2" : "stroke-1.5")} />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 space-y-4 border-t border-border/50">
          <div className="p-4 rounded-xl bg-secondary/50 border border-border/50">
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              World Chain Active
            </div>
            <p className="text-xs text-muted-foreground">Block: 12,492,102</p>
          </div>
          <WorldIDButton />
        </div>
      </aside>

      {/* Mobile/Tablet Navigation (Bottom) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-card/80 backdrop-blur-lg border-t border-border z-50 pb-safe">
        <div className="flex justify-between items-center p-2 px-4">
          <div className="flex justify-around items-center flex-1">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={cn(
                      "flex flex-col items-center gap-1 p-2 rounded-lg transition-colors cursor-pointer",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    <item.icon className={cn("w-6 h-6", isActive && "fill-current/10")} />
                    <span className="text-[10px] font-medium">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="pl-2 border-l border-border/50">
            <WorldIDButton />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="md:pl-64 min-h-screen pb-20 md:pb-0">
        <div className="max-w-5xl mx-auto p-4 md:p-8 lg:p-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
