import * as React from 'react';
import { User as UserIcon, MessageSquare, Trash2, X, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button } from '../../ui/button';
import type { GuestSession, UserSession } from './types';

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

interface SessionDetailProps {
  selectedSession: GuestSession | UserSession | undefined;
  activeTab: 'guest' | 'user';
  selectedSessionId: string;
  setSelectedSessionId: (id: string) => void;
  triggerSingleDelete: (sessionId: string) => void;
  formatSessionLabel: (id: string) => string;
  formatTime: (dateStr: string) => string;
  handleCopyMessage: (content: string, id: number) => void;
}

export function SessionDetail({
  selectedSession,
  activeTab,
  selectedSessionId,
  setSelectedSessionId,
  triggerSingleDelete,
  formatSessionLabel,
  formatTime,
  handleCopyMessage,
}: SessionDetailProps) {
  return (
    <div className={
      selectedSession
        ? "fixed inset-0 z-50 bg-background flex flex-col w-full h-full p-0 m-0 rounded-none border-none animate-in fade-in duration-200 lg:relative lg:inset-auto lg:z-0 lg:col-span-7 xl:col-span-8 lg:bg-card/40 lg:rounded-2xl lg:border lg:border-border/60 lg:shadow-xs lg:flex overflow-hidden"
        : "hidden lg:col-span-7 xl:col-span-8 lg:flex flex-col h-full bg-card/40 rounded-2xl border border-border/60 overflow-hidden shadow-xs"
    }>
      {selectedSession ? (
        <>
          {/* Header Detail Sesi */}
          <div className="px-6 py-3 border-b border-border/60 bg-muted/20 flex items-center justify-between gap-4 shrink-0">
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
            <div className="max-w-3xl px-3 sm:px-0 mx-auto w-full space-y-6">
              {selectedSession.messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex w-full group/msg ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {isUser ? (
                      /* USER MESSAGE: Modern clean rounded bubble on the right with muted styling */
                      <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-3 shadow-xs bg-muted/60 dark:bg-muted/30 text-foreground/90 rounded-tr-none">
                        <p className="text-[17px] sm:text-base leading-relaxed whitespace-pre-wrap">{msg.content}</p>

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
                                <p className="mb-3.5 last:mb-0 leading-relaxed text-[15.5px] sm:text-base text-foreground/95" {...props} />
                              ),
                              ul: ({ node, ...props }: any) => (
                                <ul className="list-disc pl-5 mb-3.5 space-y-1 text-[15.5px] sm:text-base text-foreground/95" {...props} />
                              ),
                              ol: ({ node, ...props }: any) => (
                                <ol className="list-decimal pl-5 mb-3.5 space-y-1 text-[15.5px] sm:text-base text-foreground/95" {...props} />
                              ),
                              li: ({ node, ...props }: any) => (
                                <li className="leading-relaxed text-[15.5px] sm:text-base text-foreground/95" {...props} />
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
                                  <code className="bg-muted dark:bg-muted/70 px-1.5 py-0.5 rounded font-mono text-[13.5px] text-foreground border border-border/30 font-medium" {...props}>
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
        <div className="flex-grow flex flex-col items-center justify-center h-full p-8 text-center bg-card/10 animate-in fade-in duration-300">
          <div className="size-16 rounded-2xl bg-muted/20 border border-border/30 flex items-center justify-center text-muted-foreground/60 mb-4 animate-in fade-in zoom-in duration-300">
            <MessageSquare className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-bold text-sm text-foreground mb-1">Belum Ada Sesi Terpilih</h3>
          <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
            Silakan pilih salah satu sesi percakapan dari daftar di sebelah kiri untuk melihat log chat lengkap, melakukan salinan teks, atau menghapus riwayat chat.
          </p>
        </div>
      )}
    </div>
  );
}
