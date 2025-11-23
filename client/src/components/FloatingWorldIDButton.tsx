import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useWorldcoin } from "@/lib/worldcoin-context";
import { Globe, LogOut, Loader2, Check, Zap } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export function FloatingWorldIDButton() {
  const { isVerified, userAddress, verify, logout } = useWorldcoin();
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleVerify = async () => {
    setIsLoading(true);
    try {
      await verify();
      toast({
        title: "World ID Verified",
        description: "You now have access to gas-free transactions",
        className: "border-primary/50 bg-black/90 text-white"
      });
    } catch (error) {
      toast({
        title: "Verification Failed",
        description: "Please try again",
        className: "border-red-500/50 bg-black/90 text-white"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Logged Out",
      description: "Your World ID has been disconnected",
      className: "border-primary/50 bg-black/90 text-white"
    });
  };

  if (isVerified && userAddress) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button 
            className="fixed top-4 right-4 md:top-6 md:right-6 gap-2 font-mono border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-all z-40 shadow-[0_0_15px_rgba(34,197,94,0.2)]"
          >
            <Check className="w-4 h-4 text-green-500" />
            <span className="hidden sm:inline">{userAddress.slice(0, 6)}...{userAddress.slice(-4)}</span>
            <span className="sm:hidden text-xs">✓</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-black border border-primary/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <Globe className="w-5 h-5 text-primary" />
              World ID Verified
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-xs text-muted-foreground uppercase mb-1">Wallet Address</p>
              <p className="font-mono text-sm text-primary">{userAddress}</p>
            </div>
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="w-4 h-4 text-green-400" />
                <p className="text-xs text-muted-foreground uppercase">Gas-Free Transactions</p>
              </div>
              <p className="text-xs text-green-400">Enabled</p>
            </div>
            <Button 
              variant="destructive"
              className="w-full gap-2"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" />
              Disconnect
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Button 
      className="fixed top-4 right-4 md:top-6 md:right-6 gap-2 bg-primary text-black hover:bg-primary/90 font-medium shadow-[0_0_15px_rgba(34,197,94,0.3)] hover:shadow-[0_0_25px_rgba(34,197,94,0.5)] transition-all z-40"
      onClick={handleVerify}
      disabled={isLoading}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="hidden sm:inline">Verifying...</span>
        </>
      ) : (
        <>
          <Globe className="w-4 h-4" />
          <span className="hidden sm:inline">Verify World ID</span>
          <span className="sm:hidden text-xs">ID</span>
        </>
      )}
    </Button>
  );
}
