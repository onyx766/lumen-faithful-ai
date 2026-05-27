import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { ScriptureCard } from "./ScriptureCard";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content?: string;
  scripture?: {
    reference: string;
    text: string;
    translation?: string;
    explanation?: string;
  };
}

export function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div className={cn("flex gap-3 max-w-[88%] sm:max-w-[78%]", isUser && "flex-row-reverse")}>
        {!isUser && (
          <div className="size-8 rounded-full bg-navy-gradient grid place-items-center shrink-0 mt-0.5">
            <span className="font-serif text-gold text-sm leading-none">✦</span>
          </div>
        )}

        <div className={cn("min-w-0 space-y-2", isUser && "text-right")}>
          {message.content && (
            <div
              className={cn(
                "inline-block text-[15px] leading-relaxed",
                isUser
                  ? "bg-primary text-primary-foreground px-4 py-2.5 rounded-2xl rounded-tr-sm shadow-elegant"
                  : "text-foreground"
              )}
            >
              {message.content}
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
        </div>
      </div>
    </motion.div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex items-center gap-3">
      <div className="size-8 rounded-full bg-navy-gradient grid place-items-center shrink-0">
        <span className="font-serif text-gold text-sm leading-none">✦</span>
      </div>
      <div className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl rounded-tl-sm bg-muted">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1.5 rounded-full bg-muted-foreground typing-dot"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
