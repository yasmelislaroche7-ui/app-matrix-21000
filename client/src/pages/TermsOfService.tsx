import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Back Button */}
        <Link href="/profile">
          <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </Link>

        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">Terms of Service</h1>
          <p className="text-lg text-slate-400">Last updated: November 24, 2025</p>
        </div>

        {/* Content */}
        <div className="space-y-6">
          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>1. Agreement to Terms</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                By accessing and using WorldSwap V3, you accept and agree to be bound by the terms and provision of this agreement. 
                If you do not agree to abide by the above, please do not use this service.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>2. Use License</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>Permission is granted to temporarily download one copy of the materials (information or software) on WorldSwap V3 
              for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under 
              this license you may not:</p>
              <ul className="list-disc list-inside space-y-2 mt-2">
                <li>Modify or copy the materials</li>
                <li>Use materials for any commercial purpose or for any public display</li>
                <li>Attempt to decompile or reverse engineer code</li>
                <li>Remove any copyright or other proprietary notations</li>
                <li>Transfer the materials to another person or "mirror" on another server</li>
                <li>Attempt to gain unauthorized access to systems</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>3. World ID Verification Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p className="font-semibold text-foreground">To use WorldSwap V3, you must:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Be verified through World ID (Orb or Device level)</li>
                <li>Be at least 18 years old</li>
                <li>Have control over your World ID and wallet address</li>
                <li>Not impersonate any person or entity</li>
                <li>Not create multiple verified accounts for the same individual</li>
              </ul>
              <p className="mt-4 font-semibold text-foreground">Failure to comply may result in:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Account suspension</li>
                <li>Position liquidation</li>
                <li>Fund forfeiture</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>4. Disclaimer of Warranties</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                The materials on WorldSwap V3 are provided on an 'as is' basis. WorldSwap V3 makes no warranties, expressed or implied, 
                and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions 
                of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation 
                of rights.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>5. Limitations of Liability</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                In no event shall WorldSwap V3 or its suppliers be liable for any damages (including, without limitation, damages for loss 
                of data or profit, or due to business interruption) arising out of the use or inability to use the materials on WorldSwap V3.
              </p>
              <p className="mt-4 font-semibold text-foreground">Specifically, we are not liable for:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Losses due to smart contract vulnerabilities (we provide audited code)</li>
                <li>Losses due to user error or negligence</li>
                <li>Price volatility or market movements</li>
                <li>Third-party service failures (Uniswap V3, blockchain, etc.)</li>
                <li>Hacking or unauthorized access to your wallet</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>6. Accuracy of Materials</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                The materials appearing on WorldSwap V3 could include technical, typographical, or photographic errors. WorldSwap V3 does 
                not warrant that any of the materials on its website are accurate, complete, or current. WorldSwap V3 may make changes 
                to the materials contained on its website at any time without notice.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>7. Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                WorldSwap V3 has not reviewed all of the sites linked to its website and is not responsible for the contents of any such 
                linked site. The inclusion of any link does not imply endorsement by WorldSwap V3 of the site. Use of any such linked 
                website is at the user's own risk.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>8. Modifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                WorldSwap V3 may revise these terms of service for its website at any time without notice. By using this website, you are 
                agreeing to be bound by the then current version of these terms of service.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>9. Governing Law</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                These terms and conditions are governed by and construed in accordance with the laws of World Chain jurisdiction and you 
                irrevocably submit to the exclusive jurisdiction of the courts in that location.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>10. Commission Structure (Transparent Pricing)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p className="font-semibold text-foreground">By using WorldSwap V3, you agree to the following immutable commissions:</p>
              <div className="mt-4 space-y-3">
                <div className="p-3 bg-muted/40 rounded-lg">
                  <p className="font-semibold">Deposit Commission: 1%</p>
                  <p className="text-sm">Applied when you deposit liquidity into pools</p>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg">
                  <p className="font-semibold">Reward Commission: 2%</p>
                  <p className="text-sm">Applied when you claim earned rewards/fees</p>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg">
                  <p className="font-semibold">Swap Commission: 1%</p>
                  <p className="text-sm">Applied on swap transactions (if enabled)</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>11. Risk Acknowledgment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p className="font-semibold text-foreground">You acknowledge and assume the following risks:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Cryptocurrency volatility and price risk</li>
                <li>Smart contract execution risk</li>
                <li>Liquidity provider impermanent loss risk</li>
                <li>Market price slippage</li>
                <li>Blockchain network congestion and failure risk</li>
                <li>Wallet security and key management risk</li>
              </ul>
              <p className="mt-4">
                BY USING WORLDSWAP V3, YOU ACKNOWLEDGE THESE RISKS AND AGREE THAT WORLDSWAP V3 IS NOT LIABLE 
                FOR ANY LOSSES RESULTING FROM THESE RISKS.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>12. Regulatory Compliance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                You are responsible for determining and complying with all applicable laws and regulations in your jurisdiction. 
                WorldSwap V3 operates on World Chain which may have different regulatory requirements than other blockchains.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>13. Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>If you have any questions about these Terms of Service, please contact us at:</p>
              <div className="mt-4 p-4 bg-muted/40 rounded-lg">
                <p><strong>Email:</strong> support@worldswap.io</p>
                <p><strong>Website:</strong> worldswap.io</p>
                <p><strong>Response Time:</strong> Within 24-48 hours</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
