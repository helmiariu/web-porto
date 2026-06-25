import React, { useState, useEffect, useRef } from "react";
import { useRealtimeChat } from "@/hooks/useRealtimeChat";
import { signIn } from "auth-astro/client";
import { Textarea } from "@components/ui/textarea";
import { Button } from "@components/ui/button";
import { ScrollArea } from "@components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@components/ui/avatar";
import { Pin, LogIn, CheckCircle2, Send, Edit2, Trash2, CornerUpLeft, Smile, X, Loader2, Volume2, VolumeX } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

interface RealtimeChatProps {
  isLoggedIn: boolean;
  currentUser: any;
}

export function RealtimeChat({ isLoggedIn, currentUser }: RealtimeChatProps) {
  // ==========================================
  // DEV UI CONFIG: Set to true to test input bar & sending locally without logging in
  // ==========================================
  const FORCE_SHOW_INPUT_FOR_DEV = false;

  const {
    messages,
    hasMore,
    isLoadingMore,
    isConnected,
    onlineCount,
    onlineUsers,
    typingUsers,
    sendMessage,
    editMessage,
    deleteMessage,
    sendTypingState,
    loadMoreHistory,
    hasLoadedHistory,
  } = useRealtimeChat(isLoggedIn, currentUser);

  const [inputText, setInputText] = useState("");
  const [localMessages, setLocalMessages] = useState<any[]>([]);
  const [mockHiddenIds, setMockHiddenIds] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // States for advanced chat features
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: string; userName: string; content: string } | null>(null);
  const [showStickers, setShowStickers] = useState(false);
  const [stickerSearch, setStickerSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [stickers, setStickers] = useState<any[]>([]);
  const [loadingStickers, setLoadingStickers] = useState(false);
  const [isMuted, setIsMuted] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("chat-mute") === "true";
    }
    return false;
  });

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    localStorage.setItem("chat-mute", String(nextMuted));
  };

  // Debounce sticker search input to prevent API spamming
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(stickerSearch);
    }, 500);
    return () => clearTimeout(handler);
  }, [stickerSearch]);

  // Typing debounce timer references
  const typingTimeoutRef = useRef<any>(null);
  const isTypingRef = useRef(false);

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

  // Curated 3D Animated Stickers (Fluent Emojis)
  const CURATED_STICKERS = [
    { id: "rocket", title: "Rocket", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Travel%20and%20Places/Rocket.png" },
    { id: "fire", title: "Fire", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Activities/Fire.png" },
    { id: "party", title: "Party", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Activities/Party%20Popper.png" },
    { id: "sunglasses", title: "Sunglasses", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Smilies/Smiling%20Face%20with%20Sunglasses.png" },
    { id: "clapping", title: "Clapping", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/People%20body/Clapping%20Hands.png" },
    { id: "heart", title: "Heart", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Smilies/Heart%20with%20Arrow.png" },
    { id: "laughing", title: "Laughing", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Smilies/Rolling%20on%20the%20Floor%20Laughing.png" },
    { id: "eyes", title: "Eyes", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/People%20body/Eyes.png" },
    { id: "sparkles", title: "Sparkles", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Special%20Characters/Sparkles.png" },
    { id: "thinking", title: "Thinking", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Smilies/Thinking%20Face.png" },
    { id: "explode", title: "Exploding", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Smilies/Exploding%20Head.png" },
    { id: "hands", title: "Raised Hands", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/People%20body/Raised%20Hands.png" },
  ];

  // Load Stickers from Cloudflare KV Cached Proxy Endpoint
  useEffect(() => {
    let active = true;
    if (showStickers) {
      setLoadingStickers(true);
      const q = debouncedSearch.trim();
      const url = q
        ? `/api/chat/stickers?q=${encodeURIComponent(q)}`
        : `/api/chat/stickers`;

      fetch(url)
        .then((res) => res.json())
        .then((data) => {
          if (active && data) {
            setStickers(data);
          }
        })
        .catch((err) => {
          console.error("Gagal memuat stiker:", err);
          if (active) {
            setStickers(CURATED_STICKERS);
          }
        })
        .finally(() => {
          if (active) setLoadingStickers(false);
        });
    }
    return () => {
      active = false;
    };
  }, [showStickers, debouncedSearch]);

  // Handle typing state
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);

    if (isLoggedIn && isConnected) {
      if (!isTypingRef.current) {
        isTypingRef.current = true;
        sendTypingState(true);
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        isTypingRef.current = false;
        sendTypingState(false);
      }, 2000);
    }
  };

  // Dynamic Mock Data for UI Dev
  const mockEmail = currentUser?.email || "mock-me@example.com";
  const MOCK_MESSAGES = [
    {
      id: "mock-1",
      userName: "Alice Smith",
      userEmail: "alice@example.com",
      userImage: "https://api.dicebear.com/7.x/adventurer/svg?seed=Alice",
      content: "Hi everyone! This chat application looks amazing! 🚀",
      createdAt: Date.now() - 3600000 * 3,
      replyToId: null,
      replyToName: null,
      replyToContent: null,
    },
    {
      id: "mock-2",
      userName: "Helmi Ari",
      userEmail: "helmiarimbawa46@gmail.com",
      userImage: "",
      content: "Welcome to the lobby chat. Keep it clean and enjoy! 👋",
      createdAt: Date.now() - 3600000 * 2.8,
      replyToId: null,
      replyToName: null,
      replyToContent: null,
    },
    {
      id: "mock-3",
      userName: "Bob Johnson",
      userEmail: "bob@example.com",
      userImage: "https://api.dicebear.com/7.x/adventurer/svg?seed=Bob",
      content: "Is this built with Astro and Cloudflare Durable Objects? The real-time speed is impressive.",
      createdAt: Date.now() - 3600000 * 2.5,
      replyToId: null,
      replyToName: null,
      replyToContent: null,
    },
    {
      id: "mock-4",
      userName: currentUser?.name || "You (Mock)",
      userEmail: mockEmail,
      userImage: currentUser?.image || "https://api.dicebear.com/7.x/adventurer/svg?seed=You",
      content: "Yes, Bob! It uses Cloudflare Workers and Durable Objects for stateful WebSockets. Super responsive! ⚡",
      createdAt: Date.now() - 3600000 * 2.2,
      replyToId: "mock-3",
      replyToName: "Bob Johnson",
      replyToContent: "Is this built with Astro and Cloudflare Durable Objects?...",
    },
  ];

  // Combine real and local/mock test messages, filtering out deleted mock/local messages
  let baseMessages: any[] = [];
  if (hasLoadedHistory) {
    if (messages.length === 0 && localMessages.length === 0) {
      if (!isLoggedIn && FORCE_SHOW_INPUT_FOR_DEV) {
        baseMessages = MOCK_MESSAGES;
      } else {
        baseMessages = [];
      }
    } else {
      baseMessages = [...messages, ...localMessages];
    }
  } else {
    baseMessages = [];
  }

  const displayMessages = baseMessages.filter((m) => !mockHiddenIds.includes(m.id));

  // 1. Scroll instan ke bawah saat pertama kali riwayat chat selesai dimuat
  useEffect(() => {
    if (hasLoadedHistory && scrollRef.current) {
      const timer = setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "auto" });
      }, 80); // Small delay to allow DOM to paint and calculate dimensions
      return () => clearTimeout(timer);
    }
  }, [hasLoadedHistory]);

  // 2. Scroll halus ke bawah HANYA saat ada pesan baru masuk/dikirim di bagian bawah
  const prevCountRef = useRef(displayMessages.length);
  const prevLastIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      const currentLength = displayMessages.length;
      const lastMessageId = currentLength > 0 ? displayMessages[currentLength - 1].id : null;

      // Hanya scroll jika jumlah pesan bertambah DAN pesan terakhir di bagian bawah adalah baru
      if (
        currentLength > prevCountRef.current &&
        lastMessageId !== prevLastIdRef.current &&
        prevCountRef.current > 0
      ) {
        scrollRef.current.scrollIntoView({ behavior: "smooth" });
      }

      prevCountRef.current = currentLength;
      prevLastIdRef.current = lastMessageId;
    }
  }, [displayMessages]);

  const handleSend = (e?: React.FormEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    if (isLoggedIn && isConnected) {
      sendMessage(inputText, replyTo);
    } else {
      // Simulate local message appending for UI testing when not logged in
      const newLocalMsg = {
        id: `local-${Date.now()}`,
        userName: currentUser?.name || "You (Mock)",
        userEmail: mockEmail,
        userImage: currentUser?.image || "https://api.dicebear.com/7.x/adventurer/svg?seed=You",
        content: inputText,
        createdAt: Date.now(),
        replyToId: replyTo?.id || null,
        replyToName: replyTo?.userName || null,
        replyToContent: replyTo?.content || null,
      };
      setLocalMessages((prev) => [...prev, newLocalMsg]);
    }

    setInputText("");
    setReplyTo(null);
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

  const startEdit = (msg: any) => {
    setEditingMessageId(msg.id);
    setEditingText(msg.content);
  };

  const saveEdit = (id: string) => {
    if (!editingText.trim()) return;
    if (isLoggedIn && isConnected) {
      editMessage(id, editingText);
    } else {
      setLocalMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, content: editingText } : m))
      );
    }
    setEditingMessageId(null);
    setEditingText("");
  };

  const cancelEdit = () => {
    setEditingMessageId(null);
    setEditingText("");
  };

  const handleDelete = (id: string) => {
    if (isLoggedIn && isConnected) {
      deleteMessage(id);
    } else {
      setMockHiddenIds((prev) => [...prev, id]);
    }
  };

  const handleStickerClick = (stickerUrl: string) => {
    const finalContent = `[Sticker] ${stickerUrl}`;
    if (isLoggedIn && isConnected) {
      sendMessage(finalContent, replyTo);
    } else {
      const newLocalMsg = {
        id: `local-${Date.now()}`,
        userName: currentUser?.name || "You (Mock)",
        userEmail: mockEmail,
        userImage: currentUser?.image || "https://api.dicebear.com/7.x/adventurer/svg?seed=You",
        content: finalContent,
        createdAt: Date.now(),
        replyToId: replyTo?.id || null,
        replyToName: replyTo?.userName || null,
        replyToContent: replyTo?.content || null,
      };
      setLocalMessages((prev) => [...prev, newLocalMsg]);
    }
    setShowStickers(false);
    setReplyTo(null);
  };

  const scrollToMessage = (id: string) => {
    const el = document.getElementById(`msg-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("bg-sky-500/20");
      setTimeout(() => {
        el.classList.remove("bg-sky-500/20");
      }, 1500);
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:pb-14 w-full flex-1 min-h-0">
      {/* Chat Container */}
      <div className="relative flex flex-col flex-1 min-h-0 bg-card border border-border/40 rounded-xl overflow-hidden shadow-lg transition-all duration-300">
        {/* 1. Header */}
        <div className="p-2 border-b border-border/40 bg-muted flex flex-col gap-2">
          <div className="flex items-center pl-5 justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${isLoggedIn && isConnected ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground"}`}></span>
              <h1 className="font-semibold text-lg tracking-tight">Chat Room</h1>
              {isLoggedIn && onlineCount > 0 && (
                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 animate-in fade-in select-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  {onlineCount} Online
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isLoggedIn && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleMute}
                  className="h-7 w-7 text-muted-foreground hover:text-foreground cursor-pointer rounded-lg flex items-center justify-center"
                  title={isMuted ? "Unmute" : "Mute"}
                >
                  {isMuted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
                </Button>
              )}
              {isLoggedIn && (
                <span className="text-xs text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">
                  {isConnected ? "Connected" : "Reconnecting..."}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 2. Chat Feed Wrapper */}
        <div className="relative flex-1 min-h-0 flex flex-col">
          {/* Floating Pinned Message */}
          <div className="absolute top-4 left-4 right-4 z-20 flex items-start gap-2.5 bg-background/80 backdrop-blur-md border border-border/90 rounded-2xl p-2.5 shadow-md text-xs md:text-sm text-muted-foreground transition-all duration-300">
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

              {/* Pagination load older messages button */}
              {isLoggedIn && hasMore && (
                <div className="flex justify-center -mt-2 mb-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={loadMoreHistory}
                    disabled={isLoadingMore}
                    className="text-xs text-muted-foreground hover:text-foreground cursor-pointer flex items-center gap-1.5"
                  >
                    {isLoadingMore ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin shrink-0" />
                        Loading older messages...
                      </>
                    ) : (
                      "Load older messages"
                    )}
                  </Button>
                </div>
              )}

              {!hasLoadedHistory ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-sm gap-2 select-none">
                  <Loader2 className="h-6 w-6 animate-spin text-sky-500" />
                  <span>Loading chat history...</span>
                </div>
              ) : displayMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-sm select-none">
                  No messages yet. Say hello!
                </div>
              ) : (
                displayMessages.map((msg) => {
                  if (msg.role === "system") {
                    return (
                      <div
                        key={msg.id}
                        id={`msg-${msg.id}`}
                        className="w-full flex justify-center py-1 select-none animate-in fade-in zoom-in-95 duration-200"
                      >
                        <div className="text-[11px] text-muted-foreground/70 bg-muted/10 px-3 py-1 rounded-full border border-border/10 italic">
                          {msg.content}
                        </div>
                      </div>
                    );
                  }

                  const isMe = isLoggedIn && currentUser && msg.userEmail === currentUser.email;
                  const isHelmi = msg.userEmail === "helmiarimbawa46@gmail.com";

                  const isRightSide = isLoggedIn
                    ? isMe
                    : (FORCE_SHOW_INPUT_FOR_DEV
                      ? msg.userEmail === mockEmail
                      : isHelmi);

                  // Presence checking
                  const isUserOnline = isLoggedIn
                    ? onlineUsers.some((u) => u.userEmail === msg.userEmail)
                    : (FORCE_SHOW_INPUT_FOR_DEV
                      ? (msg.userEmail === "helmiarimbawa46@gmail.com" || msg.userEmail === "alice@example.com" || msg.userEmail === mockEmail)
                      : false);

                  const isSticker = msg.content.startsWith("[Sticker] ");
                  const stickerUrl = isSticker ? msg.content.replace("[Sticker] ", "") : "";

                  return (
                    <div
                      key={msg.id}
                      id={`msg-${msg.id}`}
                      className={`group relative flex gap-3 max-w-[85%] transition-all duration-300 p-1.5 rounded-xl ${isRightSide ? "ml-auto flex-row-reverse" : "mr-auto"
                        }`}
                    >
                      {/* Avatar with dynamic online badge */}
                      <div className="relative w-10 h-10 shrink-0 select-none">
                        <Avatar className="h-10 w-10 border border-border/40">
                          {msg.userImage ? (
                            <AvatarImage src={msg.userImage} alt={msg.userName} />
                          ) : null}
                          <AvatarFallback className="text-xs font-semibold">
                            {msg.userName.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        {isUserOnline && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-background animate-in zoom-in-50 duration-200" title="Online" />
                        )}
                      </div>

                      <div className={`flex flex-col gap-1 ${isRightSide ? "items-end" : "items-start"}`}>
                        {/* Name & verification badge */}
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

                        {/* Reply Preview inside bubble */}
                        {msg.replyToId && (
                          <div
                            onClick={() => scrollToMessage(msg.replyToId!)}
                            className={`text-xs px-2.5 py-1 border-l-2 bg-muted/60 dark:bg-muted/20 cursor-pointer rounded-r-md select-none border-sky-500 mb-1 max-w-[240px] truncate ${isRightSide ? "text-right" : "text-left"}`}
                          >
                            <p className="font-bold text-[10px] text-sky-500">{msg.replyToName}</p>
                            <p className="text-muted-foreground text-[11px] truncate">{msg.replyToContent}</p>
                          </div>
                        )}                        {/* Bubble Content or Sticker or Edit Field with Hover Actions side-by-side */}
                        <div className={`relative group/bubble flex items-center gap-2 max-w-full ${isRightSide ? "flex-row-reverse" : "flex-row"}`}>
                          <div>
                            {editingMessageId === msg.id ? (
                              <div className="flex flex-col gap-1.5 w-full min-w-[200px] bg-muted/40 p-2 border border-border/40 rounded-xl animate-in fade-in duration-100">
                                <Textarea
                                  value={editingText}
                                  onChange={(e) => setEditingText(e.target.value)}
                                  className="text-sm bg-background min-h-[40px] max-h-[80px] resize-none"
                                  rows={1}
                                  maxLength={500}
                                />
                                <div className="flex gap-2 justify-end">
                                  <Button variant="ghost" size="sm" onClick={cancelEdit} className="text-xs py-1 h-7">
                                    Cancel
                                  </Button>
                                  <Button size="sm" onClick={() => saveEdit(msg.id)} className="text-xs py-1 h-7">
                                    Save
                                  </Button>
                                </div>
                              </div>
                            ) : isSticker ? (
                              <img
                                src={stickerUrl}
                                alt="Sticker"
                                className="max-w-[120px] max-h-[120px] object-contain select-none animate-in zoom-in-95 duration-200"
                              />
                            ) : (
                              <div
                                className={`px-3.5 py-2 rounded-2xl text-sm leading-relaxed ${isRightSide
                                  ? "bg-muted text-foreground rounded-tr-none"
                                  : "bg-muted text-foreground rounded-tl-none border border-border/30"
                                  }`}
                              >
                                {msg.content}
                              </div>
                            )}
                          </div>

                          {/* Action Toolbar placed side-by-side */}
                          {isLoggedIn && (
                            <div
                              className="opacity-100 md:opacity-0 md:group-hover/bubble:opacity-100 transition-opacity duration-150 flex items-center gap-0.5 bg-background border border-border/60 rounded-xl p-0.5 shadow-sm shrink-0 select-none z-10"
                            >
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Reply"
                                className="h-6 w-6 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                                onClick={() => setReplyTo({ id: msg.id, userName: msg.userName, content: msg.content })}
                              >
                                <CornerUpLeft className="h-3 w-3" />
                              </Button>
                              {(isMe || (isLoggedIn && currentUser?.email === "helmiarimbawa46@gmail.com")) && (
                                <>
                                  {!isSticker && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      title="Edit"
                                      className="h-6 w-6 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                                      onClick={() => startEdit(msg)}
                                    >
                                      <Edit2 className="h-3 w-3" />
                                    </Button>
                                  )}
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    title="Delete"
                                    className="h-6 w-6 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                                    onClick={() => handleDelete(msg.id)}
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                        {/* Timestamp */}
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

        {/* 3. Bottom Bar Input */}
        {(isLoggedIn || FORCE_SHOW_INPUT_FOR_DEV) && (
          <div className="p-4 border-t border-border/40 relative">

            {/* Reply Preview Header */}
            {replyTo && (
              <div className="flex items-center justify-between px-3 py-1.5 border border-border/40 bg-muted/30 rounded-xl mb-2 text-xs md:text-sm animate-in slide-in-from-bottom-2 duration-150 select-none">
                <div className="flex items-center gap-1.5 truncate text-muted-foreground">
                  <CornerUpLeft className="h-3.5 w-3.5 text-sky-500 shrink-0" />
                  <span>Replying to <span className="font-semibold text-foreground">{replyTo.userName}</span>:</span>
                  <span className="truncate max-w-[200px] italic">{replyTo.content}</span>
                </div>
                <Button variant="ghost" size="icon" className="h-5 w-5 hover:bg-muted/80 rounded-full cursor-pointer shrink-0" onClick={() => setReplyTo(null)}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            {/* Typing Indicator */}
            {Object.keys(typingUsers).length > 0 && (
              <div className="text-[11px] text-muted-foreground italic mb-1.5 ml-2 animate-pulse flex items-center gap-1.5 select-none">
                <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-bounce shrink-0" />
                <span>
                  {(() => {
                    const names = Object.values(typingUsers);
                    if (names.length === 1) return `${names[0]} is typing...`;
                    if (names.length === 2) return `${names[0]} and ${names[1]} are typing...`;
                    return `${names.slice(0, 2).join(", ")} and ${names.length - 2} others are typing...`;
                  })()}
                </span>
              </div>
            )}

            {/* Sticker Picker Popover */}
            {showStickers && (
              <div className="absolute bottom-16 right-4 w-[280px] bg-popover border border-border/80 rounded-2xl shadow-xl p-3 z-50 animate-in slide-in-from-bottom-5 duration-200 flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-border/40 pb-2">
                  <h3 className="font-semibold text-xs text-foreground flex items-center gap-1.5 select-none">
                    <Smile className="h-3.5 w-3.5 text-sky-500" /> Sticker Lobby
                  </h3>
                  <Button variant="ghost" size="icon" className="h-5 w-5 hover:bg-muted/80 rounded-full cursor-pointer" onClick={() => setShowStickers(false)}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
                <input
                  type="text"
                  value={stickerSearch}
                  onChange={(e) => setStickerSearch(e.target.value)}
                  placeholder="Search stickers..."
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-border/60 bg-background focus:ring-1 focus:ring-sky-500/50 outline-none"
                />

                <ScrollArea className="h-[180px] pr-1">
                  {loadingStickers ? (
                    <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground text-[10px] py-12">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Loading stickers...
                    </div>
                  ) : stickers.length === 0 ? (
                    <div className="text-center text-muted-foreground text-[11px] py-12">
                      No stickers found.
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5 p-0.5">
                      {stickers.map((s) => (
                        <img
                          key={s.id}
                          src={s.url}
                          alt={s.title}
                          onClick={() => handleStickerClick(s.url)}
                          className="w-full h-14 object-contain rounded-lg hover:bg-muted/50 dark:hover:bg-muted/30 cursor-pointer transition-all duration-150 border border-transparent hover:border-sky-500/20 active:scale-95"
                        />
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </div>
            )}

            <form onSubmit={handleSend} className="flex gap-2 items-center">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowStickers(!showStickers)}
                className={`cursor-pointer shrink-0 rounded-xl ${showStickers ? "text-sky-500 bg-sky-500/10" : "text-muted-foreground"}`}
                title="Stickers"
              >
                <Smile className="h-5 w-5" />
              </Button>

              <Textarea
                ref={textareaRef}
                value={inputText}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Type your message here..."
                className="flex-1 min-h-[40px] max-h-[120px] resize-none bg-background border-border/40 focus-visible:ring-1 py-2 px-3 overflow-y-auto"
                rows={1}
                maxLength={500}
              />
              <Button
                type="submit"
                size="icon"
                disabled={!inputText.trim()}
                className="cursor-pointer shrink-0 animate-in fade-in zoom-in-95 duration-150 rounded-xl"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        )}
      </div>

      {/* 4. Separate Sign In Button */}
      {!isLoggedIn && (
        <div className="flex justify-center mt-2.5">
          <Button
            onClick={() => {
              window.location.href = `/auth?callbackUrl=${encodeURIComponent(window.location.pathname)}`;
            }}
            variant="default"
            size="default"
            className="rounded-xl flex items-center gap-2 cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            Sign in to use Realtime Chats
          </Button>
        </div>
      )}
      <Toaster position="top-center" />
    </div>
  );
}
