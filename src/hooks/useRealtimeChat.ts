import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userImage?: string;
  role: string;
  content: string;
  createdAt: number;
  replyToId?: string | null;
  replyToName?: string | null;
  replyToContent?: string | null;
}

export interface OnlineUser {
  userId: string;
  userName: string;
  userEmail: string;
  userImage?: string;
  onlineAt: number;
}

export const playChatSound = (type: "send" | "receive") => {
  if (typeof window === "undefined") return;
  const isMuted = localStorage.getItem("chat-mute") === "true";
  if (isMuted) return;

  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    if (type === "send") {
      // Bunyi chime meluncur ke atas
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(900, audioCtx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } else {
      // Bunyi pop ganda lembut
      osc.type = "sine";
      osc.frequency.setValueAtTime(450, audioCtx.currentTime);
      osc.frequency.setValueAtTime(550, audioCtx.currentTime + 0.04);
      
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    }
  } catch (err) {
    console.error("Audio Context playback error:", err);
  }
};

export function useRealtimeChat(isLoggedIn: boolean, currentUser: any) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [typingUsers, setTypingUsers] = useState<{ [userId: string]: string }>({});
  
  const [hasLoadedHistory, setHasLoadedHistory] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);
  const typingTimeoutRef = useRef<{ [userId: string]: any }>({});

  // 1. Ambil riwayat chat awal (20 pesan pertama)
  useEffect(() => {
    fetch("/api/chat/history?limit=20")
      .then((res) => res.json())
      .then((data) => {
        if (data.messages) {
          setMessages(data.messages);
          if (data.messages.length < 20) {
            setHasMore(false);
          }
        }
      })
      .catch((err) => console.error("Gagal mengambil riwayat chat:", err))
      .finally(() => setHasLoadedHistory(true));
  }, []);

  // 2. Fungsi Load More History
  const loadMoreHistory = async () => {
    if (isLoadingMore || !hasMore || messages.length === 0) return;
    setIsLoadingMore(true);

    const oldestTimestamp = messages[0].createdAt;
    try {
      const res = await fetch(`/api/chat/history?limit=20&before=${oldestTimestamp}`);
      const data = await res.json();
      if (data.messages && data.messages.length > 0) {
        setMessages((prev) => {
          // Gabungkan history lama di depan
          const newMessages = data.messages.filter((m: ChatMessage) => !prev.some((p) => p.id === m.id));
          return [...newMessages, ...prev];
        });
        if (data.messages.length < 20) {
          setHasMore(false);
        }
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Gagal memuat pesan lama:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  // 3. Setup WebSocket jika pengguna login (Read/Write)
  useEffect(() => {
    if (!isLoggedIn) return;

    let socket: WebSocket | null = null;
    let reconnectTimeout: any = null;

    function connect() {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/api/chat/connect`;
      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        setIsConnected(true);
        // Kirim event join saat terhubung pertama kali
        if (currentUser) {
          socket?.send(
            JSON.stringify({
              action: "join",
              userId: currentUser.id || "anonymous-id",
              userName: currentUser.name || "User",
              userEmail: currentUser.email || "",
              userImage: currentUser.image || "",
            })
          );
        }
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          
          if (payload.type === "message") {
            setMessages((prev) => {
              if (prev.some((m) => m.id === payload.data.id)) return prev;
              
              // Putar suara jika pesan dari orang lain dan bertipe normal/sticker (bukan system)
              const isMe = currentUser && payload.data.userEmail === currentUser.email;
              if (!isMe && payload.data.role !== "system") {
                playChatSound("receive");
              }
              
              return [...prev, payload.data];
            });
            // Bersihkan typing indicator jika user tersebut selesai mengirim pesan
            setTypingUsers((prev) => {
              const updated = { ...prev };
              delete updated[payload.data.userId];
              return updated;
            });
          } 
          else if (payload.type === "edit") {
            setMessages((prev) =>
              prev.map((m) => (m.id === payload.data.id ? { ...m, content: payload.data.content } : m))
            );
          } 
          else if (payload.type === "delete") {
            setMessages((prev) => prev.filter((m) => m.id !== payload.data.id));
          } 
          else if (payload.type === "presence") {
            setOnlineCount(payload.data.onlineCount);
            setOnlineUsers(payload.data.onlineUsers || []);
          } 
          else if (payload.type === "typing") {
            const { userId, userName, isTyping } = payload.data;
            if (isTyping) {
              setTypingUsers((prev) => ({ ...prev, [userId]: userName }));
              
              // Hapus typing indicator otomatis setelah 5 detik jika tidak ada update
              if (typingTimeoutRef.current[userId]) {
                clearTimeout(typingTimeoutRef.current[userId]);
              }
              typingTimeoutRef.current[userId] = setTimeout(() => {
                setTypingUsers((prev) => {
                  const updated = { ...prev };
                  delete updated[userId];
                  return updated;
                });
              }, 5000);
            } else {
              setTypingUsers((prev) => {
                const updated = { ...prev };
                delete updated[userId];
                return updated;
              });
              if (typingTimeoutRef.current[userId]) {
                clearTimeout(typingTimeoutRef.current[userId]);
              }
            }
          }
          else if (payload.type === "error") {
            toast.error(payload.message);
          }
        } catch (e) {
          console.error("Gagal mengurai pesan WebSocket:", e);
        }
      };

      socket.onclose = () => {
        setIsConnected(false);
        // Reconnect otomatis dalam 3 detik
        reconnectTimeout = setTimeout(() => {
          console.log("Mencoba menghubungkan kembali ke WebSocket...");
          connect();
        }, 3000);
      };

      socket.onerror = (err) => {
        console.error("WebSocket Client error:", err);
        socket?.close();
      };

      wsRef.current = socket;
    }

    connect();

    return () => {
      if (socket) {
        socket.onclose = null; // Hapus listener agar tidak memicu reconnect
        socket.close();
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
      // Hapus semua timeout typing saat unmount
      Object.values(typingTimeoutRef.current).forEach(clearTimeout);
    };
  }, [isLoggedIn, currentUser]);

  // 4. Fungsi Kirim Pesan (Mendukung Balasan/Reply)
  const sendMessage = (
    content: string,
    replyTo?: { id: string; userName: string; content: string } | null
  ) => {
    if (!wsRef.current || !isConnected || !currentUser) {
      console.warn("WebSocket tidak terhubung atau user belum login.");
      return;
    }

    const payload = {
      action: "message",
      id: crypto.randomUUID(),
      userId: currentUser.id || "anonymous-id",
      userName: currentUser.name || "User",
      userEmail: currentUser.email || "",
      userImage: currentUser.image || "",
      role: "user",
      content: content.trim(),
      replyToId: replyTo?.id || null,
      replyToName: replyTo?.userName || null,
      replyToContent: replyTo?.content || null,
    };

    wsRef.current.send(JSON.stringify(payload));
    playChatSound("send");
    
    // Matikan indikator mengetik secara instan setelah mengirim
    sendTypingState(false);
  };

  // 5. Fungsi Edit Pesan
  const editMessage = (id: string, newContent: string) => {
    if (!wsRef.current || !isConnected || !currentUser) return;
    wsRef.current.send(
      JSON.stringify({
        action: "edit",
        id,
        content: newContent.trim(),
        userEmail: currentUser.email || "",
      })
    );
  };

  // 6. Fungsi Hapus Pesan (Hard Delete)
  const deleteMessage = (id: string) => {
    if (!wsRef.current || !isConnected || !currentUser) return;
    wsRef.current.send(
      JSON.stringify({
        action: "delete",
        id,
        userEmail: currentUser.email || "",
      })
    );
  };

  // 7. Fungsi Kirim Status Mengetik (Typing)
  const sendTypingState = (isTyping: boolean) => {
    if (!wsRef.current || !isConnected || !currentUser) return;
    wsRef.current.send(
      JSON.stringify({
        action: "typing",
        userId: currentUser.id || "anonymous-id",
        userName: currentUser.name || "User",
        isTyping,
      })
    );
  };

  return {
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
  };
}
