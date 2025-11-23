import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, TrendingUp } from "lucide-react";

export default function OpenPositions() {
  const [userWallet, setUserWallet] = useState<string | null>(null);

  useEffect(() => {
    setUserWallet(localStorage.getItem("userWallet"));
  }, []);

  const { data: positions, isLoading } = useQuery({
    queryKey: ["positions", userWallet],
    queryFn: async () => {
      if (!userWallet) return [];
      const res = await fetch(`/api/positions/${userWallet}`);
      if (!res.ok) throw new Error("Failed to fetch positions");
      return res.json();
    },
    enabled: !!userWallet,
  });

  if (!userWallet) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Mis Posiciones</h1>
        <Card className="text-center py-8">
          <CardContent>
            <p className="text-muted-foreground">Conecta tu cartera para ver tus posiciones</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Cargando posiciones...</h1>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mis Posiciones</h1>
        <p className="text-muted-foreground">Administra tus posiciones de liquidez activas</p>
      </div>

      {positions && positions.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {positions.map((position: any) => (
            <Card
              key={position.id}
              data-testid={`card-position-${position.id}`}
              className={position.in_range ? "" : "border-yellow-600/50 bg-yellow-600/5"}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {position.pair}
                      {!position.in_range && (
                        <Badge variant="destructive" className="bg-yellow-600" data-testid={`badge-out-range-${position.id}`}>
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Out of Range
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>Pool {position.pool_id}</CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold" data-testid={`text-value-${position.id}`}>
                      ${position.total_value}
                    </div>
                    <p className="text-sm text-muted-foreground">Fee Tier: {position.fee_tier}%</p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground mb-1">Min Price</p>
                    <p className="font-semibold" data-testid={`text-min-price-${position.id}`}>${position.min_price}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground mb-1">Current Price</p>
                    <p className="font-semibold" data-testid={`text-current-price-${position.id}`}>${position.current_price}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground mb-1">Max Price</p>
                    <p className="font-semibold" data-testid={`text-max-price-${position.id}`}>${position.max_price}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground mb-1">Fees Earned</p>
                    <p className="font-semibold" data-testid={`text-fees-${position.id}`}>${position.fees_accumulated}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{position.token0_symbol}</p>
                    <p className="font-semibold" data-testid={`text-amount0-${position.id}`}>{position.amount0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{position.token1_symbol}</p>
                    <p className="font-semibold" data-testid={`text-amount1-${position.id}`}>{position.amount1}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button variant="outline" className="flex-1" data-testid={`button-edit-${position.id}`}>
                    Editar
                  </Button>
                  <Button variant="outline" className="flex-1" data-testid={`button-collect-${position.id}`}>
                    Reclamar Fees
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <TrendingUp className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h2 className="text-xl font-semibold mb-2">Sin Posiciones</h2>
            <p className="text-muted-foreground">Aún no tienes posiciones de liquidez activas</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
