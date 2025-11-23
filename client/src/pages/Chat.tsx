import { useState, useEffect, useRef } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Heart, ThumbsDown, Send, AlertCircle, BarChart3 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface ChatMessage {
  id?: string;
  username: string;
  message: string;
  timestamp: string;
  walletAddress?: string;
  likes?: number;
  dislikes?: number;
}

interface Poll {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  votesA: number;
  votesB: number;
}

interface PollMessage extends ChatMessage {
  isPoll: true;
  poll: Poll;
}

interface TextMessage extends ChatMessage {
  isPoll?: false;
}

type Message = TextMessage | PollMessage;

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [onlineCount, setOnlineCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState("Anonymous");
  const [usernameSet, setUsernameSet] = useState(false);
  const [tempUsername, setTempUsername] = useState("");
  const [userReactions, setUserReactions] = useState<Record<string, 'like' | 'dislike'>>({});
  const [userVotes, setUserVotes] = useState<Record<string, 'A' | 'B'>>({});
  const [showPollDialog, setShowPollDialog] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptionA, setPollOptionA] = useState("");
  const [pollOptionB, setPollOptionB] = useState("");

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
            const newMsg = data.data;
            setMessages((prev) => [...prev, newMsg]);
          } else if (data.type === "online_count") {
            setOnlineCount(data.count);
          } else if (data.type === "reaction_update") {
            // Handle reaction updates
            console.log("Reaction update:", data.data);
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

    const newMessage = {
      username,
      message: input,
      timestamp: new Date().toISOString()
    };

    try {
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

  const handleCreatePoll = async () => {
    if (!pollQuestion.trim() || !pollOptionA.trim() || !pollOptionB.trim()) {
      setError("Please fill in all poll fields");
      return;
    }

    const pollMsg = {
      username,
      message: `POLL: ${pollQuestion}`,
      timestamp: new Date().toISOString(),
      isPoll: true,
      poll: {
        id: `poll-${Date.now()}`,
        question: pollQuestion,
        optionA: pollOptionA,
        optionB: pollOptionB,
        votesA: 0,
        votesB: 0
      }
    };

    try {
      const response = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pollMsg)
      });

      if (!response.ok) throw new Error("Failed to create poll");

      setPollQuestion("");
      setPollOptionA("");
      setPollOptionB("");
      setShowPollDialog(false);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleReaction = async (messageId: string | undefined, reaction: 'like' | 'dislike') => {
    if (!messageId || !usernameSet) return;

    const currentReaction = userReactions[messageId];
    if (currentReaction === reaction) return; // Toggle off

    setUserReactions((prev) => ({
      ...prev,
      [messageId]: reaction
    }));

    // Update message reactions locally
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id === messageId) {
          const newMsg = { ...msg };
          if (reaction === 'like') {
            newMsg.likes = (msg.likes || 0) + 1;
            if (currentReaction === 'dislike') {
              newMsg.dislikes = (msg.dislikes || 0) - 1;
            }
          } else {
            newMsg.dislikes = (msg.dislikes || 0) + 1;
            if (currentReaction === 'like') {
              newMsg.likes = (msg.likes || 0) - 1;
            }
          }
          return newMsg;
        }
        return msg;
      })
    );
  };

  const handleVote = (pollId: string, option: 'A' | 'B') => {
    if (!usernameSet) return;

    const currentVote = userVotes[pollId];
    if (currentVote === option) return;

    setUserVotes((prev) => ({
      ...prev,
      [pollId]: option
    }));

    setMessages((prev) =>
      prev.map((msg) => {
        if ((msg as any).poll?.id === pollId) {
          const pollMsg = msg as PollMessage;
          const newMsg = { ...pollMsg };
          newMsg.poll = { ...pollMsg.poll };

          if (currentVote === 'A') newMsg.poll.votesA -= 1;
          if (currentVote === 'B') newMsg.poll.votesB -= 1;

          if (option === 'A') newMsg.poll.votesA += 1;
          if (option === 'B') newMsg.poll.votesB += 1;

          return newMsg;
        }
        return msg;
      })
    );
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
          <div className="flex items-center gap-2 bg-gray-800 px-3 py-2 rounded">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-400 font-semibold" data-testid="text-online-count">
              {onlineCount} Online
            </span>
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
            {messages.map((msg, idx) => {
              const isPoll = (msg as any).isPoll && (msg as any).poll;
              return (
                <div
                  key={idx}
                  className={`rounded-lg p-4 transition-colors ${
                    isPoll
                      ? 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-500/30'
                      : 'bg-gray-900 border border-gray-800 hover:border-green-500/30'
                  }`}
                  data-testid={`message-${idx}`}
                >
                  {isPoll ? (
                    <>
                      <div className="flex items-center gap-2 mb-3">
                        <BarChart3 className="w-4 h-4 text-blue-400" />
                        <Badge className="bg-blue-900 text-blue-200 border-blue-500">
                          {msg.username}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {format(new Date((msg as any).poll.timestamp || msg.timestamp), "HH:mm:ss")}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-white mb-4">
                        {(msg as any).poll.question}
                      </h4>

                      <div className="space-y-3">
                        {/* Option A */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <Button
                              size="sm"
                              variant={userVotes[(msg as any).poll.id] === 'A' ? 'default' : 'outline'}
                              onClick={() => handleVote((msg as any).poll.id, 'A')}
                              className="flex-1 text-xs"
                            >
                              {(msg as any).poll.optionA}
                            </Button>
                            <span className="text-xs font-bold text-blue-400 ml-2">
                              {(((msg as any).poll.votesA / ((msg as any).poll.votesA + (msg as any).poll.votesB)) * 100 || 0).toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-blue-500 h-full transition-all duration-300"
                              style={{
                                width: `${(((msg as any).poll.votesA / ((msg as any).poll.votesA + (msg as any).poll.votesB)) * 100 || 0)}%`
                              }}
                            />
                          </div>
                          <p className="text-[10px] text-gray-500 mt-1">
                            {(msg as any).poll.votesA} votes
                          </p>
                        </div>

                        {/* Option B */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <Button
                              size="sm"
                              variant={userVotes[(msg as any).poll.id] === 'B' ? 'default' : 'outline'}
                              onClick={() => handleVote((msg as any).poll.id, 'B')}
                              className="flex-1 text-xs"
                            >
                              {(msg as any).poll.optionB}
                            </Button>
                            <span className="text-xs font-bold text-purple-400 ml-2">
                              {(((msg as any).poll.votesB / ((msg as any).poll.votesA + (msg as any).poll.votesB)) * 100 || 0).toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-purple-500 h-full transition-all duration-300"
                              style={{
                                width: `${(((msg as any).poll.votesB / ((msg as any).poll.votesA + (msg as any).poll.votesB)) * 100 || 0)}%`
                              }}
                            />
                          </div>
                          <p className="text-[10px] text-gray-500 mt-1">
                            {(msg as any).poll.votesB} votes
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-gray-700">
                        <p className="text-[10px] text-gray-500">
                          Total votes: {(msg as any).poll.votesA + (msg as any).poll.votesB}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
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
                      <p className="text-gray-200 break-words mb-3">{msg.message}</p>

                      {/* Reactions */}
                      <div className="flex items-center gap-2 pt-2 border-t border-gray-700">
                        <Button
                          size="sm"
                          variant="ghost"
                          className={`gap-1 text-xs h-7 px-2 ${
                            userReactions[msg.id || ''] === 'like'
                              ? 'text-green-400 bg-green-400/10'
                              : 'text-gray-400 hover:text-green-400'
                          }`}
                          onClick={() => handleReaction(msg.id, 'like')}
                          data-testid={`button-like-${idx}`}
                        >
                          <Heart className="w-3 h-3 fill-current" />
                          {msg.likes || 0}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className={`gap-1 text-xs h-7 px-2 ${
                            userReactions[msg.id || ''] === 'dislike'
                              ? 'text-red-400 bg-red-400/10'
                              : 'text-gray-400 hover:text-red-400'
                          }`}
                          onClick={() => handleReaction(msg.id, 'dislike')}
                          data-testid={`button-dislike-${idx}`}
                        >
                          <ThumbsDown className="w-3 h-3" />
                          {msg.dislikes || 0}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="border-t border-green-500 bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto space-y-3">
          <form onSubmit={sendMessage} className="flex gap-3">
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

          {/* Create Poll Button */}
          <Dialog open={showPollDialog} onOpenChange={setShowPollDialog}>
            <DialogTrigger asChild>
              <Button className="w-full gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold">
                <BarChart3 className="w-4 h-4" />
                Create Poll (Option A & B)
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border border-blue-500">
              <DialogHeader>
                <DialogTitle className="text-blue-400">Create a Poll</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-400 uppercase mb-1 block">Question</label>
                  <Input
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    placeholder="What's your question?"
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase mb-1 block">Option A</label>
                  <Input
                    value={pollOptionA}
                    onChange={(e) => setPollOptionA(e.target.value)}
                    placeholder="First option"
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase mb-1 block">Option B</label>
                  <Input
                    value={pollOptionB}
                    onChange={(e) => setPollOptionB(e.target.value)}
                    placeholder="Second option"
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <Button
                  onClick={handleCreatePoll}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  data-testid="button-create-poll"
                >
                  Create Poll
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
