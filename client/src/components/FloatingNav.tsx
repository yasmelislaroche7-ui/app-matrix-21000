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

  const radius = 20; // Radio del círculo en píxeles
  const angleSlice = (360 / navItems.length);

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 hidden md:block">
      <div className="relative w-16 h-16 flex items-center justify-center">
        {navItems.map((item, idx) => {
          const isActive = location === item.href;
          const angle = (angleSlice * idx - 90) * (Math.PI / 180);
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          
          return (
            <div
              key={item.href}
              className="absolute"
              style={{
                transform: `translate(${x}px, ${y}px)`,
              }}
            >
              <Link href={item.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "h-3 w-3 p-0 rounded-full text-[3px] transition-all duration-200",
                    isActive
                      ? "bg-primary/70 text-primary-foreground shadow-md"
                      : "bg-card/60 text-muted-foreground/70 hover:bg-primary/40"
                  )}
                  data-testid={`floating-nav-${item.label.toLowerCase()}`}
                  title={item.label}
                >
                  <item.icon className="w-1 h-1" />
                </Button>
              </Link>
            </div>
          );
        })}
        {/* Centro del círculo */}
        <div className="w-1.5 h-1.5 rounded-full bg-primary/40"></div>
      </div>
    </div>
  );
}
