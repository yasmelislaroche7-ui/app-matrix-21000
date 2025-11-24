import { useLocation } from "wouter";
import { Link } from "wouter";
import { LayoutDashboard, User, Layers, MessageCircle, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FloatingNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/pool/1", icon: LayoutDashboard, label: "Pool", position: "top-0 left-1/2 -translate-x-1/2" },
    { href: "/positions", icon: Layers, label: "Pos", position: "top-1/3 right-0" },
    { href: "/chat", icon: MessageCircle, label: "Chat", position: "bottom-1/3 right-0" },
    { href: "/contracts", icon: Code2, label: "Code", position: "bottom-0 left-1/2 -translate-x-1/2" },
    { href: "/profile", icon: User, label: "Prof", position: "top-1/2 left-0 -translate-y-1/2" },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 hidden md:block">
      <div className="relative w-20 h-20 flex items-center justify-center">
        {navItems.map((item) => {
          const isActive = location === item.href;
          
          return (
            <div
              key={item.href}
              className={`absolute ${item.position}`}
            >
              <Link href={item.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "h-4 w-4 p-0 rounded-full text-[4px] transition-all duration-300 hover:scale-110",
                    isActive
                      ? "bg-primary/80 text-primary-foreground shadow-lg scale-110"
                      : "bg-card/70 text-muted-foreground/70 hover:bg-primary/40"
                  )}
                  data-testid={`floating-nav-${item.label.toLowerCase()}`}
                  title={item.label}
                >
                  <item.icon className="w-2 h-2" />
                </Button>
              </Link>
            </div>
          );
        })}
        {/* Centro del círculo */}
        <div className="w-2 h-2 rounded-full bg-primary/50"></div>
      </div>
    </div>
  );
}
