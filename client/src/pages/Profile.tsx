import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CheckCircle2, ShieldCheck, Wallet, ExternalLink, Copy, Users, ThumbsUp, ThumbsDown, MessageSquare, Send, ArrowUpRight, ArrowDownLeft, TrendingUp, Loader2, LogOut, Percent, BarChart3, X, Code2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import orbTexture from "@assets/generated_images/abstract_digital_iris_orb_texture.png";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface Commission {
  id: string;
  walletAddress: string;
  commissionType: 'deposit' | 'reward' | 'swap';
  commissionPercentage: string;
  originalAmount: string;
  commissionAmount: string;
  tokenSymbol: string;
  poolId: string | null;
  timestamp: string;
}

interface Poll {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  creatorAddress: string;
  creatorUsername: string;
  votesA: number;
  votesB: number;
  timestamp: string;
}

interface Message {
  id: number;
  user: string;
  text?: string;
  isCreator: boolean;
  isPoll?: boolean;
  pollId?: string;
  poll?: Poll;
}

export default function Profile() {
  const { toast } = useToast();
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  
  // Social Features State
  const [onlineUsers, setOnlineUsers] = useState(1243);
  const [likes, setLikes] = useState(892);
  const [dislikes, setDislikes] = useState(14);
  const [hasReacted, setHasReacted] = useState<'like' | 'dislike' | null>(null);
  const [chatMessage, setChatMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, user: "Creator", text: "Welcome to WorldSwap V3! Let me know if you have any feedback.", isCreator: true, isPoll: false },
    { id: 2, user: "0x7a...2b91", text: "Love the new matrix theme!", isCreator: false, isPoll: false },
    { id: 3, user: "0x3c...8f12", text: "How do I verify my World ID?", isCreator: false, isPoll: false },
  ]);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  // Poll State
  const [showPollDialog, setShowPollDialog] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptionA, setPollOptionA] = useState("");
  const [pollOptionB, setPollOptionB] = useState("");
  const [userVotes, setUserVotes] = useState<Record<string, 'A' | 'B'>>({});
  
  // Commission State
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [commissionSummary, setCommissionSummary] = useState({ deposits: '0', rewards: '0', swaps: '0' });
  const walletAddress = "0x3f...9a21";

  useEffect(() => {
    // Simulate fluctuating online users
    const interval = setInterval(() => {
      setOnlineUsers(prev => prev + Math.floor(Math.random() * 5) - 2);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isConnected) {
      // Fetch user commissions and summary when wallet is connected
      const fetchCommissionData = async () => {
        try {
          const [commissionsRes, summaryRes] = await Promise.all([
            fetch(`/api/commissions/${walletAddress}`),
            fetch('/api/commissions-summary')
          ]);
          
          if (commissionsRes.ok) {
            const data = await commissionsRes.json();
            setCommissions(data || []);
          }
          
          if (summaryRes.ok) {
            const data = await summaryRes.json();
            setCommissionSummary(data);
          }
        } catch (error) {
          console.error('Error fetching commission data:', error);
        }
      };
      
      fetchCommissionData();
    }
  }, [isConnected]);

  const handleConnect = () => {
    setIsConnecting(true);
    setTimeout(() => {
      setIsConnected(true);
      setIsConnecting(false);
      toast({
         title: "Wallet Connected",
         description: "Successfully connected to World App Wallet",
         className: "border-primary/50 bg-black/90 text-white"
      });
    }, 1500);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    toast({
       title: "Wallet Disconnected",
       description: "Disconnected from World App Wallet",
       className: "border-red-500/50 bg-black/90 text-white"
    });
  };

  const handleVerify = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerified(true);
      setIsVerifying(false);
       toast({
         title: "Verification Complete",
         description: "You are now a verified human!",
         className: "border-green-500/50 bg-black/90 text-white"
      });
    }, 2000);
  };

  const handleLike = () => {
    if (hasReacted === 'like') return;
    if (hasReacted === 'dislike') {
      setDislikes(prev => prev - 1);
    }
    setLikes(prev => prev + 1);
    setHasReacted('like');
  };

  const handleDislike = () => {
    if (hasReacted === 'dislike') return;
    if (hasReacted === 'like') {
      setLikes(prev => prev - 1);
    }
    setDislikes(prev => prev + 1);
    setHasReacted('dislike');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    
    const newMessage: Message = {
      id: messages.length + 1,
      user: isConnected ? "0x3f...9a21" : "Guest",
      text: chatMessage,
      isCreator: false,
      isPoll: false
    };
    
    setMessages([...messages, newMessage]);
    setChatMessage("");
    
    // Scroll to bottom
    setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }, 100);
  };

  const handleCreatePoll = () => {
    if (!pollQuestion.trim() || !pollOptionA.trim() || !pollOptionB.trim()) {
      toast({
        title: "All fields required",
        description: "Please fill in the question and both options",
        className: "border-yellow-500/50 bg-black/90 text-white"
      });
      return;
    }

    const newPoll: Poll = {
      id: `poll-${Date.now()}`,
      question: pollQuestion,
      optionA: pollOptionA,
      optionB: pollOptionB,
      creatorAddress: isConnected ? walletAddress : "Guest",
      creatorUsername: isConnected ? walletAddress : "Guest",
      votesA: 0,
      votesB: 0,
      timestamp: new Date().toISOString()
    };

    const newMessage: Message = {
      id: messages.length + 1,
      user: isConnected ? walletAddress : "Guest",
      isCreator: false,
      isPoll: true,
      pollId: newPoll.id,
      poll: newPoll
    };

    setMessages([...messages, newMessage]);
    setPollQuestion("");
    setPollOptionA("");
    setPollOptionB("");
    setShowPollDialog(false);

    setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }, 100);
  };

  const handleVote = (pollId: string, option: 'A' | 'B') => {
    if (!isConnected) {
      toast({
        title: "Connect wallet to vote",
        description: "You need to connect your wallet to vote",
        className: "border-yellow-500/50 bg-black/90 text-white"
      });
      return;
    }

    setUserVotes({ ...userVotes, [pollId]: option });

    // Update poll votes
    setMessages(messages.map(msg => {
      if (msg.isPoll && msg.poll?.id === pollId) {
        const updatedPoll = { ...msg.poll };
        if (option === 'A') updatedPoll.votesA += 1;
        if (option === 'B') updatedPoll.votesB += 1;
        return { ...msg, poll: updatedPoll };
      }
      return msg;
    }));

    toast({
      title: "Vote recorded",
      description: `You voted for option ${option}`,
      className: "border-primary/50 bg-black/90 text-white"
    });
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="relative overflow-hidden rounded-2xl bg-black text-white min-h-[200px] flex items-center p-8 md:p-12 border border-white/10 shadow-[0_0_50px_rgba(0,255,0,0.1)]">
        <div className="absolute inset-0 z-0 opacity-40">
          <img src={orbTexture} alt="World ID Background" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-linear-to-r from-black via-black/80 to-transparent z-0" />
        
        <div className="relative z-10 space-y-2">
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
            World ID Profile
          </h1>
          <p className="text-gray-300 max-w-md">
            Manage your identity and connected wallets on World Chain.
          </p>
        </div>
      </div>

      {/* Community & Social Section */}
      <div className="glass-panel rounded-xl overflow-hidden border border-primary/20 shadow-[0_0_20px_rgba(0,255,0,0.05)]">
        <div className="p-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
           <div>
             <h2 className="text-2xl font-display font-bold flex items-center gap-2 text-primary">
               Community Hub <Users className="w-6 h-6" />
             </h2>
             <p className="text-muted-foreground text-sm">Connect with other WorldSwap users</p>
           </div>
           <div className="flex items-center gap-6">
             <div className="flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-full border border-primary/30">
               <div className="w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_8px_#22c55e]" />
               <span className="font-mono font-bold text-primary">{onlineUsers.toLocaleString()}</span>
               <span className="text-xs text-muted-foreground">Online</span>
             </div>
             <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`gap-2 hover:text-green-400 hover:bg-green-400/10 transition-all ${hasReacted === 'like' ? 'text-green-400 bg-green-400/10' : ''}`}
                  onClick={handleLike}
                >
                  <ThumbsUp className="w-4 h-4" /> {likes}
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`gap-2 hover:text-red-400 hover:bg-red-400/10 transition-all ${hasReacted === 'dislike' ? 'text-red-400 bg-red-400/10' : ''}`}
                  onClick={handleDislike}
                >
                  <ThumbsDown className="w-4 h-4" /> {dislikes}
                </Button>
             </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 h-[500px]">
          {/* Chat Area */}
          <div className="lg:col-span-3 flex flex-col h-full bg-black/40">
             <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent" ref={chatContainerRef}>
               {messages.map((msg) => (
                 <div key={msg.id}>
                   {msg.isPoll && msg.poll ? (
                     <div className={`bg-primary/10 border border-primary/30 p-4 rounded-lg max-w-2xl backdrop-blur-sm`}>
                       <div className="flex items-center gap-2 mb-3">
                         <BarChart3 className="w-4 h-4 text-primary" />
                         <span className="text-xs font-mono text-muted-foreground">{msg.user}</span>
                       </div>
                       <h4 className="text-sm font-bold text-foreground mb-3">{msg.poll.question}</h4>
                       
                       <div className="space-y-2">
                         {/* Option A */}
                         <div className="space-y-1">
                           <div className="flex items-center justify-between gap-2 mb-1">
                             <Button
                               size="sm"
                               variant={userVotes[msg.poll?.id!] === 'A' ? 'default' : 'outline'}
                               onClick={() => msg.poll && handleVote(msg.poll.id, 'A')}
                               className="flex-1 text-xs py-1.5"
                               disabled={isConnected === false}
                             >
                               {msg.poll?.optionA}
                             </Button>
                             <span className="text-xs font-bold text-primary whitespace-nowrap min-w-[50px] text-right">
                               {msg.poll ? ((msg.poll.votesA / (msg.poll.votesA + msg.poll.votesB)) * 100 || 0).toFixed(1) : '0'}%
                             </span>
                           </div>
                           <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden">
                             <div 
                               className="bg-primary h-full transition-all duration-300"
                               style={{ width: msg.poll ? `${(msg.poll.votesA / (msg.poll.votesA + msg.poll.votesB)) * 100 || 0}%` : '0%' }}
                             />
                           </div>
                           <p className="text-[10px] text-muted-foreground">{msg.poll?.votesA} votes</p>
                         </div>

                         {/* Option B */}
                         <div className="space-y-1">
                           <div className="flex items-center justify-between gap-2 mb-1">
                             <Button
                               size="sm"
                               variant={userVotes[msg.poll?.id!] === 'B' ? 'default' : 'outline'}
                               onClick={() => msg.poll && handleVote(msg.poll.id, 'B')}
                               className="flex-1 text-xs py-1.5"
                               disabled={isConnected === false}
                             >
                               {msg.poll?.optionB}
                             </Button>
                             <span className="text-xs font-bold text-primary whitespace-nowrap min-w-[50px] text-right">
                               {msg.poll ? ((msg.poll.votesB / (msg.poll.votesA + msg.poll.votesB)) * 100 || 0).toFixed(1) : '0'}%
                             </span>
                           </div>
                           <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden">
                             <div 
                               className="bg-primary h-full transition-all duration-300"
                               style={{ width: msg.poll ? `${(msg.poll.votesB / (msg.poll.votesA + msg.poll.votesB)) * 100 || 0}%` : '0%' }}
                             />
                           </div>
                           <p className="text-[10px] text-muted-foreground">{msg.poll?.votesB} votes</p>
                         </div>
                       </div>

                       <div className="mt-2 pt-2 border-t border-primary/20">
                         <p className="text-[10px] text-muted-foreground">Total votes: {msg.poll ? msg.poll.votesA + msg.poll.votesB : 0}</p>
                       </div>
                     </div>
                   ) : (
                     <div className={`flex gap-3 ${msg.isCreator ? 'bg-primary/10 border border-primary/20' : ''} p-3 rounded-lg max-w-3xl backdrop-blur-sm`}>
                       <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 
                         ${msg.isCreator ? 'bg-primary text-black shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'bg-secondary text-muted-foreground'}`}>
                         {msg.isCreator ? 'C' : msg.user.substring(0, 1)}
                       </div>
                       <div>
                         <div className="flex items-center gap-2">
                           <span className={`text-sm font-mono font-bold ${msg.isCreator ? 'text-primary' : 'text-foreground'}`}>
                             {msg.user}
                             {msg.isCreator && <Badge variant="outline" className="ml-2 text-[10px] border-primary/30 text-primary h-4 px-1 bg-primary/5">Creator</Badge>}
                           </span>
                           <span className="text-[10px] text-muted-foreground">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                         </div>
                         <p className="text-sm text-gray-300 mt-0.5">{msg.text}</p>
                       </div>
                     </div>
                   )}
                 </div>
               ))}
             </div>
             <div className="p-4 border-t border-white/10 bg-black/60 backdrop-blur-md space-y-3">
               <form onSubmit={handleSendMessage} className="flex gap-2">
                 <Input 
                   value={chatMessage}
                   onChange={(e) => setChatMessage(e.target.value)}
                   placeholder={isConnected ? "Type a message..." : "Connect wallet to chat"}
                   className="bg-black/40 border-white/10 focus-visible:ring-primary/50 text-white placeholder:text-white/30"
                   disabled={!isConnected}
                 />
                 <Button type="submit" disabled={!isConnected} className="shadow-none bg-primary text-black hover:bg-primary/80">
                   <Send className="w-4 h-4" />
                 </Button>
               </form>
               
               {/* Poll Dialog */}
               <Dialog open={showPollDialog} onOpenChange={setShowPollDialog}>
                 <DialogTrigger asChild>
                   <Button 
                     variant="outline" 
                     className="w-full gap-2 border-primary/30 hover:bg-primary/10 text-primary disabled:opacity-50"
                     disabled={!isConnected}
                   >
                     <BarChart3 className="w-4 h-4" />
                     Create Poll
                   </Button>
                 </DialogTrigger>
                 <DialogContent className="bg-black border border-primary/20">
                   <DialogHeader>
                     <DialogTitle className="text-primary">Create a Poll</DialogTitle>
                   </DialogHeader>
                   <div className="space-y-4">
                     <div>
                       <label className="text-xs text-muted-foreground uppercase mb-1 block">Question</label>
                       <Input
                         value={pollQuestion}
                         onChange={(e) => setPollQuestion(e.target.value)}
                         placeholder="What's your question?"
                         className="bg-black/40 border-white/10 focus-visible:ring-primary/50"
                       />
                     </div>
                     <div>
                       <label className="text-xs text-muted-foreground uppercase mb-1 block">Option A</label>
                       <Input
                         value={pollOptionA}
                         onChange={(e) => setPollOptionA(e.target.value)}
                         placeholder="First option"
                         className="bg-black/40 border-white/10 focus-visible:ring-primary/50"
                       />
                     </div>
                     <div>
                       <label className="text-xs text-muted-foreground uppercase mb-1 block">Option B</label>
                       <Input
                         value={pollOptionB}
                         onChange={(e) => setPollOptionB(e.target.value)}
                         placeholder="Second option"
                         className="bg-black/40 border-white/10 focus-visible:ring-primary/50"
                       />
                     </div>
                     <Button 
                       onClick={handleCreatePoll} 
                       className="w-full bg-primary text-black hover:bg-primary/80"
                     >
                       Create Poll
                     </Button>
                   </div>
                 </DialogContent>
               </Dialog>
             </div>
          </div>
        </div>
      </div>
      
      {/* Activity Stats Section (New) */}
      <div className="glass-panel rounded-xl p-6 border border-primary/20 shadow-[0_0_20px_rgba(0,255,0,0.05)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-display font-bold text-primary flex items-center gap-2">
            <TrendingUp className="w-5 h-5" /> Pool Activity
          </h3>
          <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5">Live V3 Stats</Badge>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-black/40 p-4 rounded-lg border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground uppercase">My Deposits</span>
              <ArrowUpRight className="w-4 h-4 text-green-500" />
            </div>
            <div className="font-mono text-2xl font-bold text-white">
              {isConnected ? "$1,240.50" : "$0.00"}
            </div>
            <div className="text-xs text-green-500 mt-1">+2.4% this week</div>
          </div>
          
          <div className="bg-black/40 p-4 rounded-lg border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground uppercase">My Withdrawals</span>
              <ArrowDownLeft className="w-4 h-4 text-red-500" />
            </div>
            <div className="font-mono text-2xl font-bold text-white">
              {isConnected ? "$450.00" : "$0.00"}
            </div>
            <div className="text-xs text-muted-foreground mt-1">Last: 2 days ago</div>
          </div>
          
          <div className="bg-black/40 p-4 rounded-lg border border-white/5 relative overflow-hidden">
             <div className="absolute inset-0 bg-primary/5 z-0" />
            <div className="flex items-center justify-between mb-2 relative z-10">
              <span className="text-xs text-muted-foreground uppercase">Total V3 Deposits</span>
              <Users className="w-4 h-4 text-primary" />
            </div>
            <div className="font-mono text-2xl font-bold text-primary relative z-10">
              $65,921,402
            </div>
            <div className="text-xs text-primary/70 mt-1 relative z-10">Global Liquidity</div>
          </div>
        </div>
      </div>

      {/* Smart Contract Information Card */}
      <Card className="glass-panel border-primary/30 bg-gradient-to-br from-primary/5 to-background shadow-[0_0_20px_rgba(0,255,0,0.05)]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-primary" />
              <CardTitle>Smart Contract Integration</CardTitle>
            </div>
            <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5">Live On Chain</Badge>
          </div>
          <CardDescription>View commission system architecture and contract details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-black/40 rounded-lg border border-primary/20">
              <p className="text-xs text-muted-foreground uppercase mb-2">Deposit Commission</p>
              <p className="text-2xl font-bold text-primary">1%</p>
              <p className="text-xs text-muted-foreground mt-1">Automatic routing</p>
            </div>
            <div className="p-4 bg-black/40 rounded-lg border border-primary/20">
              <p className="text-xs text-muted-foreground uppercase mb-2">Reward Commission</p>
              <p className="text-2xl font-bold text-primary">2%</p>
              <p className="text-xs text-muted-foreground mt-1">Fee claims</p>
            </div>
            <div className="p-4 bg-black/40 rounded-lg border border-primary/20">
              <p className="text-xs text-muted-foreground uppercase mb-2">Swap Commission</p>
              <p className="text-2xl font-bold text-primary">1%</p>
              <p className="text-xs text-muted-foreground mt-1">Token swaps</p>
            </div>
          </div>
          
          <div className="p-4 bg-primary/5 rounded-lg border border-primary/30">
            <p className="text-sm text-muted-foreground mb-2">
              <strong>Smart Contract System:</strong> UUPS upgradeable proxy with automatic commission routing, emergency pause controls, and comprehensive pool validation. All operations are tracked on-chain with complete audit trail.
            </p>
          </div>

          <Link href="/contracts" asChild>
            <Button className="w-full gap-2 bg-primary text-black hover:bg-primary/90 shadow-[0_0_15px_rgba(34,197,94,0.2)]">
              <Code2 className="w-4 h-4" />
              View Full Contract Details
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Commission Fee Tracker */}
      <div className="glass-panel rounded-xl p-6 border border-primary/20 shadow-[0_0_20px_rgba(0,255,0,0.05)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-display font-bold text-primary flex items-center gap-2">
            <Percent className="w-5 h-5" /> Commission Tracker
          </h3>
          <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5">Fee Structure</Badge>
        </div>
        
        <p className="text-sm text-muted-foreground mb-4">
          Platform fees: 1% deposits · 2% rewards · 1% swaps
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-black/40 p-4 rounded-lg border border-white/5 hover:border-primary/30 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground uppercase">Deposit Fees</span>
              <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 border-blue-500/30 text-[10px]">1%</Badge>
            </div>
            <div className="font-mono text-xl font-bold text-white">
              {commissionSummary.deposits}
            </div>
            <div className="text-xs text-muted-foreground mt-1">Total collected</div>
          </div>
          
          <div className="bg-black/40 p-4 rounded-lg border border-white/5 hover:border-primary/30 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground uppercase">Reward Fees</span>
              <Badge variant="secondary" className="bg-purple-500/10 text-purple-400 border-purple-500/30 text-[10px]">2%</Badge>
            </div>
            <div className="font-mono text-xl font-bold text-white">
              {commissionSummary.rewards}
            </div>
            <div className="text-xs text-muted-foreground mt-1">Total collected</div>
          </div>
          
          <div className="bg-black/40 p-4 rounded-lg border border-white/5 hover:border-primary/30 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground uppercase">Swap Fees</span>
              <Badge variant="secondary" className="bg-orange-500/10 text-orange-400 border-orange-500/30 text-[10px]">1%</Badge>
            </div>
            <div className="font-mono text-xl font-bold text-white">
              {commissionSummary.swaps}
            </div>
            <div className="text-xs text-muted-foreground mt-1">Total collected</div>
          </div>
        </div>

        {isConnected && commissions.length > 0 && (
          <div className="border-t border-white/10 pt-4">
            <p className="text-xs text-muted-foreground uppercase mb-3">Recent Commissions</p>
            <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-primary/20">
              {commissions.slice(0, 5).map((c) => (
                <div key={c.id} className="p-2 bg-black/40 rounded border border-white/5 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="capitalize text-primary font-mono">{c.commissionType}</span>
                      <span className="text-muted-foreground ml-2">{c.commissionPercentage}% of {c.originalAmount}</span>
                    </div>
                    <span className="font-mono text-foreground">{c.commissionAmount}</span>
                  </div>
                  <div className="text-muted-foreground mt-1">{c.tokenSymbol}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Wallet Connection Card */}
        <Card className="h-full glass-panel border-none shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-primary">Wallet Status</CardTitle>
              <Wallet className="w-5 h-5 text-primary" />
            </div>
            <CardDescription>Connect your World App wallet</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!isConnected ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 bg-black/50 rounded-full flex items-center justify-center mx-auto border border-primary/30 shadow-[0_0_20px_rgba(34,197,94,0.2)]">
                  <Wallet className="w-8 h-8 text-primary" />
                </div>
                <p className="text-muted-foreground">No wallet connected</p>
                <Button 
                   onClick={handleConnect} 
                   className="w-full md:w-auto bg-white text-black hover:bg-gray-200 font-bold shadow-[0_0_15px_rgba(255,255,255,0.3)]" 
                   size="lg"
                   disabled={isConnecting}
                >
                  {isConnecting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {isConnecting ? "Connecting..." : "Connect World App"}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-black/40 rounded-lg border border-primary/20 shadow-inner">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary text-black rounded-full flex items-center justify-center font-bold shadow-lg shadow-primary/20">
                      W
                    </div>
                    <div>
                      <p className="font-mono font-medium text-white">0x3f...9a21</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        World Chain <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block ml-1 shadow-[0_0_5px_#22c55e]" />
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="hover:bg-white/5">
                    <Copy className="w-4 h-4 text-white" />
                  </Button>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm font-medium text-primary">Assets</p>
                  <div className="flex justify-between items-center p-3 hover:bg-white/5 rounded-md transition-colors border border-transparent hover:border-primary/10">
                    <span className="flex items-center gap-2"><span className="text-lg">⚫</span> WLD</span>
                    <span className="font-mono text-white">245.50</span>
                  </div>
                  <div className="flex justify-between items-center p-3 hover:bg-white/5 rounded-md transition-colors border border-transparent hover:border-primary/10">
                    <span className="flex items-center gap-2"><span className="text-lg">Ξ</span> ETH</span>
                    <span className="font-mono text-white">1.42</span>
                  </div>
                  <div className="flex justify-between items-center p-3 hover:bg-white/5 rounded-md transition-colors border border-transparent hover:border-primary/10">
                    <span className="flex items-center gap-2"><span className="text-lg">💲</span> USDC</span>
                    <span className="font-mono text-white">1,240.00</span>
                  </div>
                </div>
                
                <Button variant="destructive" size="sm" onClick={handleDisconnect} className="w-full mt-4 bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500/20">
                  <LogOut className="w-4 h-4 mr-2" /> Disconnect Wallet
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* World ID Verification Card */}
        <Card className="h-full glass-panel border-none overflow-hidden relative shadow-lg">
           {isVerified && (
             <div className="absolute top-0 right-0 p-4 z-20">
               <div className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 uppercase tracking-wider border border-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.3)] backdrop-blur-md">
                 Verified <CheckCircle2 className="w-3 h-3" />
               </div>
             </div>
           )}
          <CardHeader>
             <div className="flex items-center justify-between">
              <CardTitle className="text-primary">Human Verification</CardTitle>
              <ShieldCheck className="w-5 h-5 text-primary" />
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
                  <div className="w-20 h-20 bg-primary text-black rounded-full flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(34,197,94,0.5)] animate-pulse">
                    <ShieldCheck className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-primary">Verified Human</h3>
                  <p className="text-muted-foreground text-sm mt-1">Orb Verification Complete</p>
                </div>
                
                <div className="space-y-3">
                  <div className="p-3 bg-black/30 rounded-lg border border-primary/20 flex items-center gap-3">
                     <CheckCircle2 className="w-5 h-5 text-primary" />
                     <div className="text-sm">
                       <p className="font-medium text-white">Gas-free transactions</p>
                       <p className="text-muted-foreground text-xs">Up to 5 per month</p>
                     </div>
                  </div>
                  <div className="p-3 bg-black/30 rounded-lg border border-primary/20 flex items-center gap-3">
                     <CheckCircle2 className="w-5 h-5 text-primary" />
                     <div className="text-sm">
                       <p className="font-medium text-white">Priority Support</p>
                     </div>
                  </div>
                </div>
              </div>
            ) : (
               <div className="text-center py-8 space-y-4">
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  Verify that you are a unique human to access gas-free transactions and exclusive pools.
                </p>
                <Button 
                  onClick={handleVerify} 
                  className="w-full md:w-auto bg-primary text-black hover:bg-primary/80 shadow-[0_0_15px_rgba(34,197,94,0.3)] hover:shadow-[0_0_25px_rgba(34,197,94,0.5)] font-bold" 
                  size="lg"
                  disabled={isVerifying}
                >
                  {isVerifying ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {isVerifying ? "Verifying..." : "Verify with World ID"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
