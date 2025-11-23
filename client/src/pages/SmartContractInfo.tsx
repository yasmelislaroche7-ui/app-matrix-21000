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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Información de Contratos</h1>
        <p className="text-muted-foreground">Detalles técnicos y direcciones de contratos inteligentes</p>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Contratos Inteligentes</h2>
        <div className="grid grid-cols-1 gap-4">
          {contracts.map((contract, idx) => (
            <Card key={idx} data-testid={`card-contract-${idx}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Code2 className="w-5 h-5" />
                      {contract.name}
                    </CardTitle>
                    <CardDescription>{contract.abi}</CardDescription>
                  </div>
                  <Badge variant="default" className="bg-green-600">
                    {contract.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Dirección del Contrato</p>
                  <code className="text-sm font-mono" data-testid={`text-address-${idx}`}>
                    {contract.address}
                  </code>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Red:</span>
                  <Badge variant="outline">{contract.network}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Comisiones del Sistema</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {commissions.map((comm, idx) => (
            <Card key={idx} data-testid={`card-commission-${idx}`}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  {comm.type}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary mb-2" data-testid={`text-rate-${idx}`}>
                  {comm.rate}
                </div>
                <p className="text-sm text-muted-foreground">{comm.description}</p>
              </CardContent>
            </Card>
          ))}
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
