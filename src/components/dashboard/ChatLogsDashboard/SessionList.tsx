import * as React from 'react';
import { Bot, User as UserIcon, Calendar, ChevronRight, Trash2, X, Search, MessageSquare } from 'lucide-react';
import { Checkbox } from '../../ui/checkbox';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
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
    <Card className={`-mt-4 sm:mt-0 lg:col-span-5 xl:col-span-4 flex flex-col h-full bg-transparent sm:bg-card/40 border-0 sm:border border-border/60 rounded-none sm:rounded-2xl overflow-hidden shadow-none sm:shadow-xs pt-0 sm:pt-0 ${isSelectedAny ? 'hidden lg:flex' : 'flex'}`}>
      <CardHeader className="px-0.5 sm:p-5 sm:mt-0 pb-0 sm:pb-0 bg-muted/5 sm:bg-muted/10 shrink-0 space-y-2">
        {/* Title & Description */}
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-md font-bold text-foreground">
            Riwayat Chat AI
          </CardTitle>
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

        {/* Search */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari sesi, nama, email, atau pesan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8.5 w-full rounded-lg border border-border bg-background pl-8 pr-7 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          {selectedIds.length > 0 && (
            <button
              onClick={triggerBulkDelete}
              className="h-8.5 px-3 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 animate-in fade-in-30 slide-in-from-right-2"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus ({selectedIds.length})</span>
            </button>
          )}
        </div>

        {/* Checkbox select all */}
        {filteredSessions.length > 0 && selectedIds.length > 0 && (
          <div className="flex items-center gap-2 px-2 py-1 bg-muted/20 border border-border/40 rounded-lg text-xs animate-in fade-in slide-in-from-top-1 duration-200">
            <Checkbox
              id="select-all"
              checked={isAllSelected}
              onCheckedChange={(checked) => handleSelectAll(!!checked)}
              className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
            />
            <label htmlFor="select-all" className="font-semibold text-muted-foreground cursor-pointer select-none">
              Pilih Semua Sesi Ini
            </label>
          </div>
        )}
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto px-0 sm:px-5 space-y-3 bg-transparent sm:bg-card/10 scrollbar-thin">
        <div className="space-y-2 scrollbar-none pb-4 sm:pb-0">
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
                  onClick={() => setSelectedSessionId(session.sessionId)}
                  className={` group flex items-start gap-3 w-full p-3 rounded-xl border transition-all relative cursor-pointer ${isSelected
                    ? 'bg-primary/5 border-primary shadow-xs'
                    : 'bg-muted/50 sm:bg-muted/10 border-border/40 hover:bg-muted/30 hover:border-border/80'
                    }`}
                >
                  {/* Checkbox */}
                  <div
                    className="mt-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={(checked) => handleSelectRow(session.sessionId, !!checked)}
                      className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                    />
                  </div>

                  {/* Sesi Detail Content */}
                  <div className="flex-1 flex items-start gap-3 min-w-0">
                    {activeTab === 'user' ? (
                      <img
                        src={(session as UserSession).user.avatar}
                        alt={(session as UserSession).user.name}
                        className="size-9 rounded-full shrink-0 object-cover border border-border/40"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://github.com/identicons/default.png';
                        }}
                      />
                    ) : (
                      <div className={`size-9 rounded-full shrink-0 flex items-center justify-center border ${isSelected
                        ? 'bg-primary/20 border-primary/30 text-primary'
                        : 'bg-muted border-border/40 text-muted-foreground'
                        }`}>
                        <UserIcon className="size-4" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="font-semibold text-xs text-foreground truncate group-hover:text-primary transition-colors">
                          {activeTab === 'user'
                            ? (session as UserSession).user.name
                            : formatSessionLabel(session.sessionId)}
                        </span>
                        <span className="text-[9px] text-muted-foreground/80 shrink-0 flex items-center gap-0.5 font-medium">
                          <Calendar className="size-2.5" />
                          {formatTime(session.lastActive).split(' WIB,')[0]}
                        </span>
                      </div>

                      {activeTab === 'user' && (
                        <p className="text-[10px] text-muted-foreground/70 truncate -mt-1 mb-1 font-medium">
                          {(session as UserSession).user.email}
                        </p>
                      )}

                      <p className="text-xs text-muted-foreground/90 truncate pr-4">
                        {lastMsg ? lastMsg.content : 'Belum ada pesan'}
                      </p>
                    </div>

                    <ChevronRight className="size-4 text-muted-foreground/60 group-hover:translate-x-0.5 transition-transform self-center shrink-0" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
