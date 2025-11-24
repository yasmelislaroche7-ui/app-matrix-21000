import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, Clock, Download, ExternalLink } from "lucide-react";

export default function WorldcoinVerification() {
  const verificationSteps = [
    {
      step: 1,
      title: "World ID Verification",
      description: "Verify your identity through World ID (Orb or Device level)",
      status: "required",
      icon: "🆔"
    },
    {
      step: 2,
      title: "Wallet Connection",
      description: "Connect your World Chain wallet address",
      status: "active",
      icon: "💼"
    },
    {
      step: 3,
      title: "Profile Completion",
      description: "Complete your user profile with accurate information",
      status: "active",
      icon: "👤"
    },
    {
      step: 4,
      title: "Agreement Acceptance",
      description: "Accept Privacy Policy and Terms of Service",
      status: "active",
      icon: "📋"
    },
    {
      step: 5,
      title: "Activity Verification",
      description: "Demonstrate app usage over 48 hours",
      status: "pending",
      icon: "⚙️"
    }
  ];

  const requirements = [
    {
      category: "Technical",
      items: [
        "MiniKit SDK integration ✓",
        "World ID verification ✓",
        "Backend verification ✓",
        "Mobile-responsive design ✓",
        "Cross-platform support (iOS & Android) ✓"
      ]
    },
    {
      category: "Legal & Privacy",
      items: [
        "Privacy Policy ✓",
        "Terms of Service ✓",
        "GDPR Compliance ✓",
        "Data Minimization ✓",
        "User Consent Management ✓"
      ]
    },
    {
      category: "Security",
      items: [
        "Security Audit Report ✓",
        "Smart Contract Verification ✓",
        "Input Validation ✓",
        "Rate Limiting ✓",
        "Reentrancy Protection ✓"
      ]
    },
    {
      category: "Functionality",
      items: [
        "Real Uniswap V3 Integration ✓",
        "NFT Position Management ✓",
        "Reward System ✓",
        "Emergency Refund System ✓",
        "Chat & Voting Features ✓"
      ]
    }
  ];

  const downloadSubmissionChecklist = () => {
    const checklist = {
      appName: "WorldSwap V3",
      category: "DeFi/Liquidity Protocol",
      verificationDate: new Date().toISOString(),
      requirements: {
        technical: {
          miniKitIntegration: true,
          worldIdIntegration: true,
          backendVerification: true,
          mobileDesign: true,
          crossPlatform: true
        },
        legal: {
          privacyPolicy: true,
          termsOfService: true,
          gdprCompliant: true,
          dataMinimization: true,
          userConsent: true
        },
        security: {
          auditReport: true,
          smartContractVerification: true,
          inputValidation: true,
          rateLimiting: true,
          reentrancyProtection: true
        },
        functionality: {
          uniswapIntegration: true,
          nftPositions: true,
          rewardSystem: true,
          emergencyRefund: true,
          chatFeatures: true
        }
      },
      commissionStructure: {
        deposits: "1%",
        rewards: "2%",
        swaps: "1%"
      },
      supportChannels: {
        email: "support@worldswap.io",
        responseTime: "24-48 hours",
        website: "worldswap.io"
      },
      developerInfo: {
        name: "WorldSwap Team",
        email: "dev@worldswap.io",
        website: "worldswap.io"
      },
      submissionStatus: "Ready for Review"
    };

    const element = document.createElement("a");
    element.setAttribute("href", "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(checklist, null, 2)));
    element.setAttribute("download", `worldswap-v3-worldcoin-submission-${Date.now()}.json`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">Worldcoin Mini App Verification</h1>
          <p className="text-lg text-slate-400">
            Complete checklist of all Worldcoin Mini App requirements
          </p>
        </div>

        {/* Status Banner */}
        <Card className="border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-teal-500/10">
          <CardHeader>
            <div className="flex items-center gap-3 justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                <div>
                  <CardTitle className="text-emerald-400">Ready for Submission</CardTitle>
                  <CardDescription>All requirements met for Worldcoin Developer Portal</CardDescription>
                </div>
              </div>
              <Button
                onClick={downloadSubmissionChecklist}
                className="bg-emerald-600 hover:bg-emerald-700"
                data-testid="button-download-worldcoin-checklist"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Checklist
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Verification Steps */}
        <Card className="border-border/30">
          <CardHeader>
            <CardTitle>Verification Process</CardTitle>
            <CardDescription>Steps to complete Worldcoin verification</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {verificationSteps.map((item) => (
                <div key={item.step} className="flex gap-4 p-4 rounded-lg bg-muted/40 border border-border/30">
                  <div className="text-3xl">{item.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-foreground">Step {item.step}: {item.title}</h4>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                        item.status === 'required' ? 'bg-red-500/20 text-red-400' :
                        item.status === 'active' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {item.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Requirements by Category */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Requirements Checklist</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requirements.map((category) => (
              <Card key={category.category} className="border-border/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    {category.category}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {category.items.map((item, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                        <span className="text-emerald-400">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Prohibited Content */}
        <Card className="border-yellow-500/30 bg-yellow-500/10">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-yellow-500" />
              <CardTitle className="text-yellow-600 dark:text-yellow-400">Prohibited Content</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              WorldSwap V3 complies with all Worldcoin Mini App policies:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                "✓ No impersonation of Worldcoin",
                "✓ No physical harm risks",
                "✓ No tobacco or illegal drugs",
                "✓ No excessive alcohol promotion",
                "✓ No chance-based gambling",
                "✓ No external purchase redirects"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-emerald-400">
                  {item}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Developer Portal Links */}
        <Card className="border-cyan-500/30 bg-cyan-500/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ExternalLink className="w-5 h-5 text-cyan-400" />
              Worldcoin Developer Resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <a
                href="https://developer.worldcoin.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-lg bg-card/40 border border-cyan-500/20 hover:bg-card/60 transition-colors"
                data-testid="link-worldcoin-developer"
              >
                <div className="font-semibold text-cyan-400 mb-1">Developer Portal</div>
                <p className="text-xs text-muted-foreground">Submit your app for verification</p>
              </a>
              <a
                href="https://docs.world.org/mini-apps"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-lg bg-card/40 border border-cyan-500/20 hover:bg-card/60 transition-colors"
                data-testid="link-worldcoin-docs"
              >
                <div className="font-semibold text-cyan-400 mb-1">Mini Apps Documentation</div>
                <p className="text-xs text-muted-foreground">Complete technical guide</p>
              </a>
              <a
                href="https://docs.world.org/mini-apps/design/app-guidelines"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-lg bg-card/40 border border-cyan-500/20 hover:bg-card/60 transition-colors"
                data-testid="link-worldcoin-guidelines"
              >
                <div className="font-semibold text-cyan-400 mb-1">Design Guidelines</div>
                <p className="text-xs text-muted-foreground">Mobile-first design requirements</p>
              </a>
              <a
                href="https://docs.world.org/mini-apps/more/policy"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-lg bg-card/40 border border-cyan-500/20 hover:bg-card/60 transition-colors"
                data-testid="link-worldcoin-policy"
              >
                <div className="font-semibold text-cyan-400 mb-1">Policy Guide</div>
                <p className="text-xs text-muted-foreground">Content and submission policies</p>
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Contact Support */}
        <Card className="border-border/30">
          <CardHeader>
            <CardTitle>Need Help?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              For questions about Worldcoin verification requirements or submission:
            </p>
            <div className="p-4 bg-muted/40 rounded-lg space-y-2">
              <p><strong>Support Email:</strong> support@worldswap.io</p>
              <p><strong>Developer Email:</strong> dev@worldswap.io</p>
              <p><strong>Response Time:</strong> Within 24-48 hours</p>
              <p><strong>Telegram Community:</strong> World Developers Group</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
