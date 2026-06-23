import { useEffect, useState, useRef } from "react";

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userImage?: string;
  role: string;
  content: string;
  createdAt: number;
}

export function useRealtimeChat(isLoggedIn: boolean, currentUser: any) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  // 1. Ambil riwayat chat awal (Publik - Read Only)
  useEffect(() => {
    fetch("/api/chat/history")
      .then((res) => res.json())
      .then((data) => {
        if (data.messages) {
          setMessages(data.messages);
        }
      })
      .catch((err) => console.error("Gagal mengambil riwayat chat:", err));
  }, []);

  // 2. Setup WebSocket jika pengguna login (Read/Write)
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
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === "message") {
            setMessages((prev) => {
              // Hindari duplikasi pesan jika dikirim ulang
              if (prev.some((m) => m.id === payload.data.id)) return prev;
              return [...prev, payload.data];
            });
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
    };
  }, [isLoggedIn]);

  // 3. Fungsi Kirim Pesan
  const sendMessage = (content: string) => {
    if (!wsRef.current || !isConnected || !currentUser) {
      console.warn("WebSocket tidak terhubung atau user belum login.");
      return;
    }

    const payload = {
      id: crypto.randomUUID(),
      userId: currentUser.id || "anonymous-id",
      userName: currentUser.name || "User",
      userEmail: currentUser.email || "",
      userImage: currentUser.image || "",
      role: "user",
      content: content.trim(),
    };

    wsRef.current.send(JSON.stringify(payload));
  };

  return { messages, isConnected, sendMessage };
}
