import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThumbsUp, ThumbsDown, MessageCircle, ChevronLeft } from "lucide-react";
import { toast } from "sonner";

export default function Chat() {
  const [userWallet, setUserWallet] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [onlineCount, setOnlineCount] = useState(0);
  const [messages, setMessages] = useState<any[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const wallet = localStorage.getItem("userWallet") || "anon_" + Math.random().toString(36).slice(2, 9);
    const user = localStorage.getItem("username") || wallet.slice(0, 6);
    setUserWallet(wallet);
    setUsername(user);
    localStorage.setItem("userWallet", wallet);
    localStorage.setItem("username", user);

    // Connect to WebSocket
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    wsRef.current = new WebSocket(wsUrl);
    
    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === "online_count") {
        setOnlineCount(data.count);
      } else if (data.type === "chat") {
        setMessages((prev) => [...prev, data]);
      }
    };

    wsRef.current.onclose = () => {
      // Attempt reconnect
      setTimeout(() => {
        window.location.reload();
      }, 3000);
    };

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const { data: chatMessages } = useQuery({
    queryKey: ["chat"],
    queryFn: async () => {
      const res = await fetch("/api/chat/messages");
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json();
    },
    initialData: [],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async () => {
      if (!message.trim()) return;
      
      const msgData = {
        type: "chat",
        wallet_address: userWallet,
        username,
        message,
        timestamp: new Date().toISOString(),
      };

      // Save to database
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(msgData),
      });

      if (!res.ok) throw new Error("Failed to send message");

      // Broadcast via WebSocket
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(msgData));
      }

      return res.json();
    },
    onSuccess: () => {
      setMessage("");
      queryClient.invalidateQueries({ queryKey: ["chat"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Error sending message");
    },
  });

  const allMessages = [...(chatMessages || []), ...messages].slice(-50); // Show last 50

  const [, navigate] = useLocation();

  return (
    <div className="space-y-8">
      <div className="flex items-start gap-4">
        <button
          onClick={() => navigate("/")}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-muted/40 hover:bg-muted/60 transition-colors mt-1"
          data-testid="button-chat-back"
          title="Atrás"
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="space-y-2 flex-1">
          <h1 className="text-4xl font-bold tracking-tight">Chat Comunitario</h1>
          <p className="text-muted-foreground text-lg">Conecta con otros liquidadores en tiempo real</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant="default" className="bg-gradient-to-r from-emerald-500 to-teal-500 border-0 px-3 py-2 text-sm font-semibold" data-testid="badge-online">
          <div className="w-2 h-2 rounded-full bg-white mr-2 animate-pulse" />
          {onlineCount} usuarios en línea
        </Badge>
      </div>

      <Card className="h-96 flex flex-col border-border/30 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur">
        <CardHeader className="pb-3 border-b border-border/20">
          <CardTitle className="text-xl font-bold">Conversación</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto space-y-3 pb-4">
          {allMessages.length > 0 ? (
            allMessages.map((msg: any, idx: number) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-muted/50"
                data-testid={`message-${idx}`}
              >
                <div className="flex justify-between items-start">
                  <p className="font-medium text-sm">{msg.username}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </div>
                <p className="text-sm mt-1">{msg.message}</p>
              </div>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-12">No hay mensajes aún</p>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <Input
          placeholder="Escribe un mensaje..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessageMutation.mutate();
            }
          }}
          data-testid="input-message"
        />
        <Button
          onClick={() => sendMessageMutation.mutate()}
          disabled={sendMessageMutation.isPending || !message.trim()}
          className="w-full"
          data-testid="button-send-message"
        >
          {sendMessageMutation.isPending ? "Enviando..." : "Enviar Mensaje"}
        </Button>
      </div>
    </div>
  );
}
