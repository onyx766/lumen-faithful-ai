import { motion } from "motion/react";
import { Loader2, Copy, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScriptureCard } from "./ScriptureCard";
import { useState } from "react";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content?: string;
  timestamp?: number;
  sources?: {
    filename: string;
    page: number;
    score: number;
  }[];
  scripture?: {
    reference: string;
    text: string;
    translation?: string;
    explanation?: string;
  };
}

function formatTime(timestamp?: number) {
  const date = timestamp ? new Date(timestamp) : new Date();
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatScore(score: number) {
  const pct = score <= 1 ? Math.round(score * 100) : Math.round(score);
  return `${pct}%`;
}

function stripReferencesFooter(text: string): string {
  // Matches "References:" (or "Reference(s):") at the end of the text,
  // optionally followed by list items like "[1] filename..." or trailing whitespace.
  const regex = /(\r?\n)*\s*(References|Reference\(s\)):?(\s*(\r?\n\s*\[\d+\].*)*|\s*)$/i;
  return text.replace(regex, "");
}

function renderFormattedContent(text: string, isUser: boolean) {
  const cleanedText = isUser ? text : stripReferencesFooter(text);
  return cleanedText.split("\n").map((line, i) => {
    const trimmed = line.trim();
    
    // Check if the line represents a stopped generation event
    if (trimmed === "Generation stopped by user.") {
      return (
        <div key={i} className="mt-1 select-none">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground/60 italic font-medium bg-muted/40 dark:bg-muted/10 px-2.5 py-1 rounded-xl border border-border/10">
            <span className="size-1.5 rounded-full bg-red-400/60 dark:bg-red-500/50 animate-pulse shrink-0" />
            Generation stopped by user
          </span>
        </div>
      );
    }

    // Convert literal markdown hyphens (e.g. ---) to a sleek horizontal line
    if (/^-{3,}$/.test(trimmed)) {
      return <hr key={i} className="my-4 border-t border-border/20 w-full" />;
    }

    // Convert empty newlines to perfectly balanced compact spacing
    if (trimmed === "") {
      return <div key={i} className="h-3 select-none" />;
    }

    const parts = line.split(/(\*\*.*?\*\*)/g);
    const content = parts.map((part, j) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={j} className={cn("font-bold", !isUser && "text-foreground font-semibold")}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
    return (
      <div key={i} className="min-h-[1.5rem] last:min-h-0">
        {content}
      </div>
    );
  });
}

export function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);

  // Filter sources to only show those that are explicitly referenced as citations in the text
  const citedSources =
    message.sources?.filter((_, idx) => {
      if (!message.content) return false;
      return message.content.includes(`[${idx + 1}]`);
    }) || [];

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn("flex w-full group", isUser ? "justify-end" : "justify-start")}
    >
      <div className={cn("flex gap-3 max-w-[88%] sm:max-w-[78%]", isUser && "flex-row-reverse")}>
        {!isUser && (
          <div className="size-8 rounded-full bg-navy-gradient grid place-items-center shrink-0 mt-0.5">
            <span className="font-serif text-gold text-sm leading-none">✦</span>
          </div>
        )}

        <div className={cn("min-w-0 space-y-2", isUser && "text-right")}>
          {!isUser && !message.content && !message.scripture ? (
            <div className="flex items-center gap-2 text-muted-foreground text-[15px] font-medium pl-1 animate-pulse h-8">
              <Loader2 className="size-4 animate-spin text-gold shrink-0" />
              <span>Thinking...</span>
            </div>
          ) : (
            <>
              {message.content && (
                <div className="relative">
                  <div
                    className={cn(
                      "inline-block text-[15px] leading-relaxed text-left",
                      isUser
                        ? "bg-primary text-primary-foreground px-4 py-2.5 rounded-2xl rounded-tr-sm shadow-elegant"
                        : "text-foreground w-full"
                    )}
                  >
                    {renderFormattedContent(message.content, isUser)}

                    {/* Collapsible Sources list (assistant messages only) */}
                    {!isUser && citedSources.length > 0 && (
                      <div className="mt-3.5 pt-3 border-t border-border/30 text-left select-none space-y-2">
                        <button
                          onClick={() => setSourcesOpen(!sourcesOpen)}
                          className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-muted-foreground/75 hover:text-foreground transition-all cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
                        >
                          <span>Sources & Citations ({citedSources.length})</span>
                          <ChevronDown
                            className={cn(
                              "size-3 text-muted-foreground transition-transform duration-300 ease-out",
                              sourcesOpen ? "rotate-180 text-foreground" : ""
                            )}
                          />
                        </button>
                        {sourcesOpen && (
                          <ul className="space-y-1.5 text-xs text-muted-foreground/90 font-sans animate-in fade-in slide-in-from-top-1 duration-200">
                            {citedSources.map((src, idx) => {
                              // Find original 1-based index to match badge number in text
                              const originalIdx = message.sources ? message.sources.indexOf(src) : idx;
                              return (
                                <li key={idx} className="flex items-center gap-1.5 leading-relaxed">
                                  <span className="font-bold text-gold font-mono text-[9px] bg-muted px-1.5 py-0.5 rounded border border-border/50 shrink-0">
                                    [{originalIdx + 1}]
                                  </span>
                                  <span className="font-semibold text-foreground/90 truncate max-w-[160px] sm:max-w-[280px]">
                                    {src.filename}
                                  </span>
                                  <span className="text-muted-foreground/60 shrink-0 text-[11px]">(page {src.page})</span>
                                  <span className="text-muted-foreground/30 shrink-0 select-none">·</span>
                                  <span className="text-green-500 dark:text-green-400 font-semibold shrink-0 text-[11px]">
                                    {formatScore(src.score)} relevant
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Timestamp & Copy Action */}
                  <div
                    className={cn(
                      "flex items-center gap-1.5 mt-1 px-1 select-none text-[10px] text-muted-foreground/75",
                      isUser ? "justify-end" : "justify-start"
                    )}
                  >
                    <time className="font-mono text-[10px] text-muted-foreground/85">
                      {formatTime(message.timestamp)}
                    </time>
                    <span className="text-muted-foreground/30 select-none">·</span>
                    <button
                      onClick={handleCopy}
                      className="text-muted-foreground/50 hover:text-foreground transition-colors p-0.5 rounded cursor-pointer shrink-0"
                      aria-label="Copy message"
                    >
                      {copied ? (
                        <Check className="size-3 text-green-500 dark:text-green-400 animate-in fade-in zoom-in-50 duration-200" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                    </button>
                  </div>
                </div>
              )}
              {message.scripture && (
                <ScriptureCard
                  reference={message.scripture.reference}
                  translation={message.scripture.translation}
                  text={message.scripture.text}
                  explanation={message.scripture.explanation}
                />
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex items-center gap-3 animate-pulse">
      <div className="size-8 rounded-full bg-navy-gradient grid place-items-center shrink-0">
        <span className="font-serif text-gold text-sm leading-none">✦</span>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground text-[15px] font-medium pl-1">
        <Loader2 className="size-4 animate-spin text-gold shrink-0" />
        <span>Thinking...</span>
      </div>
    </div>
  );
}
