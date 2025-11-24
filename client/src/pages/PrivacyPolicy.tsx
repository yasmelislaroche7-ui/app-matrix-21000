import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function PrivacyPolicy() {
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
          <h1 className="text-4xl font-bold text-white">Privacy Policy</h1>
          <p className="text-lg text-slate-400">Last updated: November 24, 2025</p>
        </div>

        {/* Content */}
        <div className="space-y-6">
          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>1. Introduction</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                WorldSwap V3 ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, 
                use, disclose, and safeguard your information when you use our decentralized liquidity pool application built on World Chain.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>2. Information We Collect</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <div>
                <h4 className="font-semibold text-foreground mb-2">2.1 World ID Information</h4>
                <ul className="list-disc list-inside space-y-2">
                  <li>World ID verification status (verified or not verified)</li>
                  <li>Verification level (Orb or Device)</li>
                  <li>Verification timestamp</li>
                  <li>Anonymized World ID token</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">2.2 Wallet Information</h4>
                <ul className="list-disc list-inside space-y-2">
                  <li>Wallet address (public key)</li>
                  <li>Transaction history on-chain (public)</li>
                  <li>Position data in pools</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">2.3 Activity Data</h4>
                <ul className="list-disc list-inside space-y-2">
                  <li>Deposits and withdrawals</li>
                  <li>Liquidity positions created</li>
                  <li>Rewards claimed</li>
                  <li>Chat messages (if applicable)</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>3. How We Use Your Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <ul className="list-disc list-inside space-y-2">
                <li>Enable World ID verification for Sybil resistance</li>
                <li>Prevent fraud and unauthorized access</li>
                <li>Track and manage liquidity positions</li>
                <li>Process deposits, withdrawals, and reward claims</li>
                <li>Calculate and apply commissions (1% deposits, 2% rewards, 1% swaps)</li>
                <li>Provide customer support and resolve disputes</li>
                <li>Improve app functionality and user experience</li>
                <li>Comply with legal and regulatory requirements</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>4. Data Minimization & Anonymity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                We practice data minimization by only collecting information necessary for app functionality. We leverage World ID's 
                anonymity features by using anonymous credentials instead of personally identifiable information. Wallet addresses are 
                pseudonymous and don't directly identify users.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>5. Data Sharing & Disclosure</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p className="font-semibold text-foreground">We do NOT share your data with third parties except:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Worldcoin Foundation - for World ID verification purposes only</li>
                <li>Smart contract - all transactions are public on World Chain blockchain</li>
                <li>Law enforcement - only when required by law or court order</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>6. User Rights (GDPR Compliance)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p className="font-semibold text-foreground">You have the right to:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Access your personal data</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your data</li>
                <li>Withdraw consent for data processing</li>
                <li>Data portability (receive your data in structured format)</li>
                <li>Lodge a complaint with a data protection authority</li>
              </ul>
              <p className="mt-4">
                To exercise these rights, contact us at: <strong>privacy@worldswap.io</strong>
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>7. Security Measures</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <ul className="list-disc list-inside space-y-2">
                <li>End-to-end encryption for sensitive data</li>
                <li>Blockchain-based verification for transactions</li>
                <li>Rate limiting on API endpoints</li>
                <li>Input validation and sanitization</li>
                <li>Regular security audits (see Security page)</li>
                <li>No storage of private keys or secrets</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>8. Retention Policy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                We retain your data only as long as necessary to provide services and comply with legal obligations. On-chain transaction 
                data is permanent and immutable per blockchain design. Off-chain database records are retained for:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-2">
                <li>Active positions - retained while position is open</li>
                <li>Transaction history - retained for 7 years (tax/legal compliance)</li>
                <li>Chat messages - retained for 90 days then deleted</li>
                <li>Personal data - deleted upon request (where legally possible)</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>9. International Data Transfers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                As a blockchain-based application, your data may be processed across multiple jurisdictions. By using WorldSwap V3, 
                you consent to the transfer of your information to countries outside your country of residence, which may have different 
                data protection laws.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>10. Changes to This Policy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                We may update this Privacy Policy periodically. We will notify you of material changes by updating the "Last updated" date 
                and posting the revised policy on our app. Your continued use of WorldSwap V3 after changes constitutes your acceptance 
                of the revised Privacy Policy.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/30 bg-card/40">
            <CardHeader>
              <CardTitle>11. Contact Us</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>If you have questions about this Privacy Policy, contact us at:</p>
              <div className="mt-4 p-4 bg-muted/40 rounded-lg">
                <p><strong>Email:</strong> privacy@worldswap.io</p>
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
