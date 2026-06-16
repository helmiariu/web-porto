import * as React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Toaster } from '../../ui/sonner';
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
} from '../../ui/alert-dialog';

import { SessionList } from './SessionList';
import { SessionDetail } from './SessionDetail';
import type { GuestSession, UserSession } from './types';

interface ChatLogsDashboardProps {
  initialGuestSessions: GuestSession[];
  initialUserSessions: UserSession[];
}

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
        
        {/* Sidebar List */}
        <SessionList
          guestSessions={guestSessions}
          userSessions={userSessions}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedSessionId={selectedSessionId}
          setSelectedSessionId={setSelectedSessionId}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds}
          filteredSessions={filteredSessions}
          isAllSelected={isAllSelected}
          handleSelectAll={handleSelectAll}
          handleSelectRow={handleSelectRow}
          triggerBulkDelete={triggerBulkDelete}
          formatTime={formatTime}
          formatSessionLabel={formatSessionLabel}
        />

        {/* Detail Chat */}
        <SessionDetail
          selectedSession={selectedSession}
          activeTab={activeTab}
          selectedSessionId={selectedSessionId}
          setSelectedSessionId={setSelectedSessionId}
          triggerSingleDelete={triggerSingleDelete}
          formatSessionLabel={formatSessionLabel}
          formatTime={formatTime}
          handleCopyMessage={handleCopyMessage}
        />

      </div>
    </>
  );
}
