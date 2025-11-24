import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, AlertTriangle, CheckCircle2, ExternalLink } from "lucide-react";
import { BackButton } from "@/components/BackButton";

export default function Security() {
  const vulnerabilities = [
    {
      category: "Reentrancy Attacks",
      severity: "CRITICAL",
      status: "MITIGATED",
      description: "Prevents repeated contract calls to drain funds",
      mitigation: ["Checks-Effects-Interactions pattern", "NonReentrant guards", "Transaction mutex locks"],
      color: "from-red-500 to-orange-500"
    },
    {
      category: "Integer Overflow/Underflow",
      severity: "CRITICAL",
      status: "MITIGATED",
      description: "Prevents math operations that exceed type boundaries",
      mitigation: ["Decimal.js for arbitrary precision", "Solidity 0.8+ SafeMath", "Amount bounds validation"],
      color: "from-orange-500 to-yellow-500"
    },
    {
      category: "Front-Running Attacks",
      severity: "HIGH",
      status: "MITIGATED",
      description: "Prevents attackers from inserting transactions ahead of users",
      mitigation: ["Slippage tolerance enforcement (5%)", "Amount minimum checks", "Block-based ordering"],
      color: "from-yellow-500 to-green-500"
    },
    {
      category: "Price Oracle Manipulation",
      severity: "CRITICAL",
      status: "MITIGATED",
      description: "Prevents artificial price feed manipulation attacks",
      mitigation: ["Uniswap V3 TWAP oracle", "Multi-timeframe validation", "Price bound checks (±10%)"],
      color: "from-green-500 to-blue-500"
    },
    {
      category: "Flash Loan Attacks",
      severity: "CRITICAL",
      status: "MITIGATED",
      description: "Prevents uncollateralized loan exploitation",
      mitigation: ["Block-boundary balance validation", "TWAP for position value", "Single-block rejection"],
      color: "from-blue-500 to-purple-500"
    },
    {
      category: "Access Control Violations",
      severity: "CRITICAL",
      status: "IMPLEMENTED",
      description: "Prevents unauthorized parties from elevated privileges",
      mitigation: ["Role-based access control (RBAC)", "Owner verification", "Function-level permissions"],
      color: "from-purple-500 to-pink-500"
    },
    {
      category: "Commission & Math Attacks",
      severity: "MEDIUM",
      status: "MITIGATED",
      description: "Prevents exploitation of commission calculations",
      mitigation: ["Immutable commission rates", "Decimal.js precision", "Minimum deposit threshold"],
      color: "from-pink-500 to-red-500"
    }
  ];

  const downloadAudit = () => {
    const auditReport = {
      title: "WorldSwap V3 Security Audit Report",
      date: new Date().toISOString(),
      status: "PRODUCTION-READY WITH SECURITY HARDENING",
      vulnerabilities: vulnerabilities.map(v => ({
        ...v,
        timestamp: new Date().toISOString()
      })),
      commissionRates: {
        deposit: "1%",
        reward: "2%",
        swap: "1%"
      },
      securityFeatures: [
        "Wallet address validation on all operations",
        "Rate limiting enabled on all endpoints",
        "HTTPS enforced in production",
        "Environment variables encrypted",
        "Input validation on every endpoint",
        "Transaction locking mechanism",
        "Security event logging enabled",
        "Suspicious activity detection"
      ]
    };

    const element = document.createElement("a");
    element.setAttribute("href", "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditReport, null, 2)));
    element.setAttribute("download", `worldswap-v3-security-audit-${Date.now()}.json`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="relative">
      <BackButton />
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
        <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-cyan-400" />
            <h1 className="text-4xl font-bold text-white">Security Audit</h1>
          </div>
          <p className="text-lg text-slate-400">
            Comprehensive vulnerability assessment and mitigation strategies
          </p>
        </div>

        {/* Status Banner */}
        <Card className="border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-teal-500/10">
          <CardHeader>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              <div>
                <CardTitle className="text-emerald-400">Production Ready</CardTitle>
                <CardDescription>All critical vulnerabilities have been identified and mitigated</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Commission Rates */}
        <Card className="border-border/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Commission Structure
            </CardTitle>
            <CardDescription>Fixed and audited commission rates</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { type: "Deposits", rate: "1%", description: "Applied on all deposits" },
              { type: "Rewards", rate: "2%", description: "Applied when claiming rewards" },
              { type: "Swaps", rate: "1%", description: "Applied on swap operations" }
            ].map((item) => (
              <Card key={item.type} className="p-4 bg-muted/40">
                <p className="text-sm text-muted-foreground mb-1">{item.type}</p>
                <p className="text-2xl font-bold text-amber-400">{item.rate}</p>
                <p className="text-xs text-muted-foreground mt-2">{item.description}</p>
              </Card>
            ))}
          </CardContent>
        </Card>

        {/* Vulnerabilities Grid */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Vulnerability Assessment</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vulnerabilities.map((vuln) => (
              <Card key={vuln.category} className="border-border/30 hover:border-border/50 transition-colors">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-base">{vuln.category}</CardTitle>
                    <div className="flex gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                        vuln.severity === "CRITICAL" ? "bg-red-500/20 text-red-400" :
                        vuln.severity === "HIGH" ? "bg-orange-500/20 text-orange-400" :
                        "bg-yellow-500/20 text-yellow-400"
                      }`}>
                        {vuln.severity}
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold">
                        {vuln.status}
                      </span>
                    </div>
                  </div>
                  <CardDescription className="text-sm">{vuln.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Mitigations:</p>
                    <ul className="space-y-1">
                      {vuln.mitigation.map((m, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                          <span className="text-emerald-400 mt-1">✓</span>
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Security Checklist */}
        <Card className="border-border/30">
          <CardHeader>
            <CardTitle>Security Implementation Checklist</CardTitle>
            <CardDescription>All critical security measures have been implemented</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                "Contract code audited",
                "Wallet address validation enabled",
                "Rate limiting on all endpoints",
                "HTTPS enforced in production",
                "Environment variables encrypted",
                "Input validation on every endpoint",
                "Amount bounds checking active",
                "Price validation active",
                "Access control enforced",
                "Transaction locking in place",
                "Error messages sanitized",
                "Security event logging enabled"
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 p-2 rounded-lg bg-muted/40">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Download Report */}
        <Card className="border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 to-blue-500/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ExternalLink className="w-5 h-5 text-cyan-400" />
              Download Full Audit Report
            </CardTitle>
            <CardDescription>Complete JSON audit report with vulnerability details and timestamps</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={downloadAudit}
              className="w-full md:w-auto bg-cyan-500 hover:bg-cyan-600 text-white"
              data-testid="button-download-audit"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Download Audit JSON
            </Button>
          </CardContent>
        </Card>

        {/* Best Practices */}
        <Card className="border-border/30">
          <CardHeader>
            <CardTitle>Best Practices for Users</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Smart Contract
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Use only official Uniswap V3 contracts</li>
                  <li>• Always validate token addresses</li>
                  <li>• Enforce fee tier restrictions</li>
                  <li>• Use TWAP for price feeds</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  User Safety
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Never auto-sign transactions</li>
                  <li>• Review all confirmations carefully</li>
                  <li>• Use hardware wallet support</li>
                  <li>• Verify contract addresses</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
    </div>
  );
}
