import React, { useState, useEffect, useRef } from "react";
import { useRealtimeChat } from "@/hooks/useRealtimeChat";
import { signIn } from "auth-astro/client";
import { Textarea } from "@components/ui/textarea";
import { Button } from "@components/ui/button";
import { ScrollArea } from "@components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@components/ui/avatar";
import { Pin, LogIn, CheckCircle2, Send } from "lucide-react";

interface RealtimeChatProps {
  isLoggedIn: boolean;
  currentUser: any;
}

export function RealtimeChat({ isLoggedIn, currentUser }: RealtimeChatProps) {
  // ==========================================
  // DEV UI CONFIG: Set to true to test input bar & sending locally without logging in
  // ==========================================
  const FORCE_SHOW_INPUT_FOR_DEV = false;

  const { messages, isConnected, sendMessage } = useRealtimeChat(isLoggedIn, currentUser);
  const [inputText, setInputText] = useState("");
  const [localMessages, setLocalMessages] = useState<any[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea height as user types & toggle scrollbar visibility
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 120)}px`;

      // Hide scrollbar track until it overflows the 120px max limit
      if (scrollHeight > 120) {
        textareaRef.current.style.overflowY = "auto";
      } else {
        textareaRef.current.style.overflowY = "hidden";
      }
    }
  }, [inputText]);

  // Dynamic Mock Data for UI Dev
  const mockEmail = currentUser?.email || "mock-me@example.com";
  const MOCK_MESSAGES = [
    {
      id: "mock-1",
      userName: "Alice Smith",
      userEmail: "alice@example.com",
      userImage: "https://api.dicebear.com/7.x/adventurer/svg?seed=Alice",
      content: "Hi everyone! This chat application looks amazing! 🚀",
      createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    },
    {
      id: "mock-2",
      userName: "Helmi Arimbawa",
      userEmail: "helmiarimbawa46@gmail.com",
      userImage: "",
      content: "Welcome to the lobby chat. Keep it clean and enjoy! 👋",
      createdAt: new Date(Date.now() - 3600000 * 2.8).toISOString(),
    },
    {
      id: "mock-3",
      userName: "Bob Johnson",
      userEmail: "bob@example.com",
      userImage: "https://api.dicebear.com/7.x/adventurer/svg?seed=Bob",
      content: "Is this built with Astro and Cloudflare Durable Objects? The real-time speed is impressive.",
      createdAt: new Date(Date.now() - 3600000 * 2.5).toISOString(),
    },
    {
      id: "mock-4",
      userName: currentUser?.name || "You (Mock)",
      userEmail: mockEmail,
      userImage: currentUser?.image || "https://api.dicebear.com/7.x/adventurer/svg?seed=You",
      content: "Yes, Bob! It uses Cloudflare Workers and Durable Objects for stateful WebSockets. Super responsive! ⚡",
      createdAt: new Date(Date.now() - 3600000 * 2.2).toISOString(),
    },
    {
      id: "mock-5",
      userName: "Alice Smith",
      userEmail: "alice@example.com",
      userImage: "https://api.dicebear.com/7.x/adventurer/svg?seed=Alice",
      content: "Can we share links or code snippets here too?",
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: "mock-6",
      userName: "Helmi Arimbawa",
      userEmail: "helmiarimbawa46@gmail.com",
      userImage: "",
      content: "Sure! Just paste them. I'm working on markdown rendering support for the next update. Stay tuned!",
      createdAt: new Date(Date.now() - 3600000 * 1.8).toISOString(),
    },
    {
      id: "mock-7",
      userName: "Diana Prince",
      userEmail: "diana@example.com",
      userImage: "https://api.dicebear.com/7.x/adventurer/svg?seed=Diana",
      content: "Love the UI layout! The floating pinned message feels exactly like Telegram. Keep up the good work!",
      createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    },
    {
      id: "mock-8",
      userName: currentUser?.name || "You (Mock)",
      userEmail: mockEmail,
      userImage: currentUser?.image || "https://api.dicebear.com/7.x/adventurer/svg?seed=You",
      content: "Thanks, Diana! Appreciate the feedback. We're testing scroll and bubble designs right now.",
      createdAt: new Date(Date.now() - 3600000 * 0.5).toISOString(),
    }
  ];

  // Combine real and local/mock test messages
  const displayMessages = (messages.length === 0 && localMessages.length === 0)
    ? MOCK_MESSAGES
    : [...messages, ...localMessages];

  // Auto-scroll ke pesan terbaru saat ada chat baru masuk
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [displayMessages]);

  const handleSend = (e?: React.FormEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    if (isLoggedIn && isConnected) {
      sendMessage(inputText);
    } else {
      // Simulate local message appending for UI testing when not logged in or in dev mode
      const newLocalMsg = {
        id: `local-${Date.now()}`,
        userName: currentUser?.name || "You (Mock)",
        userEmail: mockEmail,
        userImage: currentUser?.image || "https://api.dicebear.com/7.x/adventurer/svg?seed=You",
        content: inputText,
        createdAt: new Date().toISOString(),
      };
      setLocalMessages((prev) => [...prev, newLocalMsg]);
    }
    setInputText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (inputText.trim()) {
        handleSend(e);
      }
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Chat Container */}
      <div className="flex flex-col h-[calc(100vh-170px)] bg-card border border-border/40 rounded-xl overflow-hidden shadow-lg transition-all duration-300">
        {/* 1. Header */}
        <div className="p-2 border-b border-border/40 bg-muted flex flex-col gap-2">
          <div className="flex items-center pl-5 justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${isLoggedIn && isConnected ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground"}`}></span>
              <h1 className="font-semibold text-lg tracking-tight">Chat Room</h1>
            </div>
            {isLoggedIn && (
              <span className="text-xs text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">
                {isConnected ? "Connected" : "Reconnecting..."}
              </span>
            )}
          </div>
        </div>

        {/* 2. Chat Feed Wrapper for Pinned Message overlay */}
        <div className="relative flex-1 min-h-0 flex flex-col">
          {/* Floating Pinned Message (Telegram/WhatsApp Style) */}
          <div className="absolute top-4 left-4 right-4 z-10 flex items-start gap-2.5 bg-background/80 backdrop-blur-md border border-border/90 rounded-2xl p-2.5 shadow-md text-xs md:text-sm text-muted-foreground transition-all duration-300">
            <Pin className="h-3.5 w-3.5 text-sky-400 shrink-0 mt-0.5 rotate-45" />
            <div className="flex-1">
              <p className="font-bold text-[9px] md:text-[10px] text-sky-500 uppercase tracking-widest mb-0.5">Pinned Message</p>
              <p className="text-foreground/90">Welcome to lobby chat. Keep it clean and enjoy! 👋</p>
            </div>
          </div>

          {/* Scrollable Message Feed */}
          <ScrollArea className="flex-1 h-full min-h-0 p-4 bg-background">
            {/* pt-16 to push content below the floating pinned message */}
            <div className="pt-16 flex flex-col gap-8">
              {displayMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-sm">
                  No messages yet. Say hello!
                </div>
              ) : (
                displayMessages.map((msg) => {
                  const isMe = isLoggedIn && currentUser && msg.userEmail === currentUser.email;
                  const isHelmi = msg.userEmail === "helmiarimbawa46@gmail.com";

                  const isRightSide = isLoggedIn
                    ? isMe
                    : (FORCE_SHOW_INPUT_FOR_DEV
                      ? msg.userEmail === mockEmail
                      : isHelmi);

                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-3 max-w-[85%] ${isRightSide ? "ml-auto flex-row-reverse" : "mr-auto"
                        }`}
                    >
                      <Avatar className="h-10 w-10 border border-border/40 shrink-0">
                        {msg.userImage ? (
                          <AvatarImage src={msg.userImage} alt={msg.userName} />
                        ) : null}
                        <AvatarFallback className="text-xs font-semibold">
                          {msg.userName.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>

                      <div className={`flex flex-col gap-1 ${isRightSide ? "items-end" : "items-start"}`}>
                        <div className={`flex items-center gap-1.5 text-[11px] text-muted-foreground ${isRightSide ? "justify-end" : ""
                          }`}>
                          <span className="font-semibold text-foreground/90">{msg.userName}</span>
                          {isHelmi && (
                            <span
                              className="inline-flex h-3.5 w-3.5 flex-shrink-0 items-center justify-center rounded-full bg-white p-[0.5px] dark:bg-[hsl(var(--background))] select-none animate-none"
                            >
                              <svg
                                stroke="currentColor"
                                fill="currentColor"
                                strokeWidth="0"
                                viewBox="0 0 24 24"
                                className="text-blue-400 w-full h-full"
                                xmlns="http://www.w3.org/2000/svg"
                                title="Verified Creator"
                              >
                                <path fill="none" d="M0 0h24v24H0z"></path>
                                <path
                                  d="m23 12-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"
                                ></path>
                              </svg>
                            </span>
                          )}
                        </div>

                        <div
                          className={`px-3.5 py-2 rounded-2xl text-sm leading-relaxed ${isRightSide
                            ? "bg-muted text-foreground rounded-tr-none"
                            : "bg-muted text-foreground rounded-tl-none border border-border/30"
                            }`}
                        >
                          {msg.content}
                        </div>

                        <div className={`text-[11px] text-muted-foreground mt-0.5 ${isRightSide ? "text-right" : "text-left"}`}>
                          {new Date(msg.createdAt).toLocaleDateString([], {
                            day: "2-digit",
                            month: "2-digit",
                            year: "2-digit",
                          })} • {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>
        </div>

        {/* 3. Bottom Bar Input (Rendered if logged in OR forced in dev mode) */}
        {(isLoggedIn || FORCE_SHOW_INPUT_FOR_DEV) && (
          <div className="p-4 border-t border-border/40">
            <form onSubmit={handleSend} className="flex gap-2 items-center">
              <Textarea
                ref={textareaRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message here..."
                className="flex-1 min-h-[40px] max-h-[120px] resize-none bg-background border-border/40 focus-visible:ring-1 py-2 px-3 overflow-y-auto"
                rows={1}
                maxLength={500}
              />
              {inputText.trim() && (
                <Button
                  type="submit"
                  size="icon"
                  className="cursor-pointer shrink-0 animate-in fade-in zoom-in-95 duration-150 rounded-xl"
                >
                  <Send className="h-4 w-4" />
                </Button>
              )}
            </form>
          </div>
        )}
      </div>

      {/* 4. Separate Sign In Button outside the chat container (only rendered if not logged in) */}
      {!isLoggedIn && (
        <div className="flex justify-center">
          <Button
            onClick={() => { window.location.href = "/auth"; }}
            variant="default"
            size="default"
            className="rounded-xl flex items-center gap-2 cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            Sign in to use Realtime Chats
          </Button>
        </div>
      )}
    </div>
  );
}
