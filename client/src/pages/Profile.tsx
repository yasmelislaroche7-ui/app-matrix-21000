import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CheckCircle2, ShieldCheck, Wallet, ExternalLink, Copy, Users, ThumbsUp, ThumbsDown, MessageSquare, Send } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import orbTexture from "@assets/generated_images/abstract_digital_iris_orb_texture.png";

export default function Profile() {
  const [isConnected, setIsConnected] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  
  // Social Features State
  const [onlineUsers, setOnlineUsers] = useState(1243);
  const [likes, setLikes] = useState(892);
  const [dislikes, setDislikes] = useState(14);
  const [hasReacted, setHasReacted] = useState<'like' | 'dislike' | null>(null);
  const [chatMessage, setChatMessage] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, user: "Creator", text: "Welcome to WorldSwap V3! Let me know if you have any feedback.", isCreator: true },
    { id: 2, user: "0x7a...2b91", text: "Love the new matrix theme!", isCreator: false },
    { id: 3, user: "0x3c...8f12", text: "How do I verify my World ID?", isCreator: false },
  ]);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Simulate fluctuating online users
    const interval = setInterval(() => {
      setOnlineUsers(prev => prev + Math.floor(Math.random() * 5) - 2);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleConnect = () => {
    setIsConnected(true);
  };

  const handleVerify = () => {
    setTimeout(() => setIsVerified(true), 1500);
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
    
    const newMessage = {
      id: messages.length + 1,
      user: isConnected ? "0x3f...9a21" : "Guest",
      text: chatMessage,
      isCreator: false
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

  return (
    <div className="space-y-8 pb-12">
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

      {/* Community & Social Section - Moved Up */}
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="p-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
           <div>
             <h2 className="text-2xl font-display font-bold flex items-center gap-2">
               Community Hub <Users className="w-6 h-6 text-primary" />
             </h2>
             <p className="text-muted-foreground text-sm">Connect with other WorldSwap users</p>
           </div>
           <div className="flex items-center gap-6">
             <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-primary/20">
               <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]" />
               <span className="font-mono font-bold text-primary">{onlineUsers.toLocaleString()}</span>
               <span className="text-xs text-muted-foreground">Online</span>
             </div>
             <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`gap-2 hover:text-green-400 ${hasReacted === 'like' ? 'text-green-400 bg-green-400/10' : ''}`}
                  onClick={handleLike}
                >
                  <ThumbsUp className="w-4 h-4" /> {likes}
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`gap-2 hover:text-red-400 ${hasReacted === 'dislike' ? 'text-red-400 bg-red-400/10' : ''}`}
                  onClick={handleDislike}
                >
                  <ThumbsDown className="w-4 h-4" /> {dislikes}
                </Button>
             </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 h-[400px]">
          {/* Chat Area */}
          <div className="lg:col-span-3 flex flex-col h-full bg-black/20">
             <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={chatContainerRef}>
               {messages.map((msg) => (
                 <div key={msg.id} className={`flex gap-3 ${msg.isCreator ? 'bg-primary/5 border-primary/10' : ''} p-2 rounded-lg max-w-3xl`}>
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 
                     ${msg.isCreator ? 'bg-primary text-black shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'bg-secondary text-muted-foreground'}`}>
                     {msg.isCreator ? 'C' : msg.user.substring(0, 1)}
                   </div>
                   <div>
                     <div className="flex items-center gap-2">
                       <span className={`text-sm font-mono font-bold ${msg.isCreator ? 'text-primary' : 'text-foreground'}`}>
                         {msg.user}
                         {msg.isCreator && <Badge variant="outline" className="ml-2 text-[10px] border-primary/30 text-primary h-4 px-1">Creator</Badge>}
                       </span>
                       <span className="text-[10px] text-muted-foreground">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                     </div>
                     <p className="text-sm text-gray-300 mt-0.5">{msg.text}</p>
                   </div>
                 </div>
               ))}
             </div>
             <div className="p-4 border-t border-white/10 bg-black/40">
               <form onSubmit={handleSendMessage} className="flex gap-2">
                 <Input 
                   value={chatMessage}
                   onChange={(e) => setChatMessage(e.target.value)}
                   placeholder={isConnected ? "Type a message..." : "Connect wallet to chat"}
                   className="bg-secondary/20 border-white/10 focus-visible:ring-primary/50"
                   disabled={!isConnected}
                 />
                 <Button type="submit" disabled={!isConnected} className="shadow-none">
                   <Send className="w-4 h-4" />
                 </Button>
               </form>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Wallet Connection Card */}
        <Card className="h-full glass-panel border-none">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Wallet Status</CardTitle>
              <Wallet className="w-5 h-5 text-primary" />
            </div>
            <CardDescription>Connect your World App wallet</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!isConnected ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mx-auto border border-primary/20">
                  <Wallet className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">No wallet connected</p>
                <Button onClick={handleConnect} className="w-full md:w-auto" size="lg">
                  Connect World App
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg border border-primary/20">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary text-black rounded-full flex items-center justify-center font-bold shadow-lg shadow-primary/20">
                      W
                    </div>
                    <div>
                      <p className="font-mono font-medium">0x3f...9a21</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        World Chain <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block ml-1 shadow-[0_0_5px_#22c55e]" />
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon">
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm font-medium">Assets</p>
                  <div className="flex justify-between items-center p-3 hover:bg-secondary/30 rounded-md transition-colors border border-transparent hover:border-primary/10">
                    <span className="flex items-center gap-2"><span className="text-lg">⚫</span> WLD</span>
                    <span className="font-mono">245.50</span>
                  </div>
                  <div className="flex justify-between items-center p-3 hover:bg-secondary/30 rounded-md transition-colors border border-transparent hover:border-primary/10">
                    <span className="flex items-center gap-2"><span className="text-lg">Ξ</span> ETH</span>
                    <span className="font-mono">1.42</span>
                  </div>
                  <div className="flex justify-between items-center p-3 hover:bg-secondary/30 rounded-md transition-colors border border-transparent hover:border-primary/10">
                    <span className="flex items-center gap-2"><span className="text-lg">💲</span> USDC</span>
                    <span className="font-mono">1,240.00</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* World ID Verification Card */}
        <Card className="h-full glass-panel border-none overflow-hidden relative">
           {isVerified && (
             <div className="absolute top-0 right-0 p-4">
               <div className="bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 uppercase tracking-wider border border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.2)]">
                 Verified <CheckCircle2 className="w-3 h-3" />
               </div>
             </div>
           )}
          <CardHeader>
             <div className="flex items-center justify-between">
              <CardTitle>Human Verification</CardTitle>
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
                  <div className="w-20 h-20 bg-primary text-black rounded-full flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                    <ShieldCheck className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-primary">Verified Human</h3>
                  <p className="text-muted-foreground text-sm mt-1">Orb Verification Complete</p>
                </div>
                
                <div className="space-y-3">
                  <div className="p-3 bg-secondary/30 rounded-lg border border-primary/20 flex items-center gap-3">
                     <CheckCircle2 className="w-5 h-5 text-primary" />
                     <div className="text-sm">
                       <p className="font-medium">Gas-free transactions</p>
                       <p className="text-muted-foreground text-xs">Up to 5 per month</p>
                     </div>
                  </div>
                  <div className="p-3 bg-secondary/30 rounded-lg border border-primary/20 flex items-center gap-3">
                     <CheckCircle2 className="w-5 h-5 text-primary" />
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
                <Button onClick={handleVerify} className="w-full md:w-auto shadow-[0_0_15px_rgba(34,197,94,0.3)] hover:shadow-[0_0_25px_rgba(34,197,94,0.5)]" size="lg">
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
