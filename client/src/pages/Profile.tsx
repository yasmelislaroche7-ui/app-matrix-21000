import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";

export default function Profile() {
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const walletAddress = "0x123456789...";

  useEffect(() => {
    setProfile({
      walletAddress: walletAddress,
      worldId: null,
      isVerified: false,
      createdAt: new Date().toISOString()
    });

    setUserInfo({
      depositAmount: "5000.00",
      sharePercentage: "3.33",
      totalTransactions: 12
    });

    setLoading(false);
  }, []);

  const handleWorldIDVerification = async () => {
    setVerifying(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      const updatedProfile = {
        ...profile,
        worldId: "0x" + Math.random().toString(16).substring(2, 15) + Math.random().toString(16).substring(2, 15),
        isVerified: true
      };

      setProfile(updatedProfile);

      toast({
        title: "World ID Verified!",
        description: "Your identity has been verified on World Chain",
        className: "border-green-500/50 bg-black/90"
      });
    } catch (error: any) {
      toast({
        title: "Verification Failed",
        description: error.message || "Could not verify World ID",
        className: "border-red-500/50 bg-black/90"
      });
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-primary/50">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-4xl font-display font-bold text-primary">Your Profile</h1>
        <p className="text-primary/60 mt-2">Manage your account and World ID verification</p>
      </div>

      {/* Profile Card */}
      <Card className="border-primary/20 bg-black/40">
        <CardHeader>
          <CardTitle className="text-primary flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Account Information
          </CardTitle>
          <CardDescription className="text-primary/50">Your wallet and verification status</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-xs text-primary/70 block mb-2">Wallet Address</label>
            <div className="bg-black/60 border border-primary/30 rounded-lg p-3 text-primary font-mono text-sm break-all">
              {walletAddress}
            </div>
          </div>

          <div>
            <label className="text-xs text-primary/70 block mb-2">Verification Status</label>
            <div className="flex items-center gap-3">
              {profile.isVerified ? (
                <>
                  <Badge className="bg-green-500/20 text-green-400 border-green-500 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Verified
                  </Badge>
                  <span className="text-sm text-green-400">World ID verified ✓</span>
                </>
              ) : (
                <>
                  <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Unverified
                  </Badge>
                  <span className="text-sm text-yellow-400">Verification required</span>
                </>
              )}
            </div>
          </div>

          {profile.isVerified && (
            <div>
              <label className="text-xs text-primary/70 block mb-2">World ID</label>
              <div className="bg-black/60 border border-primary/30 rounded-lg p-3 text-primary font-mono text-sm break-all">
                {profile.worldId}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* World ID Verification */}
      {!profile.isVerified ? (
        <Card className="border-primary/20 bg-black/40 p-6">
          <div className="text-center space-y-6">
            <div>
              <h3 className="text-xl font-bold text-primary mb-2">Verify with World ID</h3>
              <p className="text-primary/60">Required to deposit USDC and use the trading pool</p>
            </div>

            <div className="bg-primary/5 border border-primary/30 rounded-lg p-6 space-y-4">
              <p className="text-primary text-sm">Click the button below to verify your identity with World ID</p>
              <Button 
                onClick={handleWorldIDVerification}
                disabled={verifying}
                className="bg-primary text-black hover:bg-primary/90 font-bold"
                size="lg"
              >
                {verifying ? "Verifying..." : "Verify with World ID"}
              </Button>
            </div>

            <div className="text-sm text-primary/50 space-y-1">
              <p>✓ Secure identity verification</p>
              <p>✓ Required to prevent fraud</p>
              <p>✓ Takes less than 1 minute</p>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="border-green-500/30 bg-green-500/5 p-6">
          <div className="text-center space-y-4">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
            <h3 className="text-xl font-bold text-green-400">Verification Complete</h3>
            <p className="text-primary/60">You can now deposit USDC and participate in the pool</p>
          </div>
        </Card>
      )}

      {/* Pool Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Your Deposit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">${parseFloat(userInfo.depositAmount).toFixed(2)}</div>
            <p className="text-xs text-primary/50 mt-1">Pool participation</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Your Share</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{parseFloat(userInfo.sharePercentage).toFixed(2)}%</div>
            <p className="text-xs text-primary/50 mt-1">Of total pool</p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary/70">Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{userInfo.totalTransactions}</div>
            <p className="text-xs text-primary/50 mt-1">Total activity</p>
          </CardContent>
        </Card>
      </div>

      {/* Info Box */}
      <Card className="border-primary/20 bg-black/40 p-6">
        <h3 className="text-primary font-bold mb-4">About World ID</h3>
        <div className="space-y-3 text-sm text-primary/70">
          <p>
            <span className="text-primary font-semibold">World ID</span> is a digital identity system that verifies you're human without collecting personal data.
          </p>
          <p>
            <span className="text-primary font-semibold">Why required?</span> To prevent fraud and comply with regulations for financial services.
          </p>
          <p>
            <span className="text-primary font-semibold">Privacy:</span> Your data is never shared. Only verification status is stored.
          </p>
          <p>
            <span className="text-primary font-semibold">How it works:</span> Scan with your phone or use facial recognition. Takes about 30 seconds.
          </p>
        </div>
      </Card>

      {/* 1% Commission Info */}
      <Card className="border-primary/20 bg-black/40 p-6">
        <h3 className="text-primary font-bold mb-4">Deposit Commission Structure</h3>
        <div className="space-y-3 text-sm text-primary/70">
          <p>
            <span className="text-primary font-semibold">1% Commission:</span> Applied to all USDC deposits to the pool
          </p>
          <p>
            <span className="text-primary font-semibold">How it works:</span> When you deposit $100, you pay $1 in commission (1%). The remaining $99 goes to the pool.
          </p>
          <p>
            <span className="text-primary font-semibold">Purpose:</span> Funds platform operations, maintenance, and improvements.
          </p>
          <div className="bg-primary/10 border border-primary/30 rounded-lg p-3 mt-4">
            <p className="text-xs">Example: Deposit $5,000 USDC → Commission: $50 → Pool receives: $4,950</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
