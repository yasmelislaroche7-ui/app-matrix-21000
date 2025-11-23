import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { AlertTriangle, Lock, Unlock, Loader2, CheckCircle2, XCircle, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { SMART_CONTRACT_CONFIG } from "@/lib/smartContractConfig";

interface ContractStatus {
  isPaused: boolean;
  owner: string;
  lastUpdateTime?: string;
}

export default function EmergencyControl() {
  const { toast } = useToast();
  const [isOwner, setIsOwner] = useState(false);
  const [contractStatus, setContractStatus] = useState<ContractStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pauseReason, setPauseReason] = useState("");
  const [resumeReason, setResumeReason] = useState("");
  const ownerWallet = SMART_CONTRACT_CONFIG.commissionManager.ownerWallet.toLowerCase();

  useEffect(() => {
    // Check if current user is owner
    const userWallet = localStorage.getItem("userWallet");
    setIsOwner(userWallet?.toLowerCase() === ownerWallet);

    // Fetch contract status
    fetchContractStatus();
  }, []);

  const fetchContractStatus = async () => {
    try {
      const response = await fetch("/api/contract-status");
      if (response.ok) {
        const data = await response.json();
        setContractStatus(data);
      }
    } catch (error) {
      console.error("Error fetching contract status:", error);
    }
  };

  const handlePauseContract = async () => {
    if (!pauseReason.trim()) {
      toast({
        title: "Reason required",
        description: "Please provide a reason for pausing the contract",
        className: "border-yellow-500/50 bg-black/90 text-white"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/contract/pause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: pauseReason,
          walletAddress: ownerWallet
        })
      });

      if (response.ok) {
        toast({
          title: "Contract Paused ✓",
          description: `Reason: ${pauseReason}`,
          className: "border-red-500/50 bg-black/90 text-white"
        });
        setPauseReason("");
        await fetchContractStatus();
      } else {
        toast({
          title: "Pause Failed",
          description: "Could not pause contract. Verify you are the owner.",
          className: "border-red-500/50 bg-black/90 text-white"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to pause contract",
        className: "border-red-500/50 bg-black/90 text-white"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResumeContract = async () => {
    if (!resumeReason.trim()) {
      toast({
        title: "Reason required",
        description: "Please provide a reason for resuming the contract",
        className: "border-yellow-500/50 bg-black/90 text-white"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/contract/unpause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: resumeReason,
          walletAddress: ownerWallet
        })
      });

      if (response.ok) {
        toast({
          title: "Contract Resumed ✓",
          description: `Reason: ${resumeReason}`,
          className: "border-green-500/50 bg-black/90 text-white"
        });
        setResumeReason("");
        await fetchContractStatus();
      } else {
        toast({
          title: "Resume Failed",
          description: "Could not resume contract. Verify you are the owner.",
          className: "border-red-500/50 bg-black/90 text-white"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resume contract",
        className: "border-red-500/50 bg-black/90 text-white"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOwner) {
    return (
      <div className="space-y-8 pb-12">
        <div className="relative overflow-hidden rounded-2xl bg-red-500/10 text-white min-h-[200px] flex items-center p-8 md:p-12 border border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.1)]">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-red-400 flex items-center gap-2">
              <Lock className="w-8 h-8" /> Access Denied
            </h1>
            <p className="text-gray-300 max-w-md">
              Emergency Control is only available to the contract owner.
            </p>
          </div>
        </div>

        <Card className="border-red-500/30 bg-red-500/5">
          <CardContent className="p-6">
            <div className="flex gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-400 mb-2">Owner Only</p>
                <p className="text-sm text-red-300/80">
                  Only the contract owner (<code className="text-red-200">{ownerWallet.slice(0, 6)}...{ownerWallet.slice(-4)}</code>) can access emergency controls.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-500/20 to-orange-500/20 text-white min-h-[200px] flex items-center p-8 md:p-12 border border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.1)]">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-red-400 flex items-center gap-2">
            <Shield className="w-8 h-8" /> Emergency Control Center
          </h1>
          <p className="text-gray-300 max-w-md">
            Owner-only controls for smart contract pause/resume in case of attack or vulnerability.
          </p>
        </div>
      </div>

      {/* Contract Status */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-background">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Contract Status</CardTitle>
            <Badge
              className={contractStatus?.isPaused ? "bg-red-500/20 text-red-400 border-red-500/40" : "bg-green-500/20 text-green-400 border-green-500/40"}
            >
              {contractStatus?.isPaused ? "🔴 PAUSED" : "🟢 ACTIVE"}
            </Badge>
          </div>
          <CardDescription>Real-time contract state</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-black/40 rounded-lg border border-white/5">
              <p className="text-xs text-muted-foreground uppercase mb-2">Owner Address</p>
              <p className="font-mono text-sm text-primary">{ownerWallet}</p>
            </div>
            <div className="p-4 bg-black/40 rounded-lg border border-white/5">
              <p className="text-xs text-muted-foreground uppercase mb-2">Status</p>
              <div className="flex items-center gap-2">
                {contractStatus?.isPaused ? (
                  <>
                    <XCircle className="w-5 h-5 text-red-500" />
                    <span className="text-red-400 font-bold">Paused</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <span className="text-green-400 font-bold">Active</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 bg-primary/5 rounded-lg border border-primary/30">
            <p className="text-sm text-muted-foreground">
              <strong>Current Status:</strong> Commission Manager is currently <strong className={contractStatus?.isPaused ? "text-red-400" : "text-green-400"}>{contractStatus?.isPaused ? "PAUSED" : "OPERATING NORMALLY"}</strong>. All operations {contractStatus?.isPaused ? "are blocked" : "are active"}.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Pause Control */}
      <Card className="border-red-500/30 bg-gradient-to-br from-red-500/5 to-background">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-400">
            <Lock className="w-5 h-5" />
            Pause Contract
          </CardTitle>
          <CardDescription>Halt all commission collection in case of detected vulnerability</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground uppercase">Reason for Pause</label>
            <Input
              value={pauseReason}
              onChange={(e) => setPauseReason(e.target.value)}
              placeholder="e.g., Security vulnerability detected in swap logic"
              className="bg-black/40 border-red-500/30 focus-visible:ring-red-500/50"
              disabled={isLoading || contractStatus?.isPaused}
            />
          </div>

          <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/20">
            <p className="text-sm text-red-300/80">
              <strong>Warning:</strong> Pausing the contract will immediately halt all commission collection. Users will not be able to deposit, swap, or claim rewards until the contract is resumed.
            </p>
          </div>

          <Button
            onClick={handlePauseContract}
            className="w-full gap-2 bg-red-600 hover:bg-red-700 text-white"
            disabled={isLoading || contractStatus?.isPaused}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Pausing...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Pause Contract Now
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Resume Control */}
      <Card className="border-green-500/30 bg-gradient-to-br from-green-500/5 to-background">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-400">
            <Unlock className="w-5 h-5" />
            Resume Contract
          </CardTitle>
          <CardDescription>Restore normal operations after pause</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground uppercase">Reason for Resume</label>
            <Input
              value={resumeReason}
              onChange={(e) => setResumeReason(e.target.value)}
              placeholder="e.g., Vulnerability patched and verified"
              className="bg-black/40 border-green-500/30 focus-visible:ring-green-500/50"
              disabled={isLoading || !contractStatus?.isPaused}
            />
          </div>

          <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/20">
            <p className="text-sm text-green-300/80">
              <strong>Note:</strong> Resuming the contract will restore all operations. Make sure the vulnerability has been fixed before resuming.
            </p>
          </div>

          <Button
            onClick={handleResumeContract}
            className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white"
            disabled={isLoading || !contractStatus?.isPaused}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Resuming...
              </>
            ) : (
              <>
                <Unlock className="w-4 h-4" />
                Resume Contract Now
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Information */}
      <Card className="border-primary/20 bg-black/40">
        <CardHeader>
          <CardTitle>Emergency Protocol</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="space-y-1">
            <p className="font-semibold text-primary">🔴 If Attack Detected:</p>
            <p className="text-muted-foreground ml-4">1. Click "Pause Contract Now" with description of the attack</p>
            <p className="text-muted-foreground ml-4">2. All commission collection will be immediately halted</p>
            <p className="text-muted-foreground ml-4">3. Review and patch the vulnerability</p>
          </div>

          <div className="space-y-1 mt-4">
            <p className="font-semibold text-green-400">🟢 After Fix:</p>
            <p className="text-muted-foreground ml-4">1. Test the fix on testnet</p>
            <p className="text-muted-foreground ml-4">2. Deploy the patched contract</p>
            <p className="text-muted-foreground ml-4">3. Click "Resume Contract Now" to restore operations</p>
          </div>

          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-xs text-muted-foreground">
              All pause/resume actions are logged on-chain with timestamps and reasons for audit trail compliance.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
