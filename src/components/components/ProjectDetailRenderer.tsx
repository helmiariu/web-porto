import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Check, Copy } from 'lucide-react';

interface ProjectDetailRendererProps {
  content: string;
}

export function ProjectDetailRenderer({ content }: ProjectDetailRendererProps) {
  return (
    <article className="prose prose-neutral dark:prose-invert max-w-none text-sm leading-relaxed prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-a:text-primary hover:prose-a:underline prose-strong:text-foreground">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : '';
            const codeString = String(children).replace(/\n$/, '');

            if (match) {
              return <CodeBlock language={language} value={codeString} {...props} />;
            }
            return (
              <code className={`${className} bg-muted px-1.5 py-0.5 rounded font-mono text-[13px] text-foreground`} {...props}>
                {children}
              </code>
            );
          },
          table({ children }) {
            return (
              <div className="overflow-x-auto my-4 border border-border/80 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  {children}
                </table>
              </div>
            );
          },
          thead({ children }) {
            return <thead className="bg-muted/50 border-b border-border font-bold text-foreground">{children}</thead>;
          },
          th({ children }) {
            return <th className="p-3 font-semibold">{children}</th>;
          },
          td({ children }) {
            return <td className="p-3 border-t border-border/40 text-muted-foreground">{children}</td>;
          },
          img({ src, alt }) {
            return (
              <div className="my-6 rounded-xl overflow-hidden border bg-muted shadow-sm max-w-full flex justify-center">
                <img src={src} alt={alt} className="max-h-120 object-contain rounded-xl" loading="lazy" />
              </div>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}

interface CodeBlockProps {
  language: string;
  value: string;
}

function CodeBlock({ language, value }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {}
  };

  return (
    <div className="relative group/code rounded-xl border border-border/50 overflow-hidden my-4 bg-zinc-900/50">
      {/* Code header bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/20 bg-muted/30 text-[10px] sm:text-xs font-mono text-muted-foreground">
        <span className="uppercase font-semibold tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer bg-background hover:bg-muted border border-border px-2 py-1 rounded-md"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-500" />
              <span className="text-emerald-500 text-[10px]">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span className="text-[10px]">Copy</span>
            </>
          )}
        </button>
      </div>
      
      {/* Code container */}
      <div className="text-xs overflow-x-auto scrollbar-thin">
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          PreTag="pre"
          customStyle={{
            margin: 0,
            padding: '1rem',
            background: 'transparent',
          }}
          codeTagProps={{
            style: {
              fontFamily: 'var(--font-mono, monospace)',
            }
          }}
        >
          {value}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
