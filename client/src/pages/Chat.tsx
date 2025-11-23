import { useState, useEffect, useRef } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Heart, ThumbsDown, Send, AlertCircle } from "lucide-react";

interface ChatMessage {
  id?: string;
  username: string;
  message: string;
  timestamp: string;
  walletAddress?: string;
}

interface OnlineUser {
  timestamp: string;
  count: number;
}

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [onlineCount, setOnlineCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState("Anonymous");
  const [usernameSet, setUsernameSet] = useState(false);
  const [tempUsername, setTempUsername] = useState("");
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load initial messages
  useEffect(() => {
    const loadMessages = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/chat/messages?limit=50");
        if (!response.ok) throw new Error("Failed to load messages");
        const data = await response.json();
        setMessages(data);
        setLoading(false);
      } catch (err) {
        setError((err as Error).message);
        setLoading(false);
      }
    };

    loadMessages();
  }, []);

  // Connect to WebSocket
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log("✅ Connected to chat");
        setError(null);
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === "chat") {
            // Add new message
            const newMsg: ChatMessage = {
              id: data.data.id,
              username: data.data.username || "Anonymous",
              message: data.data.message,
              timestamp: data.data.timestamp || new Date().toISOString(),
              walletAddress: data.data.walletAddress
            };
            setMessages((prev) => [...prev, newMsg]);
          } else if (data.type === "online_count") {
            // Update online count
            setOnlineCount(data.count);
          }
        } catch (err) {
          console.error("Error parsing WebSocket message:", err);
        }
      };

      wsRef.current.onerror = (err) => {
        console.error("WebSocket error:", err);
        setError("Connection error. Attempting to reconnect...");
      };

      wsRef.current.onclose = () => {
        console.log("Chat disconnected");
        // Reconnect after 3 seconds
        setTimeout(() => {
          console.log("Reconnecting...");
        }, 3000);
      };
    } catch (err) {
      setError(`Failed to connect: ${(err as Error).message}`);
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || !usernameSet) {
      setError("Please set a username first");
      return;
    }

    const newMessage: ChatMessage = {
      username,
      message: input,
      timestamp: new Date().toISOString()
    };

    try {
      // Send via REST API (will be broadcast via WebSocket)
      const response = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMessage)
      });

      if (!response.ok) throw new Error("Failed to send message");

      setInput("");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const setUsernameHandler = () => {
    if (tempUsername.trim()) {
      setUsername(tempUsername);
      setUsernameSet(true);
      setTempUsername("");
    }
  };

  if (!usernameSet) {
    return (
      <div className="min-h-screen bg-black text-white p-6 flex items-center justify-center">
        <div className="w-full max-w-md bg-gray-900 border border-green-500 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-6">
            <MessageCircle className="w-6 h-6 text-green-500" />
            <h1 className="text-2xl font-bold text-green-500">WorldSwap Chat</h1>
          </div>
          <p className="text-gray-400 mb-4">Set your username to start chatting</p>
          <div className="space-y-3">
            <Input
              placeholder="Enter username"
              value={tempUsername}
              onChange={(e) => setTempUsername(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && setUsernameHandler()}
              className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
              data-testid="input-username"
            />
            <Button
              onClick={setUsernameHandler}
              className="w-full bg-green-600 hover:bg-green-700 text-black font-bold"
              data-testid="button-set-username"
            >
              Join Chat
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <div className="border-b border-green-500 bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-6 h-6 text-green-500" />
            <div>
              <h1 className="text-2xl font-bold text-green-500">
                WorldSwap Community Chat
              </h1>
              <p className="text-sm text-gray-400">
                Connected as: <span className="text-green-400">{username}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-gray-800 px-3 py-2 rounded">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-green-400 font-semibold" data-testid="text-online-count">
                {onlineCount} Online
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-900 border-b border-red-500 px-4 py-2 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <span className="text-red-200 text-sm">{error}</span>
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 max-w-4xl mx-auto w-full">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">Loading messages...</div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No messages yet. Start the conversation!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className="bg-gray-900 border border-gray-800 hover:border-green-500/30 rounded-lg p-4 transition-colors"
                data-testid={`message-${idx}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-900 text-green-400 border-green-500">
                      {msg.username}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {format(new Date(msg.timestamp), "HH:mm:ss")}
                    </span>
                  </div>
                </div>
                <p className="text-gray-200 break-words">{msg.message}</p>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="border-t border-green-500 bg-gray-900 p-4">
        <form onSubmit={sendMessage} className="max-w-4xl mx-auto flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message... (press Enter to send)"
            className="flex-1 bg-gray-800 border-green-500/30 focus:border-green-500 text-white placeholder-gray-500"
            data-testid="input-message"
          />
          <Button
            type="submit"
            disabled={!input.trim()}
            className="bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold px-6"
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
