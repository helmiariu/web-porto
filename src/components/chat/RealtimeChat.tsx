import React, { useState, useEffect, useRef } from "react";
import { useRealtimeChat } from "@/hooks/useRealtimeChat";
import { signIn } from "auth-astro/client";
import { Input } from "@components/ui/input";
import { Button } from "@components/ui/button";
import { ScrollArea } from "@components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@components/ui/avatar";
import { Info, LogIn, CheckCircle2 } from "lucide-react";

interface RealtimeChatProps {
  isLoggedIn: boolean;
  currentUser: any;
}

export function RealtimeChat({ isLoggedIn, currentUser }: RealtimeChatProps) {
  const { messages, isConnected, sendMessage } = useRealtimeChat(isLoggedIn, currentUser);
  const [inputText, setInputText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll ke pesan terbaru saat ada chat baru masuk
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText("");
  };

  return (
    <div className="flex flex-col w-full h-[calc(100vh-160px)] max-w-4xl mx-auto bg-card border border-border/40 rounded-xl overflow-hidden shadow-2xl transition-all duration-300">
      {/* 1. Header & Pinned Message */}
      <div className="p-4 border-b border-border/40 bg-muted/20 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isLoggedIn && isConnected ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground"}`}></span>
            <h1 className="font-semibold text-lg tracking-tight">Global Lobby</h1>
          </div>
          {isLoggedIn && (
            <span className="text-xs text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">
              {isConnected ? "Connected" : "Reconnecting..."}
            </span>
          )}
        </div>
        <div className="flex items-start gap-2.5 bg-muted/40 border border-border/30 rounded-lg p-3 text-sm text-muted-foreground">
          <Info className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
          <p>Welcome to the lobby chat. Keep it clean and enjoy! 👋</p>
        </div>
      </div>

      {/* 2. Scrollable Message Feed */}
      <ScrollArea className="flex-1 p-4 bg-background/50">
        <div className="flex flex-col gap-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-sm">
              No messages yet. Say hello!
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = isLoggedIn && currentUser && msg.userEmail === currentUser.email;
              const isHelmi = msg.userEmail === "helmiarimbawa46@gmail.com";
              
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 max-w-[85%] ${
                    isMe ? "ml-auto flex-row-reverse" : "mr-auto"
                  }`}
                >
                  <Avatar className="h-8 w-8 border border-border/40 shrink-0">
                    {msg.userImage ? (
                      <AvatarImage src={msg.userImage} alt={msg.userName} />
                    ) : null}
                    <AvatarFallback className="text-xs font-semibold">
                      {msg.userName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex flex-col gap-1">
                    <div className={`flex items-center gap-1.5 text-[11px] text-muted-foreground ${
                      isMe ? "justify-end" : ""
                    }`}>
                      <span className="font-semibold text-foreground/90">{msg.userName}</span>
                      {isHelmi && (
                        <CheckCircle2 className="h-3 w-3 text-sky-500 fill-sky-500/10 shrink-0" title="Verified Creator" />
                      )}
                      <span>•</span>
                      <span>
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    
                    <div
                      className={`px-3.5 py-2 rounded-2xl text-sm leading-relaxed ${
                        isMe
                          ? "bg-primary text-primary-foreground rounded-tr-none"
                          : "bg-muted text-foreground rounded-tl-none border border-border/30"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* 3. Bottom Bar Input / Sign In Wall */}
      <div className="p-4 border-t border-border/40 bg-muted/20">
        {isLoggedIn ? (
          <form onSubmit={handleSend} className="flex gap-2">
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your message here..."
              className="flex-1 bg-background border-border/40 focus-visible:ring-1"
              maxLength={500}
            />
            <Button type="submit" size="default" disabled={!inputText.trim()} className="cursor-pointer">
              Send
            </Button>
          </form>
        ) : (
          <div className="flex flex-col items-center justify-center p-3 gap-2.5">
            <p className="text-sm text-muted-foreground">Sign in to participate in the conversation</p>
            <Button
              onClick={() => signIn("google", { callbackUrl: "/chat" })}
              variant="default"
              size="sm"
              className="flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              Sign in to use Realtime Chats
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
