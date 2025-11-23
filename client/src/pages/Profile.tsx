import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge"; // Assuming you might add a Badge component or use standard div
import { CheckCircle2, ShieldCheck, Wallet, ExternalLink, Copy } from "lucide-react";
import { useState } from "react";
import orbTexture from "@assets/generated_images/abstract_digital_iris_orb_texture.png";

export default function Profile() {
  const [isConnected, setIsConnected] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleConnect = () => {
    setIsConnected(true);
  };

  const handleVerify = () => {
    // Simulate verification delay
    setTimeout(() => setIsVerified(true), 1500);
  };

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-black text-white min-h-[200px] flex items-center p-8 md:p-12">
        <div className="absolute inset-0 z-0 opacity-50">
          <img src={orbTexture} alt="World ID Background" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-linear-to-r from-black via-black/80 to-transparent z-0" />
        
        <div className="relative z-10 space-y-2">
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
            World ID Profile
          </h1>
          <p className="text-gray-300 max-w-md">
            Manage your identity and connected wallets on World Chain.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Wallet Connection Card */}
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Wallet Status</CardTitle>
              <Wallet className="w-5 h-5 text-muted-foreground" />
            </div>
            <CardDescription>Connect your World App wallet</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!isConnected ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto">
                  <Wallet className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">No wallet connected</p>
                <Button onClick={handleConnect} className="w-full md:w-auto" size="lg">
                  Connect World App
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg border border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center font-bold">
                      W
                    </div>
                    <div>
                      <p className="font-mono font-medium">0x3f...9a21</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        World Chain <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block ml-1" />
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon">
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm font-medium">Assets</p>
                  <div className="flex justify-between items-center p-3 hover:bg-secondary/30 rounded-md transition-colors">
                    <span className="flex items-center gap-2"><span className="text-lg">⚫</span> WLD</span>
                    <span className="font-mono">245.50</span>
                  </div>
                  <div className="flex justify-between items-center p-3 hover:bg-secondary/30 rounded-md transition-colors">
                    <span className="flex items-center gap-2"><span className="text-lg">Ξ</span> ETH</span>
                    <span className="font-mono">1.42</span>
                  </div>
                  <div className="flex justify-between items-center p-3 hover:bg-secondary/30 rounded-md transition-colors">
                    <span className="flex items-center gap-2"><span className="text-lg">💲</span> USDC</span>
                    <span className="font-mono">1,240.00</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* World ID Verification Card */}
        <Card className="h-full border-black/5 dark:border-white/10 overflow-hidden relative">
           {isVerified && (
             <div className="absolute top-0 right-0 p-4">
               <div className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 uppercase tracking-wider">
                 Verified <CheckCircle2 className="w-3 h-3" />
               </div>
             </div>
           )}
          <CardHeader>
             <div className="flex items-center justify-between">
              <CardTitle>Human Verification</CardTitle>
              <ShieldCheck className="w-5 h-5 text-muted-foreground" />
            </div>
            <CardDescription>Verify with World ID to unlock perks</CardDescription>
          </CardHeader>
          <CardContent>
            {!isConnected ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm italic py-12">
                Connect wallet to view status
              </div>
            ) : isVerified ? (
              <div className="space-y-6">
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <div className="w-20 h-20 bg-black text-white rounded-full flex items-center justify-center mb-4 shadow-xl shadow-black/10">
                    <ShieldCheck className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold">Verified Human</h3>
                  <p className="text-muted-foreground text-sm mt-1">Orb Verification Complete</p>
                </div>
                
                <div className="space-y-3">
                  <div className="p-3 bg-secondary/50 rounded-lg border border-border/50 flex items-center gap-3">
                     <CheckCircle2 className="w-5 h-5 text-green-500" />
                     <div className="text-sm">
                       <p className="font-medium">Gas-free transactions</p>
                       <p className="text-muted-foreground text-xs">Up to 5 per month</p>
                     </div>
                  </div>
                  <div className="p-3 bg-secondary/50 rounded-lg border border-border/50 flex items-center gap-3">
                     <CheckCircle2 className="w-5 h-5 text-green-500" />
                     <div className="text-sm">
                       <p className="font-medium">Priority Support</p>
                     </div>
                  </div>
                </div>
              </div>
            ) : (
               <div className="text-center py-8 space-y-4">
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  Verify that you are a unique human to access gas-free transactions and exclusive pools.
                </p>
                <Button onClick={handleVerify} className="w-full md:w-auto bg-black text-white hover:bg-gray-800" size="lg">
                  Verify with World ID
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
