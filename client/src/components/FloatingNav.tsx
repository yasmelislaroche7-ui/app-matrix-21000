import { useLocation } from "wouter";
import { Link } from "wouter";
import { Home, User, Layers, MessageCircle, Code2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FloatingNav() {
  const [location] = useLocation();
  const ownerWallet = "0xf64631733443d6d3c637fef03de7e24088daf12c";
  const isOwner = localStorage.getItem("userWallet")?.toLowerCase() === ownerWallet.toLowerCase();

  const navItems = [
    { href: "/pool/1", icon: Home, label: "Pools" },
    { href: "/profile", icon: User, label: "Profile" },
    { href: "/positions", icon: Layers, label: "Positions" },
    { href: "/chat", icon: MessageCircle, label: "Chat" },
    { href: "/contracts", icon: Code2, label: "Contracts" },
    ...(isOwner ? [{ href: "/emergency", icon: Shield, label: "Emergency" }] : []),
  ];

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 hidden md:block">
      <div className="flex gap-2 justify-center items-center bg-card/80 backdrop-blur-xl rounded-full px-4 py-3 border border-border/40 shadow-2xl">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const isEmergency = item.label === "Emergency";
          
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-8 w-8 p-0 rounded-full transition-all duration-200",
                  isActive
                    ? isEmergency
                      ? "bg-red-600/80 text-white hover:bg-red-600"
                      : "bg-primary/80 text-primary-foreground hover:bg-primary"
                    : isEmergency
                      ? "text-red-400/70 hover:bg-red-600/20"
                      : "text-muted-foreground hover:bg-secondary/60"
                )}
                data-testid={`floating-nav-${item.label.toLowerCase()}`}
                title={item.label}
              >
                <item.icon className="w-4 h-4" />
              </Button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
