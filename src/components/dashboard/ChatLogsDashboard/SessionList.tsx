import * as React from 'react';
import { Bot, User as UserIcon, Calendar, ChevronRight, Trash2, X, Search, MessageSquare } from 'lucide-react';
import { Checkbox } from '../../ui/checkbox';
import { Button } from '../../ui/button';
import type { GuestSession, UserSession } from './types';

interface SessionListProps {
  guestSessions: GuestSession[];
  userSessions: UserSession[];
  activeTab: 'guest' | 'user';
  setActiveTab: (tab: 'guest' | 'user') => void;
  selectedSessionId: string;
  setSelectedSessionId: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  filteredSessions: any[];
  isAllSelected: boolean;
  handleSelectAll: (checked: boolean) => void;
  handleSelectRow: (sessionId: string, checked: boolean) => void;
  triggerBulkDelete: () => void;
  formatTime: (dateStr: string) => string;
  formatSessionLabel: (id: string) => string;
}

export function SessionList({
  guestSessions,
  userSessions,
  activeTab,
  setActiveTab,
  selectedSessionId,
  setSelectedSessionId,
  searchQuery,
  setSearchQuery,
  selectedIds,
  filteredSessions,
  isAllSelected,
  handleSelectAll,
  handleSelectRow,
  triggerBulkDelete,
  formatTime,
  formatSessionLabel,
}: SessionListProps) {
  const isSelectedAny = !!selectedSessionId;

  return (
    <div className={`lg:col-span-5 xl:col-span-4 flex flex-col space-y-4 h-full lg:border-r border-border/60 pr-0 lg:pr-6 min-h-0 ${isSelectedAny ? 'hidden lg:flex' : 'flex'}`}>
      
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
  );
}
