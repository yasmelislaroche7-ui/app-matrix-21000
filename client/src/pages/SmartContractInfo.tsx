import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Code2, Shield, Zap } from "lucide-react";

export default function SmartContractInfo() {
  const contracts = [
    {
      name: "WorldSwap V3 Router",
      address: "0x68b3465833fb72B5A828cCEA02FFAD6bFB285F78",
      network: "World Chain",
      status: "Active",
      abi: "Uniswap V3 Router02",
    },
    {
      name: "Position Manager NFT",
      address: "0xC36442b4a4522E871399CD717aBDD847Ab11FE88",
      network: "World Chain",
      status: "Active",
      abi: "Uniswap V3 Position Manager",
    },
    {
      name: "WLD Token",
      address: "0x2c852e740B62308c46DD29B982FBE4bd7190dC60",
      network: "World Chain",
      status: "Active",
      abi: "ERC20",
    },
    {
      name: "USDC Token",
      address: "0x980182f4b3E7feD4C9efb37d408cFf3b29181481",
      network: "World Chain",
      status: "Active",
      abi: "ERC20",
    },
  ];

  const commissions = [
    { type: "Depósito", rate: "1%", description: "Comisión por depositar liquidez" },
    { type: "Recompensas", rate: "2%", description: "Comisión por reclamar recompensas" },
    { type: "Swaps", rate: "1%", description: "Comisión en operaciones de swap" },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Información de Contratos</h1>
        <p className="text-muted-foreground text-lg">Detalles técnicos y direcciones de contratos inteligentes en World Chain</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Contratos Inteligentes</h2>
        <div className="grid grid-cols-1 gap-4">
          {contracts.map((contract, idx) => (
            <Card key={idx} data-testid={`card-contract-${idx}`} className="border-border/30 bg-gradient-to-br from-card/50 to-card/20 hover:border-border/60 transition-colors">
              <CardHeader className="border-b border-border/20">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2 text-lg font-bold">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Code2 className="w-4 h-4 text-primary" />
                      </div>
                      {contract.name}
                    </CardTitle>
                    <CardDescription className="text-base">{contract.abi}</CardDescription>
                  </div>
                  <Badge variant="default" className="bg-gradient-to-r from-emerald-500 to-teal-500 border-0">
                    {contract.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-4">
                <div className="p-4 rounded-xl bg-muted/30 border border-border/20">
                  <p className="text-xs text-muted-foreground mb-2 font-semibold uppercase tracking-wider">Dirección del Contrato</p>
                  <code className="text-sm font-mono break-all" data-testid={`text-address-${idx}`}>
                    {contract.address}
                  </code>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground font-medium">Red:</span>
                  <Badge variant="outline" className="border-primary/30 bg-primary/5">{contract.network}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Comisiones del Sistema</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {commissions.map((comm, idx) => {
            const gradients = [
              "from-blue-500/5 to-cyan-500/5",
              "from-purple-500/5 to-pink-500/5",
              "from-amber-500/5 to-orange-500/5",
            ];
            const colors = [
              "from-blue-600 to-cyan-600",
              "from-purple-600 to-pink-600",
              "from-amber-600 to-orange-600",
            ];
            return (
              <Card key={idx} data-testid={`card-commission-${idx}`} className={`border-border/30 bg-gradient-to-br ${gradients[idx]}`}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg font-bold">
                    <div className="p-2 rounded-lg bg-yellow-500/20">
                      <Zap className="w-4 h-4 text-yellow-500" />
                    </div>
                    {comm.type}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-4xl font-bold bg-gradient-to-r ${colors[idx]} bg-clip-text text-transparent mb-2`} data-testid={`text-rate-${idx}`}>
                    {comm.rate}
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">{comm.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Seguridad
          </CardTitle>
          <CardDescription>Información sobre auditorías y seguridad de contratos</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="font-medium text-green-700 dark:text-green-400 mb-1">✓ Auditado</p>
            <p className="text-sm text-muted-foreground">
              Los contratos de Uniswap V3 han sido auditados por múltiples firmas de seguridad
            </p>
          </div>
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <p className="font-medium text-blue-700 dark:text-blue-400 mb-1">✓ World ID Integration</p>
            <p className="text-sm text-muted-foreground">
              Integración de World ID para verificación de identidad y prevención de sybil attacks
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
