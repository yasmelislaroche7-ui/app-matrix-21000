import { Link, useLocation } from "wouter";
import { LayoutDashboard, Wallet, Settings, ArrowRightLeft, UserCircle, Layers, AlertCircle, Code2, Shield, MessageCircle, ExternalLink, Github } from "lucide-react";
import { cn } from "@/lib/utils";
import { useOutOfRangeAlert } from "@/lib/out-of-range-context";
import { PriceTicker } from "@/components/PriceTicker";
import { FloatingNav } from "@/components/FloatingNav";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { hasAlert } = useOutOfRangeAlert();
  const ownerWallet = "0xf64631733443d6d3c637fef03de7e24088daf12c";
  const isOwner = localStorage.getItem("userWallet")?.toLowerCase() === ownerWallet.toLowerCase();
  const isProfilePage = location === "/profile";

  const navItems = [
    { href: "/pool/1", icon: LayoutDashboard, label: "WLD/USDC" },
    { href: "/pool/2", icon: ArrowRightLeft, label: "SUSHI/WLD" },
    { href: "/pool/3", icon: ArrowRightLeft, label: "SUSHI/USDC" },
    { href: "/positions", icon: Layers, label: "Positions", alert: true },
    ...(isOwner ? [{ href: "/emergency", icon: Shield, label: "Emergency", emergency: true }] : []),
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-slate-900/20 text-foreground font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Price Ticker */}
      <PriceTicker />
      
      {/* Profile, Chat, and Security Buttons Top Right */}
      <div className="fixed top-4 right-4 z-40 md:top-6 md:right-6 flex flex-col gap-2">
        <Link href="/security">
          <button
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 border",
              location === "/security"
                ? "bg-cyan-500/80 text-white border-cyan-400/40 shadow-lg"
                : "bg-card/80 border-border/40 text-muted-foreground hover:bg-cyan-500/20 hover:text-cyan-400"
            )}
            data-testid="button-security-top-right"
            title="Security Audit"
          >
            <Shield className="w-5 h-5" />
          </button>
        </Link>
        <Link href="/profile">
          <button
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 border",
              isProfilePage
                ? "bg-primary/80 text-primary-foreground border-primary/40 shadow-lg"
                : "bg-card/80 border-border/40 text-muted-foreground hover:bg-primary/20 hover:text-primary"
            )}
            data-testid="button-profile-top-right"
            title="Profile"
          >
            <UserCircle className="w-5 h-5" />
          </button>
        </Link>
        <Link href="/chat">
          <button
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 border",
              location === "/chat"
                ? "bg-primary/80 text-primary-foreground border-primary/40 shadow-lg"
                : "bg-card/80 border-border/40 text-muted-foreground hover:bg-primary/20 hover:text-primary"
            )}
            data-testid="button-chat-top-right"
            title="Chat"
          >
            <MessageCircle className="w-5 h-5" />
          </button>
        </Link>
        {/* Swap Input Button - Small Floating Below Chat */}
        <button
          onClick={() => {
            const swapBtn = document.getElementById('swap-dialog-trigger');
            if (swapBtn) swapBtn.click();
          }}
          className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 transition-all duration-200 shadow-md hover:shadow-lg hover:scale-110"
          data-testid="button-swap-input-floating"
          title="Intercambiar Tokens"
        >
          <ArrowRightLeft className="w-3.5 h-3.5" />
        </button>
      </div>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 fixed inset-y-0 left-0 border-r border-border/40 bg-gradient-to-b from-card/80 via-card/60 to-background backdrop-blur-2xl z-50">
        <div className="p-8 border-b border-border/20">
          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tighter bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
              WorldSwap
            </h1>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono bg-primary/20 text-primary/80 px-2.5 py-1 rounded-lg border border-primary/30">v3.0</span>
              <span className="text-xs text-muted-foreground">Liquidity Protocol</span>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item: any) => {
            const isActive = location === item.href;
            const showAlert = item.alert && hasAlert;
            const isEmergency = item.emergency;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 cursor-pointer group relative overflow-hidden",
                    isActive
                      ? isEmergency
                        ? "bg-gradient-to-r from-red-600/90 to-red-500/80 text-white shadow-lg shadow-red-600/30"
                        : "bg-gradient-to-r from-primary/90 to-primary/80 text-primary-foreground shadow-lg shadow-primary/20"
                      : isEmergency
                        ? "text-red-400/80 hover:bg-red-600/15 hover:text-red-300"
                        : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  )}
                >
                  <div className="relative z-10">
                    <item.icon className={cn("w-5 h-5 transition-transform duration-200", isActive ? "stroke-2 scale-110" : "stroke-1.5 group-hover:scale-105")} />
                  </div>
                  <span className="font-medium text-sm tracking-wide relative z-10">{item.label}</span>
                  {showAlert && (
                    <div className="ml-auto flex items-center gap-2 relative z-10">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                      <span className="text-xs font-semibold px-2 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">New</span>
                    </div>
                  )}
                  {isEmergency && (
                    <div className="ml-auto relative z-10">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-500/25 text-red-200 border border-red-500/40">Owner</span>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border/20">
          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 backdrop-blur-sm">
            <div className="flex items-center gap-2.5 text-sm font-semibold mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-lg shadow-emerald-400/50" />
              <span className="text-emerald-300">World Chain Live</span>
            </div>
            <p className="text-xs text-muted-foreground">Block: 12,492,102</p>
          </div>
        </div>
      </aside>

      {/* Mobile/Tablet Navigation (Bottom) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-gradient-to-t from-card/95 via-card/90 to-card/70 backdrop-blur-2xl border-t border-border/40 z-50 pb-safe shadow-2xl">
        <div className="flex justify-around items-center p-3 min-w-max md:min-w-0">
          {navItems.map((item: any) => {
            const isActive = location === item.href;
            const showAlert = item.alert && hasAlert;
            const isEmergency = item.emergency;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex flex-col items-center gap-1.5 p-2.5 rounded-xl transition-all duration-200 cursor-pointer relative",
                    isActive 
                      ? isEmergency
                        ? "text-red-400"
                        : "text-primary scale-110"
                      : isEmergency
                        ? "text-red-400/60"
                        : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <div className="relative">
                    <item.icon className={cn("w-6 h-6 transition-all", isActive && "drop-shadow-lg")} />
                    {showAlert && (
                      <div className="w-2 h-2 rounded-full bg-red-500 absolute -top-0.5 -right-0.5 animate-pulse shadow-lg shadow-red-500/50" />
                    )}
                  </div>
                  <span className="text-[11px] font-semibold tracking-tight">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="md:pl-72 min-h-screen pb-24 md:pb-12">
        <div className="max-w-6xl mx-auto p-4 md:p-6 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="md:pl-72 border-t border-border/30 bg-gradient-to-r from-card/50 via-card/40 to-background/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-10 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap justify-center md:justify-start">
              <a
                href="https://uniswap.org"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                data-testid="link-uniswap"
              >
                <span className="text-lg">🦄</span>
                <span>Uniswap V3</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <div className="w-px h-4 bg-border/50 hidden sm:block" />
              <a
                href="https://github.com/Replit/WorldSwapV3"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                data-testid="link-github"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <div className="w-px h-4 bg-border/50 hidden sm:block" />
              <Link href="/privacy" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-privacy">
                <span>Privacy</span>
              </Link>
              <div className="w-px h-4 bg-border/50 hidden sm:block" />
              <Link href="/terms" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-terms">
                <span>Terms</span>
              </Link>
              <div className="w-px h-4 bg-border/50 hidden sm:block" />
              <Link href="/worldcoin-verification" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-cyan-400 transition-colors" data-testid="link-footer-worldcoin">
                <span>🌍 World Verified</span>
              </Link>
            </div>
            <div className="text-xs text-muted-foreground/70">
              <p>Powered by World Chain | Built with Uniswap V3</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Navigation */}
      <FloatingNav />
      
      {/* Hidden swap trigger button for floating nav */}
      <SwapButton />
    </div>
  );
}

import { useState } from "react";
import { SwapDialog } from "@/components/SwapDialog";
import { toast } from "sonner";

function SwapButton() {
  const [showSwapDialog, setShowSwapDialog] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);

  const handleSwap = async (amount: string, fromToken: string, toToken: string) => {
    try {
      setIsSwapping(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success(`Intercambiados ${amount} ${fromToken} por ${(parseFloat(amount) * 2.45).toFixed(4)} ${toToken}`);
      setShowSwapDialog(false);
    } catch (error) {
      toast.error("Error al intercambiar tokens");
    } finally {
      setIsSwapping(false);
    }
  };

  return (
    <>
      <button 
        id="swap-dialog-trigger" 
        onClick={() => setShowSwapDialog(true)} 
        style={{ display: 'none' }}
      />
      <SwapDialog
        isOpen={showSwapDialog}
        onConfirm={handleSwap}
        onCancel={() => setShowSwapDialog(false)}
        isLoading={isSwapping}
      />
    </>
  );
}
