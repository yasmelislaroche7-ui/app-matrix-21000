import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code2, Shield, TrendingUp, Zap, AlertCircle, Copy, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SMART_CONTRACT_CONFIG, validateSmartContractConfig } from "@/lib/smartContractConfig";

export default function SmartContractInfo() {
  const [copied, setCopied] = useState<string | null>(null);
  const validation = validateSmartContractConfig();

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-display font-bold mb-2">Smart Contract Integration</h1>
        <p className="text-muted-foreground">
          Commission system architecture and integration details for World Chain
        </p>
      </div>

      {/* Configuration Status */}
      {!validation.isValid && (
        <Card className="border-red-500/30 bg-red-500/5">
          <CardContent className="p-6">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-400 mb-2">Configuration Incomplete</p>
                <ul className="text-sm text-red-300/80 space-y-1">
                  {validation.errors.map((error, i) => (
                    <li key={i}>• {error}</li>
                  ))}
                </ul>
                <p className="text-xs text-red-300/60 mt-3">Update .env.example and deploy smart contracts to complete setup</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Commission Flow Diagram */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-background">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Commission Flow Architecture
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {[
              {
                title: "Deposits",
                rate: "1%",
                flow: "User → CommissionManager → Owner's Wallet",
                example: "$100 deposit → $1 to owner (instant)",
              },
              {
                title: "Swaps",
                rate: "1%",
                flow: "User → Adapter → CommissionManager → Owner's Wallet",
                example: "$100 swap → $1 to owner (instant)",
              },
              {
                title: "Rewards",
                rate: "2%",
                flow: "User → CommissionManager → Owner's Wallet",
                example: "$100 rewards → $2 to owner (instant)",
              },
            ].map((item, i) => (
              <div key={i} className="bg-black/40 border border-primary/20 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-white">{item.title}</p>
                  <Badge className="bg-primary/20 text-primary border-primary/40">{item.rate}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-2">Flow: {item.flow}</p>
                <p className="text-xs text-primary/80 font-mono bg-primary/5 p-2 rounded">
                  Example: {item.example}
                </p>
              </div>
            ))}
          </div>
          <div className="bg-primary/5 border border-primary/20 p-3 rounded-lg text-sm">
            <p className="text-muted-foreground">
              <strong>Key Feature:</strong> Commissions are sent directly to the owner's wallet automatically. No manual claiming required.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Smart Contracts */}
      <Tabs defaultValue="contracts" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-4 bg-secondary/50 p-1 rounded-lg border border-white/5">
          <TabsTrigger value="contracts" className="data-[state=active]:bg-primary data-[state=active]:text-black">
            <Code2 className="w-4 h-4 mr-2" /> Contracts
          </TabsTrigger>
          <TabsTrigger value="addresses" className="data-[state=active]:bg-primary data-[state=active]:text-black">
            <Shield className="w-4 h-4 mr-2" /> Addresses
          </TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-primary data-[state=active]:text-black">
            <Zap className="w-4 h-4 mr-2" /> Security
          </TabsTrigger>
        </TabsList>

        {/* Contracts Tab */}
        <TabsContent value="contracts" className="space-y-4">
          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-background">
            <CardHeader>
              <CardTitle className="text-lg">CommissionManager (UUPS Proxy)</CardTitle>
              <CardDescription>Manages all commission collection and direct routing to owner</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <p className="text-muted-foreground">
                  <strong>Purpose:</strong> Central contract for collecting commissions from all operations
                </p>
                <p className="text-muted-foreground">
                  <strong>Key Functions:</strong>
                </p>
                <ul className="text-xs text-muted-foreground space-y-1 ml-4">
                  <li>• <code className="text-primary">collectDepositCommission()</code> - 1% on deposits</li>
                  <li>• <code className="text-primary">collectSwapCommission()</code> - 1% on swaps</li>
                  <li>• <code className="text-primary">collectRewardCommission()</code> - 2% on rewards</li>
                  <li>• <code className="text-primary">updateCommissionRates()</code> - Owner can modify rates</li>
                  <li>• <code className="text-primary">updateCommissionWallet()</code> - Change owner wallet</li>
                </ul>
                <p className="text-muted-foreground mt-3">
                  <strong>Features:</strong> UUPS upgradeable, reentrancy protection, pool validation, emergency recovery
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-background">
            <CardHeader>
              <CardTitle className="text-lg">WorldSwapV3Adapter</CardTitle>
              <CardDescription>Integrates Uniswap V3 with CommissionManager</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <p className="text-muted-foreground">
                  <strong>Purpose:</strong> Bridge between your app and Uniswap V3 pools with automatic commission collection
                </p>
                <p className="text-muted-foreground">
                  <strong>Key Functions:</strong>
                </p>
                <ul className="text-xs text-muted-foreground space-y-1 ml-4">
                  <li>• <code className="text-primary">swapWithCommission()</code> - Execute swaps with 1% deduction</li>
                  <li>• <code className="text-primary">addLiquidityWithCommission()</code> - Add liquidity with 1% deduction</li>
                  <li>• <code className="text-primary">claimFeesWithCommission()</code> - Claim rewards with 2% deduction</li>
                </ul>
                <p className="text-muted-foreground mt-3">
                  <strong>Features:</strong> Automatic commission collection, pool validation, full Uniswap V3 integration
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Addresses Tab */}
        <TabsContent value="addresses" className="space-y-4">
          {/* Official Uniswap V3 Contracts */}
          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-background">
            <CardHeader>
              <CardTitle className="text-lg">Official Uniswap V3 Contracts (World Chain)</CardTitle>
              <CardDescription>Verified deployments from Uniswap governance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  {
                    label: "UniswapV3Factory",
                    value: SMART_CONTRACT_CONFIG.uniswap.factory,
                  },
                  {
                    label: "SwapRouter02",
                    value: SMART_CONTRACT_CONFIG.uniswap.swapRouter,
                  },
                  {
                    label: "UniversalRouter",
                    value: SMART_CONTRACT_CONFIG.uniswap.universalRouter,
                  },
                  {
                    label: "NonfungiblePositionManager",
                    value: SMART_CONTRACT_CONFIG.uniswap.positionManager,
                  },
                  {
                    label: "QuoterV2",
                    value: SMART_CONTRACT_CONFIG.uniswap.quoterV2,
                  },
                  {
                    label: "Permit2",
                    value: SMART_CONTRACT_CONFIG.uniswap.permit2,
                  },
                ].map((item, i) => (
                  <div key={i} className="bg-black/40 border border-primary/20 p-3 rounded-lg">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-white">{item.label}</p>
                        <p className="text-xs text-muted-foreground font-mono mt-1 break-all">
                          {item.value}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="flex-shrink-0"
                        onClick={() => copyToClipboard(item.value, `uniswap-${i}`)}
                      >
                        {copied === `uniswap-${i}` ? (
                          <Check className="w-4 h-4 text-primary" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-3 p-2 bg-primary/5 rounded">
                Source: <a href="https://docs.uniswap.org/contracts/v3/reference/deployments/WorldChain-deployments" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Uniswap V3 Official Documentation</a>
              </p>
            </CardContent>
          </Card>

          {/* Token Addresses */}
          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-background">
            <CardHeader>
              <CardTitle className="text-lg">Token Addresses</CardTitle>
              <CardDescription>Verified token contracts on World Chain</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  {
                    label: "WLD (Worldcoin)",
                    value: SMART_CONTRACT_CONFIG.tokens.WLD,
                  },
                  {
                    label: "USDC (Circle Native)",
                    value: SMART_CONTRACT_CONFIG.tokens.USDC,
                  },
                  {
                    label: "SUSHI (Sushi Token)",
                    value: SMART_CONTRACT_CONFIG.tokens.SUSHI,
                  },
                  {
                    label: "WETH (Wrapped ETH)",
                    value: SMART_CONTRACT_CONFIG.tokens.WETH,
                  },
                ].map((item, i) => (
                  <div key={i} className="bg-black/40 border border-primary/20 p-3 rounded-lg">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-white">{item.label}</p>
                        <p className="text-xs text-muted-foreground font-mono mt-1 break-all">
                          {item.value}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="flex-shrink-0"
                        onClick={() => copyToClipboard(item.value, `token-${i}`)}
                      >
                        {copied === `token-${i}` ? (
                          <Check className="w-4 h-4 text-primary" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Your Custom Contracts */}
          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-background">
            <CardHeader>
              <CardTitle className="text-lg">Your Custom Contracts</CardTitle>
              <CardDescription>Commission system and integration contracts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  {
                    label: "Commission Manager (Proxy)",
                    value: SMART_CONTRACT_CONFIG.commissionManager.address,
                    type: "critical",
                  },
                  {
                    label: "Adapter",
                    value: SMART_CONTRACT_CONFIG.adapter.address,
                    type: "critical",
                  },
                  {
                    label: "Owner Wallet",
                    value: SMART_CONTRACT_CONFIG.commissionManager.ownerWallet,
                    type: "critical",
                  },
                ].map((item, i) => (
                  <div key={i} className="bg-black/40 border border-primary/20 p-3 rounded-lg">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-white">{item.label}</p>
                        <p className="text-xs text-muted-foreground font-mono mt-1 break-all">
                          {item.value === "0x" ? (
                            <span className="text-yellow-500">Not configured</span>
                          ) : (
                            item.value
                          )}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="flex-shrink-0"
                        onClick={() => copyToClipboard(item.value, `addr-${i}`)}
                      >
                        {copied === `addr-${i}` ? (
                          <Check className="w-4 h-4 text-primary" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-4">
          {[
            {
              title: "Reentrancy Protection",
              description: "All commission functions use nonReentrant guard to prevent reentrancy attacks",
              details: "No recursive calls possible during execution",
            },
            {
              title: "UUPS Proxy Pattern",
              description: "Contract is upgradeable for fixing bugs or security issues",
              details: "Owner can deploy new implementation without losing data. State is preserved.",
            },
            {
              title: "Access Control",
              description: "Owner-only functions for critical operations",
              details:
                "Only owner can modify rates, update pool addresses, update commission wallet, and recover stuck tokens",
            },
            {
              title: "Pool Validation",
              description: "All operations verify pool address is authorized",
              details: "Prevents commissions on unauthorized pools. Invalid pools are rejected.",
            },
            {
              title: "Overflow Protection",
              description: "Solidity 0.8.20+ includes built-in overflow/underflow checks",
              details: "All arithmetic operations are automatically checked. No need for SafeMath.",
            },
            {
              title: "Direct Transfer",
              description: "Commissions sent directly to owner wallet during operation",
              details:
                "No funds held in contract. Each commission is immediately transferred to the owner wallet.",
            },
          ].map((item, i) => (
            <Card key={i} className="border-primary/20 bg-black/40">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  {item.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">{item.description}</p>
                <p className="text-xs text-primary/80 bg-primary/5 p-2 rounded">{item.details}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      {/* Three Pools Configuration */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-background">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Three Pools Support
          </CardTitle>
          <CardDescription>All pools work with the same commission system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                name: "WLD / USDC",
                poolId: "1",
                icon: "⚫💲",
                description: "Primary trading pair for Worldcoin liquidity",
              },
              {
                name: "SUSHI / WLD",
                poolId: "2",
                icon: "🍣⚫",
                description: "Sushi protocol integration with Worldcoin",
              },
              {
                name: "SUSHI / USDC",
                poolId: "3",
                icon: "🍣💲",
                description: "Sushi stable coin liquidity pair",
              },
            ].map((pool) => (
              <div key={pool.poolId} className="bg-black/40 border border-primary/20 p-4 rounded-lg">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="text-2xl">{pool.icon}</span>
                    <p className="font-semibold text-white mt-2">{pool.name}</p>
                  </div>
                  <Badge className="bg-primary/20 text-primary border-primary/40">Pool {pool.poolId}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{pool.description}</p>
                <div className="mt-3 pt-3 border-t border-white/5">
                  <p className="text-xs text-primary/80">
                    <strong>Commission:</strong> 1% deposit, 1% swap, 2% rewards
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Next Steps */}
      <Card className="border-primary/50 bg-primary/5">
        <CardHeader>
          <CardTitle>Next Steps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            1. <strong>Copy smart contract files</strong> from <code className="text-primary">contracts/</code>
          </p>
          <p>
            2. <strong>Deploy to World Chain</strong> using Hardhat or Foundry
          </p>
          <p>
            3. <strong>Update .env with addresses</strong> after deployment
          </p>
          <p>
            4. <strong>Test on testnet first</strong> before mainnet deployment
          </p>
          <p>
            5. <strong>Verify contract source</strong> on World Chain explorer
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
