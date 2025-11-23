import { useLocation } from "wouter";
import { Link } from "wouter";
import { LayoutDashboard, User, Layers, MessageCircle, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FloatingNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/pool/1", icon: LayoutDashboard, label: "Pool" },
    { href: "/positions", icon: Layers, label: "Pos" },
    { href: "/chat", icon: MessageCircle, label: "Chat" },
    { href: "/contracts", icon: Code2, label: "Code" },
    { href: "/profile", icon: User, label: "Prof" },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-40 hidden md:block">
      <div className="flex gap-0.5 justify-center items-center bg-card/80 backdrop-blur-sm rounded px-0.5 py-0.5 border border-border/50 shadow-lg h-4">
        {navItems.map((item, idx) => {
          const isActive = location === item.href;
          
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-3 w-3 p-0 rounded-none text-[4px] transition-all duration-200 hover:bg-transparent",
                  isActive
                    ? "bg-primary/70 text-primary-foreground"
                    : "text-muted-foreground/70 hover:text-foreground"
                )}
                data-testid={`floating-nav-${item.label.toLowerCase()}`}
                title={item.label}
              >
                <item.icon className="w-1.5 h-1.5" />
              </Button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
