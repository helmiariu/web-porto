// @component/myAI/ChatContainer.tsx
import * as React from "react";
import { ChatHistory } from "./ChatHistory";
import { ChatInput } from "./ChatInput";
import { type Message } from "./ChatMessage";
import { Trash2, Shield, RefreshCw, Radio } from "lucide-react";
import { Button } from "@components/components/ui/button";

// Karena sudah direfactor ke Pages Functions, cukup gunakan relative path lokal
const AI_CHAT_API_URL = "/api/ai-chat";

// INITIAL_MESSAGES tetap dipertahankan jika sewaktu-waktu butuh data demo
const INITIAL_MESSAGES: Message[] = [
  {
    id: "1",
    role: "ai",
    content: "Hi there! I am your personal AI Assistant. How can I help you today?",
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
  }
];

const CACHE_USER_KEY = "myai_chat_cache_user";
const CACHE_ANON_KEY = "myai_chat_cache_anon";
const SESSION_KEY = "myai_chat_session_id";

const getOrCreateSessionId = () => {
  if (typeof window === "undefined") return "";
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : Math.random().toString(36).substring(2) + Date.now().toString(36);
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
};

interface ChatContainerProps {
  isLoggedIn?: boolean;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({ isLoggedIn = false }) => {
  const [messages, setMessages] = React.useState<Message[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const key = isLoggedIn ? CACHE_USER_KEY : CACHE_ANON_KEY;
        const saved = sessionStorage.getItem(key);
        if (saved) {
          const parsed = JSON.parse(saved);
          return parsed.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          }));
        }
      } catch (error) {
        console.error("Failed to load chat history from sessionStorage:", error);
      }
    }
    return [];
  });
  const [sessionId, setSessionId] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState(false);
  const bottomRef = React.useRef<HTMLDivElement | null>(null);

  // Store previous isLoggedIn in a ref to detect actual changes (transitions)
  const prevIsLoggedInRef = React.useRef(isLoggedIn);

  // Auto-save messages to sessionStorage whenever they change
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const key = isLoggedIn ? CACHE_USER_KEY : CACHE_ANON_KEY;
        sessionStorage.setItem(key, JSON.stringify(messages));
      } catch (error) {
        console.error("Failed to save chat history to sessionStorage:", error);
      }
    }
  }, [messages, isLoggedIn]);

  // Handle initialization and auth state transitions
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const prevIsLoggedIn = prevIsLoggedInRef.current;
      if (prevIsLoggedIn !== isLoggedIn) {
        // Auth transition (Login -> Logout or Anon -> Login)
        // 1. Generate new session ID
        const newId = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : Math.random().toString(36).substring(2) + Date.now().toString(36);
        sessionStorage.setItem(SESSION_KEY, newId);
        setSessionId(newId);

        // 2. Clear both cache keys
        sessionStorage.removeItem(CACHE_ANON_KEY);
        sessionStorage.removeItem(CACHE_USER_KEY);

        // 3. Clear messages in state
        setMessages([]);
      } else {
        // First mount: initialize sessionId if not set
        setSessionId(getOrCreateSessionId());
      }
      prevIsLoggedInRef.current = isLoggedIn;
    }
  }, [isLoggedIn]);

  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = React.useRef(true);

  // Auto-scroll to bottom or anchor to the latest user message (their question)
  const scrollToBottom = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Hanya lakukan scroll otomatis jika user berada di area bawah / terkunci di anchor
    if (!shouldAutoScrollRef.current) return;

    // Cari pertanyaan pengguna terakhir (terlepas dari sibling lain di bawahnya)
    const userMessages = container.querySelectorAll(".chat-message-user");
    const latestUserMessage = userMessages[userMessages.length - 1] as HTMLElement;

    let anchorOffsetTop = 0;
    if (latestUserMessage) {
      anchorOffsetTop = latestUserMessage.offsetTop;
    } else {
      // Fallback jika tidak ada pertanyaan user: cari pesan AI terakhir
      const aiMessages = container.querySelectorAll(".chat-message-ai");
      const latestAiMessage = aiMessages[aiMessages.length - 1] as HTMLElement;
      if (latestAiMessage) {
        anchorOffsetTop = latestAiMessage.offsetTop;
      }
    }

    const targetScrollTop = container.scrollHeight - container.clientHeight;

    if (anchorOffsetTop > 0) {
      // Batasi agar scrollTop tidak melebihi anchorOffsetTop - 20 (menjaga pertanyaan user tepat di bagian atas viewport dengan buffer 20px)
      const maxAllowedScrollTop = Math.max(0, anchorOffsetTop - 20);

      if (targetScrollTop > maxAllowedScrollTop) {
        // Gunakan scroll instan dengan menetapkan scrollTop secara sinkron
        // demi menghindari bentrokan asinkronus smooth scroll dengan typewriter ticks (setiap 20ms)
        container.scrollTop = maxAllowedScrollTop;
        return;
      }
    }

    // Jika sedang streaming/loading, gunakan scroll instan untuk mencegah jitter
    if (isLoading) {
      container.scrollTop = targetScrollTop;
    } else {
      container.scrollTo({
        top: targetScrollTop,
        behavior: "smooth"
      });
    }
  };

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const userMessages = container.querySelectorAll(".chat-message-user");
    const latestUserMessage = userMessages[userMessages.length - 1] as HTMLElement;

    let anchorOffsetTop = 0;
    if (latestUserMessage) {
      anchorOffsetTop = latestUserMessage.offsetTop;
    } else {
      const aiMessages = container.querySelectorAll(".chat-message-ai");
      const latestAiMessage = aiMessages[aiMessages.length - 1] as HTMLElement;
      if (latestAiMessage) {
        anchorOffsetTop = latestAiMessage.offsetTop;
      }
    }

    // User dianggap di area bawah jika scroll dekat dengan paling bawah (<= 100px)
    const isAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight <= 100;

    // Atau jika scroll sedang terkunci di bagian atas anchor pertanyaan user / AI terakhir dengan buffer 20px
    let isLockedAtAnchorTop = false;
    if (anchorOffsetTop > 0) {
      const maxAllowedScrollTop = Math.max(0, anchorOffsetTop - 20);
      isLockedAtAnchorTop = Math.abs(container.scrollTop - maxAllowedScrollTop) < 5;
    }

    shouldAutoScrollRef.current = isAtBottom || isLockedAtAnchorTop;
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Sinkronisasi riwayat chat dengan database D1 (GET) - Hanya untuk user login
  React.useEffect(() => {
    const fetchChatHistory = async () => {
      if (!isLoggedIn) return; // Skip sinkronisasi jika anonim (cukup simpan di sessionStorage)

      const activeSessionId = sessionId || getOrCreateSessionId();
      if (!activeSessionId) return;

      try {
        const res = await fetch(`${AI_CHAT_API_URL}?sessionId=${activeSessionId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.messages && Array.isArray(data.messages)) {
            const formatted = data.messages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp),
            }));
            setMessages(formatted);
          }
        }
      } catch (err) {
        console.error("Gagal sinkronisasi riwayat chat dengan D1:", err);
      }
    };

    if (sessionId && isLoggedIn) {
      fetchChatHistory();
    }
  }, [sessionId, isLoggedIn]);

  // Fungsi handleSendMessage sekarang terhubung langsung ke Pages Functions lokal
  const handleSendMessage = async (content: string) => {
    // 1. Buat pesan user baru
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date(),
    };

    // Update state pesan dengan input user
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      // 2. Kirim riwayat pesan ke endpoint internal
      const response = await fetch(AI_CHAT_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId: sessionId || getOrCreateSessionId(),
          messages: updatedMessages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        }),
      });

      if (!response.ok) {
        let errorMsg = "Gagal mendapatkan respon dari AI.";
        try {
          const data = await response.json();
          errorMsg = data.error || errorMsg;
        } catch (e) {
          // Abaikan jika bukan JSON
        }
        const error = new Error(errorMsg);
        (error as any).status = response.status;
        throw error;
      }

      // Check jika server mengembalikan JSON (misal rate limit/error fallback)
      const contentType = response.headers.get("Content-Type") || "";
      if (contentType.includes("application/json")) {
        const data = await response.json();
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "ai",
          content: data.content || "",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMessage]);
        return;
      }

      // Membaca stream text
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Gagal membaca body respon stream dari server.");
      }

      // 3. Buat template pesan AI kosong terlebih dahulu
      const aiMessageId = (Date.now() + 1).toString();
      const aiMessage: Message = {
        id: aiMessageId,
        role: "ai",
        content: "",
        timestamp: new Date(),
      };

      // Tambahkan pesan kosong ke chat history
      setMessages((prev) => [...prev, aiMessage]);

      const decoder = new TextDecoder("utf-8");

      // Antrean karakter lokal untuk efek typewriter
      const textQueueRef = { current: "" };
      let streamFinished = false;
      let displayedContent = "";

      // Typewriter loop (berjalan independen tiap 20ms untuk hasil super mulus)
      const typewriterInterval = setInterval(() => {
        if (textQueueRef.current.length > 0) {
          // Kecepatan adaptif: jika antrean menumpuk, tampilkan gumpalan karakter lebih besar (maks 8 karakter)
          const charChunkSize = Math.max(1, Math.min(8, Math.ceil(textQueueRef.current.length / 4)));
          const nextChars = textQueueRef.current.substring(0, charChunkSize);
          textQueueRef.current = textQueueRef.current.substring(charChunkSize);
          displayedContent += nextChars;

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMessageId ? { ...msg, content: displayedContent } : msg
            )
          );
        } else if (streamFinished) {
          // Stream dari Gemini sudah selesai dan antrean terproses habis, matikan timer
          clearInterval(typewriterInterval);
        }
      }, 20);

      // Membaca stream data di background
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            streamFinished = true;
            break;
          }

          const chunk = decoder.decode(value, { stream: true });
          textQueueRef.current += chunk;
        }
      } catch (err) {
        streamFinished = true;
        clearInterval(typewriterInterval);
        throw err;
      }

    } catch (error: any) {
      // 4. Handle error UX feedback berdasarkan status code
      let feedbackMessage = `⚠️ Error: ${error.message}`;

      if (error.status === 429) {
        // Tampilan khusus untuk Rate Limit (UX lebih ramah)
        feedbackMessage = `⏳ ${error.message}`;
      } else if (error.status >= 500) {
        // Tampilan khusus untuk Server Error
        feedbackMessage = `🛠️ Terjadi gangguan pada server. Mohon coba beberapa saat lagi.`;
      }

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: feedbackMessage,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = async () => {
    const activeSessionId = sessionId || getOrCreateSessionId();

    // Optimistic UI update: hapus di frontend & session storage terlebih dahulu
    setMessages([]);
    if (typeof window !== "undefined") {
      const key = isLoggedIn ? CACHE_USER_KEY : CACHE_ANON_KEY;
      sessionStorage.setItem(key, "[]");
    }

    try {
      // Panggil DELETE API ke backend untuk mencatat timestamp clear (soft clear) di KV
      await fetch(`${AI_CHAT_API_URL}?sessionId=${activeSessionId}`, {
        method: "DELETE",
      });

      // Generate sessionId baru untuk memisahkan ke thread percakapan baru
      if (typeof window !== "undefined") {
        const newId = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : Math.random().toString(36).substring(2) + Date.now().toString(36);
        sessionStorage.setItem(SESSION_KEY, newId);
        setSessionId(newId);
      }
    } catch (err) {
      console.error("Gagal melakukan soft-clear percakapan pada backend:", err);
    }
  };

  const handleResetChat = () => {
    setMessages(INITIAL_MESSAGES);
  };

  const isChatEmpty = messages.length === 0;

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full overflow-hidden px-4 md:px-0">

      {/* --- Chat Header --- */}
      <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3  z-10">
        {/* ... (Kode Header Anda tidak berubah) ... */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center size-3 rounded-full bg-emerald-500">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-wide">myAI Playground</h2>
            <p className="text-[10px] text-muted-foreground/80 flex items-center gap-1 font-mono">
              <Radio className="size-2.5 text-emerald-500" /> Active Node • Latency ~12ms
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 ? (
            <Button variant="ghost" size="icon" onClick={handleClearChat} className="size-8 text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all" title="Clear chat">
              <Trash2 className="size-4" />
            </Button>
          ) : (
            <Button variant="ghost" size="icon" onClick={handleResetChat} className="size-8 text-muted-foreground/60 hover:text-foreground hover:bg-muted/80 rounded-lg transition-all" title="Load demo chat">
              <RefreshCw className="size-4" />
            </Button>
          )}
        </div>
      </div>

      {/* --- Area Tengah --- */}
      {/* Tambahkan 'relative' di parent container ini */}
      <div className="relative  flex-1 flex flex-col min-h-0">

        {/* --- EFEK GRADASI ATAS --- */}
        <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-background to-transparent pointer-events-none z-10" />

        {isChatEmpty ? (
          <div className="flex-1 flex flex-col justify-end items-center pb-10 animate-in fade-in duration-700">
            <h1 className="text-xl md:text-2xl font-medium text-muted-foreground/90 tracking-wide text-center px-4">
              Ask me anything about Helmi.
            </h1>
          </div>
        ) : (
          <div className="w-full flex-1 flex flex-col mt-0 min-h-0">
            <ChatHistory
              messages={messages}
              bottomRef={bottomRef}
              scrollContainerRef={scrollContainerRef}
              onScroll={handleScroll}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* --- EFEK GRADASI BAWAH --- */}
        <div className="absolute bottom-0 left-0 right-0 h-5 bg-gradient-to-t from-background to-transparent pointer-events-none z-10" />

      </div>

      {/* --- Chat Input --- */}
      <div
        className={`shrink-0 z-10 transition-all duration-500 ease-in-out ${isChatEmpty
          ? "pb-[45dvh] pt-0" // Input naik ke tengah
          : "pb-16 md:pb-6 pt-1" // Input turun ke dasar
          }`}
      >
        <div className="w-full max-w-2xl mx-auto px-4 sm:px-6">
          <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
          <div className="flex items-center justify-center gap-1.5 mt-2.5 text-[11px] text-muted-foreground/90 transition-opacity duration-500">
            <Shield className="size-3" />
            <span>Messages are securely encrypted and stored.</span>
          </div>
        </div>
      </div>

    </div>
  );
};