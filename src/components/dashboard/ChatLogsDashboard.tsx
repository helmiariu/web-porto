import * as React from 'react';
import { Bot, User as UserIcon, MessageSquare, Calendar, ChevronRight, Trash2, X, Copy, Check, Search, AlertTriangle, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Checkbox } from '../ui/checkbox';
import { Button } from '../ui/button';
import { Toaster } from '../ui/sonner';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogCancel,
  AlertDialogAction,
} from '../ui/alert-dialog';

export interface ChatMessage {
  id: number;
  role: 'user' | 'ai';
  content: string;
  createdAt: string;
}

export interface GuestSession {
  sessionId: string;
  lastActive: string;
  messages: ChatMessage[];
}

export interface UserSession {
  sessionId: string;
  lastActive: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar: string;
  };
  messages: ChatMessage[];
}

interface ChatLogsDashboardProps {
  initialGuestSessions: GuestSession[];
  initialUserSessions: UserSession[];
}

// Sub-komponen CodeBlock untuk rendering blok kode program dengan tombol Copy
interface CodeBlockProps {
  language: string;
  value: string;
}

const CodeBlock = ({ language, value }: CodeBlockProps) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Gagal menyalin kode: ", err);
    }
  };

  return (
    <div className="relative my-4 rounded-xl overflow-hidden border border-border/60 shadow-sm bg-[#1e1e1e] dark:bg-[#0f0f11] font-mono w-full">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] dark:bg-[#18181c] text-xs text-zinc-300 border-b border-zinc-700/50">
        <span className="font-semibold select-none">{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="h-6 px-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 gap-1 rounded transition-colors text-[11px] font-sans cursor-pointer flex items-center"
        >
          {copied ? (
            <>
              <Check className="size-3 text-emerald-500 mr-1" />
              <span>Tersalin!</span>
            </>
          ) : (
            <>
              <Copy className="size-3 mr-1" />
              <span>Salin kode</span>
            </>
          )}
        </button>
      </div>
      {/* Code syntax highlight body */}
      <div className="p-4 overflow-x-auto text-[13.5px] leading-relaxed">
        <SyntaxHighlighter
          language={language || "text"}
          style={atomDark}
          customStyle={{
            margin: 0,
            padding: 0,
            background: "transparent",
            fontSize: "inherit",
          }}
          PreTag="div"
        >
          {value}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};

const ReactMarkdownAny = ReactMarkdown as any;
const CodeBlockAny = CodeBlock as any;

export function ChatLogsDashboard({ initialGuestSessions, initialUserSessions }: ChatLogsDashboardProps) {
  // 1. Local state untuk data sesi agar bisa dimanipulasi setelah delete
  const [guestSessions, setGuestSessions] = React.useState<GuestSession[]>(initialGuestSessions);
  const [userSessions, setUserSessions] = React.useState<UserSession[]>(initialUserSessions);

  // 2. Tab Aktif & Selected Session dengan SessionStorage Persistence
  const [activeTab, setActiveTab] = React.useState<'guest' | 'user'>(() => {
    if (typeof window !== 'undefined') {
      return (sessionStorage.getItem('admin_chat_active_tab') as 'guest' | 'user') || 'guest';
    }
    return 'guest';
  });

  const [selectedSessionId, setSelectedSessionId] = React.useState<string>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('admin_chat_selected_session_id') || '';
    }
    return '';
  });

  // State untuk pencarian
  const [searchQuery, setSearchQuery] = React.useState<string>('');

  // State untuk melacak item yang dicentang
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

  // State untuk manajemen modal konfirmasi delete
  const [openAlert, setOpenAlert] = React.useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = React.useState<'bulk' | 'single'>('bulk');
  const [singleDeleteId, setSingleDeleteId] = React.useState<string>('');
  const [isDeleting, setIsDeleting] = React.useState<boolean>(false);

  // Simpan tab aktif ke sessionStorage
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('admin_chat_active_tab', activeTab);
    }
  }, [activeTab]);

  // Simpan sesi aktif ke sessionStorage
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      if (selectedSessionId) {
        sessionStorage.setItem('admin_chat_selected_session_id', selectedSessionId);
      } else {
        sessionStorage.removeItem('admin_chat_selected_session_id');
      }
    }
  }, [selectedSessionId]);

  // Kosongkan centang checkbox ketika berpindah tab
  React.useEffect(() => {
    setSelectedIds([]);
  }, [activeTab]);

  // Sinkronisasi data jika props berubah (opsional, untuk mencegah stale data)
  React.useEffect(() => {
    setGuestSessions(initialGuestSessions);
  }, [initialGuestSessions]);

  React.useEffect(() => {
    setUserSessions(initialUserSessions);
  }, [initialUserSessions]);

  const currentSessions = activeTab === 'guest' ? guestSessions : userSessions;

  // Cek apakah sesi terpilih masih ada di list
  React.useEffect(() => {
    if (selectedSessionId && !currentSessions.some(s => s.sessionId === selectedSessionId)) {
      setSelectedSessionId('');
    }
  }, [activeTab, guestSessions, userSessions, selectedSessionId, currentSessions]);

  // Filter pencarian
  const filteredSessions = currentSessions.filter((session) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    const matchesSessionId = session.sessionId.toLowerCase().includes(query);
    const matchesMessage = session.messages.some(m => m.content.toLowerCase().includes(query));

    if (activeTab === 'user') {
      const userSession = session as UserSession;
      const matchesName = userSession.user.name.toLowerCase().includes(query);
      const matchesEmail = userSession.user.email.toLowerCase().includes(query);
      return matchesSessionId || matchesMessage || matchesName || matchesEmail;
    }

    return matchesSessionId || matchesMessage;
  });

  const selectedSession = currentSessions.find(s => s.sessionId === selectedSessionId);

  // Helper untuk checkbox
  const handleSelectRow = (sessionId: string, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, sessionId]);
    } else {
      setSelectedIds(prev => prev.filter(id => id !== sessionId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredSessions.map(s => s.sessionId));
    } else {
      setSelectedIds([]);
    }
  };

  const isAllSelected = filteredSessions.length > 0 && selectedIds.length === filteredSessions.length;

  // Aksi Trigger Delete
  const triggerBulkDelete = () => {
    if (selectedIds.length === 0) return;
    setDeleteTarget('bulk');
    setOpenAlert(true);
  };

  const triggerSingleDelete = (sessionId: string) => {
    setDeleteTarget('single');
    setSingleDeleteId(sessionId);
    setOpenAlert(true);
  };

  const handleDeleteConfirm = async () => {
    const idsToDelete = deleteTarget === 'single' ? [singleDeleteId] : selectedIds;
    if (idsToDelete.length === 0) return;

    setIsDeleting(true);
    try {
      const response = await fetch('/api/admin/delete-chats', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sessionIds: idsToDelete }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Gagal menghapus data chat.');
      }

      // Berhasil dihapus ke D1: Update state lokal
      setGuestSessions(prev => prev.filter(s => !idsToDelete.includes(s.sessionId)));
      setUserSessions(prev => prev.filter(s => !idsToDelete.includes(s.sessionId)));

      // Tutup panel chat jika sesi yang sedang dibuka dihapus
      if (idsToDelete.includes(selectedSessionId)) {
        setSelectedSessionId('');
      }

      // Bersihkan list pilihan
      setSelectedIds(prev => prev.filter(id => !idsToDelete.includes(id)));

      toast.success(`${idsToDelete.length} sesi chat berhasil dihapus secara permanen.`);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Terjadi kesalahan saat menghapus chat.');
    } finally {
      setIsDeleting(false);
      setOpenAlert(false);
      setSingleDeleteId('');
    }
  };

  // Helper formatting jam & tanggal
  const formatTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr + 'Z');
      if (isNaN(date.getTime())) {
        return dateStr;
      }

      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const day = date.getDate();
      const month = months[date.getMonth()];

      return `${hours}:${minutes} WIB, ${day} ${month}`;
    } catch (e) {
      return dateStr;
    }
  };

  const formatSessionLabel = (id: string) => {
    if (id.length > 8) {
      return `Sesi ...${id.slice(-8)}`;
    }
    return `Sesi ${id}`;
  };

  // Helper untuk menyalin isi pesan
  const handleCopyMessage = async (content: string, id: number) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Isi pesan berhasil disalin!");
    } catch (err) {
      toast.error("Gagal menyalin pesan.");
    }
  };

  return (
    <>
      {/* Toast Notification Container */}
      <Toaster />

      {/* MODAL ALERTLOG DIALOG CONFIRMATION */}
      <AlertDialog open={openAlert} onOpenChange={setOpenAlert}>
        <AlertDialogContent className="max-w-110 rounded-2xl border bg-background p-6 shadow-xl animate-in fade-in-50">
          <AlertDialogHeader className="flex flex-col gap-2">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive sm:mx-0">
              <AlertTriangle className="size-6" />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-foreground mt-2">
              {deleteTarget === 'single' ? "Hapus Sesi Chat?" : "Hapus Sesi Chat Terpilih?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              {deleteTarget === 'single'
                ? "Apakah Anda yakin ingin menghapus sesi percakapan ini secara permanen dari database D1? Tindakan ini tidak dapat diurungkan."
                : `Apakah Anda yakin ingin menghapus secara permanen ${selectedIds.length} sesi percakapan yang terpilih dari database D1? Tindakan ini tidak dapat diurungkan.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-3 mt-4">
            <AlertDialogCancel disabled={isDeleting} className="w-full sm:w-auto rounded-xl">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDeleteConfirm();
              }}
              disabled={isDeleting}
              className="w-full sm:w-auto bg-destructive hover:bg-destructive/90 text-white rounded-xl"
            >
              {isDeleting ? "Menghapus..." : "Ya, Hapus Permanen"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-7rem)] min-h-150 text-foreground">

        {/* Sidebar List: Tampil di mobile JIKA TIDAK ADA chat terpilih. Selalu tampil di Desktop. */}
        <div className={`lg:col-span-5 xl:col-span-4 flex flex-col space-y-4 h-full lg:border-r border-border/60 pr-0 lg:pr-6 min-h-0 ${selectedSession ? 'hidden lg:flex' : 'flex'}`}>

          {/* Title & Description */}
          <div className="space-y-1 py-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Riwayat Chat AI
            </h1>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Pantau dan baca seluruh percakapan pengunjung dengan asisten AI Anda.
            </p>
          </div>

          {/* Tab Controls */}
          <div className="flex bg-muted/80 p-1.5 rounded-xl border border-border/30">
            <button
              onClick={() => setActiveTab('guest')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${activeTab === 'guest'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
                }`}
            >
              <UserIcon className="size-3.5" />
              Chat Guest ({guestSessions.length})
            </button>
            <button
              onClick={() => setActiveTab('user')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${activeTab === 'user'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
                }`}
            >
              <Bot className="size-3.5" />
              User Terdaftar ({userSessions.length})
            </button>
          </div>

          {/* Pencarian */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/60" />
            <input
              type="text"
              placeholder="Cari sesi, nama, email, atau pesan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-muted/40 hover:bg-muted/60 focus:bg-background border border-border/50 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none rounded-xl text-sm transition-all text-foreground"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Bulk Actions Toolbar */}
          {filteredSessions.length > 0 && (
            <div className="flex items-center justify-between p-3 bg-muted/30 border border-border/40 rounded-xl">
              <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-muted-foreground select-none">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={handleSelectAll}
                  className="rounded border-border/80"
                />
                <span>Pilih Semua ({filteredSessions.length})</span>
              </label>

              {selectedIds.length > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={triggerBulkDelete}
                  className="h-8 gap-1.5 px-3 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center bg-red-600 hover:bg-red-500 text-white cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  Hapus ({selectedIds.length})
                </Button>
              )}
            </div>
          )}

          {/* Sessions List */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin max-h-[calc(100vh-24rem)] lg:max-h-none">
            {filteredSessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground bg-muted/10 rounded-2xl border border-dashed border-border/60">
                <MessageSquare className="size-10 mb-3 opacity-40 text-muted-foreground" />
                <h5 className="font-semibold text-sm text-foreground">Tidak Ada Hasil</h5>
                <p className="text-xs max-w-50 mt-1">
                  {searchQuery ? "Ubah kata kunci pencarian Anda." : "Belum ada riwayat chat di tab ini."}
                </p>
              </div>
            ) : (
              filteredSessions.map((session) => {
                const isSelected = session.sessionId === selectedSessionId;
                const lastMsg = session.messages[session.messages.length - 1];
                const isChecked = selectedIds.includes(session.sessionId);

                return (
                  <div
                    key={session.sessionId}
                    className={`flex items-center gap-3 w-full p-3.5 rounded-xl border transition-all relative group/card ${isSelected
                      ? 'bg-primary/5 border-primary/40 text-foreground shadow-xs'
                      : 'bg-card hover:bg-muted/40 border-border/60'
                      }`}
                  >
                    {/* Checkbox */}
                    <div className="shrink-0 flex items-center justify-center z-10">
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={(checked) => handleSelectRow(session.sessionId, !!checked)}
                        className="rounded border-border/80"
                      />
                    </div>

                    {/* Clickable Area for Sesi Detail */}
                    <div
                      onClick={() => setSelectedSessionId(session.sessionId)}
                      className="flex-1 flex items-start gap-3 cursor-pointer min-w-0"
                    >
                      {activeTab === 'user' ? (
                        <img
                          src={(session as UserSession).user.avatar}
                          alt={(session as UserSession).user.name}
                          className="size-9.5 rounded-full shrink-0 object-cover border border-border/40"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://github.com/identicons/default.png';
                          }}
                        />
                      ) : (
                        <div className={`size-9.5 rounded-full shrink-0 flex items-center justify-center border ${isSelected
                          ? 'bg-primary/20 border-primary/30 text-primary'
                          : 'bg-muted border-border/40 text-muted-foreground'
                          }`}>
                          <UserIcon className="size-4.5" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="font-semibold text-sm text-foreground truncate group-hover/card:text-primary transition-colors">
                            {activeTab === 'user'
                              ? (session as UserSession).user.name
                              : formatSessionLabel(session.sessionId)}
                          </span>
                          <span className="text-[10px] text-muted-foreground/80 shrink-0 flex items-center gap-0.5 font-medium">
                            <Calendar className="size-2.5" />
                            {formatTime(session.lastActive).split(' WIB,')[0]}
                          </span>
                        </div>

                        {activeTab === 'user' && (
                          <p className="text-[11px] text-muted-foreground/70 truncate -mt-1 mb-1 font-medium">
                            {(session as UserSession).user.email}
                          </p>
                        )}

                        <p className="text-xs text-muted-foreground/90 truncate pr-4">
                          {lastMsg ? lastMsg.content : 'Belum ada pesan'}
                        </p>
                      </div>

                      <ChevronRight className="size-4 text-muted-foreground/60 group-hover/card:translate-x-0.5 transition-transform self-center shrink-0" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Detail Chat: Tampil di mobile JIKA ADA chat terpilih. Selalu tampil di Desktop. */}
        <div className={`lg:col-span-7 xl:col-span-8 flex flex-col h-full bg-card/40 rounded-2xl border border-border/60 overflow-hidden shadow-xs ${selectedSession ? 'flex' : 'hidden lg:flex'}`}>
          {selectedSession ? (
            <>
              {/* Header Detail Sesi */}
              <div className="px-6 py-4.5 border-b border-border/60 bg-muted/20 flex items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-3.5 min-w-0">
                  {activeTab === 'user' ? (
                    <>
                      <img
                        src={(selectedSession as UserSession).user.avatar}
                        alt={(selectedSession as UserSession).user.name}
                        className="size-11 rounded-full object-cover border border-border/50"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-foreground truncate">
                          {(selectedSession as UserSession).user.name}
                        </h4>
                        <p className="text-xs text-muted-foreground truncate">
                          {(selectedSession as UserSession).user.email}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="size-11 rounded-full flex items-center justify-center bg-muted border border-border/50 text-muted-foreground">
                        <UserIcon className="size-5.5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-foreground truncate">
                          {formatSessionLabel(selectedSession.sessionId)}
                        </h4>
                        <p className="text-[10px] text-muted-foreground truncate max-w-50 sm:max-w-[320px] font-mono">
                          ID: {selectedSession.sessionId}
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {/* Header Actions */}
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-flex text-xs bg-muted/80 border border-border/30 px-3 py-1 rounded-full text-muted-foreground font-semibold">
                    {selectedSession.messages.length} Pesan
                  </span>

                  {/* Trash Button for Single Delete */}
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => triggerSingleDelete(selectedSession.sessionId)}
                    title="Hapus sesi chat ini"
                    className="size-8.5 rounded-lg border border-border/80 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600 text-muted-foreground/80 cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </Button>

                  {/* Close Button X (Juga berfungsi sebagai tombol 'Back' di Mobile) */}
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setSelectedSessionId('')}
                    title="Tutup Detail"
                    className="size-8.5 rounded-lg border border-border/80 text-muted-foreground/80 cursor-pointer hover:bg-muted"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </div>

              {/* Bubble Chat Area */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 bg-muted/5 scrollbar-thin min-h-0">
                <div className="max-w-3xl mx-auto w-full space-y-6">
                  {selectedSession.messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex w-full group/msg ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        {isUser ? (
                          /* USER MESSAGE: Modern clean rounded bubble on the right with muted styling to match ChatMessage.tsx */
                          <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-3 shadow-xs bg-muted/60 dark:bg-muted/30 text-foreground/90 rounded-tr-none">
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                            {/* Message Actions & Time Indicator */}
                            <div className="flex items-center justify-end gap-2 mt-2">
                              <button
                                onClick={() => handleCopyMessage(msg.content, msg.id)}
                                title="Salin isi pesan"
                                className="size-6 rounded-md flex items-center justify-center opacity-0 group-hover/msg:opacity-100 transition-opacity cursor-pointer border border-border/60 hover:bg-muted text-muted-foreground/80 hover:text-foreground"
                              >
                                <Copy className="size-3" />
                              </button>
                              <span className="block text-[9px] font-medium text-muted-foreground/70">
                                {formatTime(msg.createdAt)}
                              </span>
                            </div>
                          </div>
                        ) : (
                          /* AI MESSAGE: Gemini/ChatGPT flat layout, no bubble, full-width, divider on bottom */
                          <div className="w-full text-foreground/95 py-2">
                            <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-pre:my-0 prose-code:font-mono">
                              <ReactMarkdownAny
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  p: ({ node, ...props }: any) => (
                                    <p className="mb-3.5 last:mb-0 leading-relaxed text-sm text-foreground/95" {...props} />
                                  ),
                                  ul: ({ node, ...props }: any) => (
                                    <ul className="list-disc pl-5 mb-3.5 space-y-1 text-sm text-foreground/95" {...props} />
                                  ),
                                  ol: ({ node, ...props }: any) => (
                                    <ol className="list-decimal pl-5 mb-3.5 space-y-1 text-sm text-foreground/95" {...props} />
                                  ),
                                  li: ({ node, ...props }: any) => (
                                    <li className="leading-relaxed text-sm" {...props} />
                                  ),
                                  h1: ({ node, ...props }: any) => (
                                    <h1 className="text-lg font-bold text-foreground mt-4 mb-2 first:mt-0" {...props} />
                                  ),
                                  h2: ({ node, ...props }: any) => (
                                    <h2 className="text-base font-bold text-foreground mt-3.5 mb-2 first:mt-0" {...props} />
                                  ),
                                  h3: ({ node, ...props }: any) => (
                                    <h3 className="text-sm font-bold text-foreground mt-3 mb-1.5 first:mt-0" {...props} />
                                  ),
                                  table: ({ node, ...props }: any) => (
                                    <div className="w-full overflow-x-auto my-3 rounded-xl border border-border/50 shadow-xs bg-card">
                                      <table className="w-full border-collapse text-xs text-left text-foreground/95" {...props} />
                                    </div>
                                  ),
                                  thead: ({ node, ...props }: any) => (
                                    <thead className="bg-muted text-xs font-semibold uppercase text-muted-foreground border-b border-border/50" {...props} />
                                  ),
                                  tbody: ({ node, ...props }: any) => (
                                    <tbody className="divide-y divide-border/30" {...props} />
                                  ),
                                  tr: ({ node, ...props }: any) => (
                                    <tr className="hover:bg-muted/10 even:bg-muted/5 transition-colors" {...props} />
                                  ),
                                  th: ({ node, ...props }: any) => (
                                    <th className="px-4 py-2 border-r border-border/30 last:border-0" {...props} />
                                  ),
                                  td: ({ node, ...props }: any) => (
                                    <td className="px-4 py-2 border-r border-border/30 last:border-0 align-top" {...props} />
                                  ),
                                  blockquote: ({ node, ...props }: any) => (
                                    <blockquote className="border-l-4 border-primary/40 pl-4 italic text-muted-foreground my-3" {...props} />
                                  ),
                                  hr: ({ node, ...props }: any) => (
                                    <hr className="my-4 border-t border-border/40" {...props} />
                                  ),
                                  strong: ({ node, ...props }: any) => (
                                    <strong className="font-bold text-foreground" {...props} />
                                  ),
                                  code: ({ node, className, children, ...props }: any) => {
                                    const match = /language-(\w+)/.exec(className || '');
                                    const language = match ? match[1] : '';
                                    const codeValue = String(children).replace(/\n$/, '');

                                    if (match) {
                                      return <CodeBlockAny language={language} value={codeValue} />;
                                    }

                                    return (
                                      <code className="bg-muted dark:bg-muted/70 px-1.5 py-0.5 rounded font-mono text-[12.5px] text-foreground border border-border/30 font-medium" {...props}>
                                        {children}
                                      </code>
                                    );
                                  },
                                }}
                              >
                                {msg.content}
                              </ReactMarkdownAny>
                            </div>

                            {/* Message Actions & Time Indicator */}
                            <div className="flex items-center gap-2 mt-2 justify-start border-b border-border/30 pb-4 last:border-0 last:pb-0">
                              <button
                                onClick={() => handleCopyMessage(msg.content, msg.id)}
                                title="Salin isi pesan"
                                className="size-6 rounded-md flex items-center justify-center opacity-0 group-hover/msg:opacity-100 transition-opacity cursor-pointer border border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground"
                              >
                                <Copy className="size-3" />
                              </button>
                              <span className="block text-[9px] font-medium text-muted-foreground/70">
                                {formatTime(msg.createdAt)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground p-8 bg-muted/5">
              <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4 border border-border/30">
                <MessageSquare className="size-8 opacity-40 text-muted-foreground animate-pulse" />
              </div>
              <h3 className="font-bold text-lg text-foreground mb-1">Pilih Sesi Chat</h3>
              <p className="text-sm max-w-sm text-muted-foreground mt-1.5 leading-relaxed">
                Silakan pilih salah satu sesi percakapan dari daftar di sebelah kiri untuk melihat log chat lengkap, melakukan salinan teks, atau menghapus riwayat chat.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
