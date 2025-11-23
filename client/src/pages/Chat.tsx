import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThumbsUp, ThumbsDown, MessageCircle } from "lucide-react";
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Chat Comunitario</h1>
        <p className="text-muted-foreground">Conversación en tiempo real con otros usuarios</p>
      </div>

      <div className="flex gap-2">
        <Badge variant="default" className="bg-green-600" data-testid="badge-online">
          <MessageCircle className="w-3 h-3 mr-1" />
          {onlineCount} en línea
        </Badge>
      </div>

      <Card className="h-96 flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Mensajes</CardTitle>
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
