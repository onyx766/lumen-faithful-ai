import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowDown } from "lucide-react";
import { PromptSuggestions } from "./PromptSuggestions";
import { ChatMessage, type Message, TypingIndicator } from "./ChatMessage";
import { Composer } from "./Composer";

const seed: Message[] = [
  { id: "u1", role: "user", content: "Explain John 3:16 in simple words." },
  {
    id: "a1",
    role: "assistant",
    content:
      "John 3:16 is the heart of the Gospel — the announcement that God's love is not an abstraction but a gift. Here is the verse, and a brief reflection underneath:",
    scripture: {
      reference: "John 3:16",
      translation: "ESV",
      text:
        "For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.",
      explanation:
        "Three movements quietly unfold: divine love (\"so loved\"), self-giving sacrifice (\"he gave\"), and an open invitation (\"whoever believes\"). The verse holds both the cost and the welcome of grace — eternal life is not earned, but received.",
    },
  },
];

export function ChatView({
  messages,
  onSend,
  thinking,
  generating,
  onStop,
}: {
  messages: Message[];
  onSend: (text: string) => void;
  thinking: boolean;
  generating: boolean;
  onStop: () => void;
}) {
  const [input, setInput] = useState("");
  const [showScrollButton, setShowScrollButton] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    
    // Only auto-scroll down if the user is already near the bottom (within 250px)
    // or if we just started thinking/generating a new response.
    const isNearBottom = distanceFromBottom < 250;
    const isNewRequest = thinking && messages[messages.length - 1]?.role !== "assistant";

    if (isNearBottom || isNewRequest) {
      const scrollBehavior = generating ? "auto" : "smooth";
      endRef.current?.scrollIntoView({ behavior: scrollBehavior, block: "end" });
    }
  }, [messages, thinking, generating]);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Only show if there is actually a scrollable element (content exceeds view height)
    const isScrollable = container.scrollHeight > container.clientHeight;
    if (!isScrollable) {
      setShowScrollButton(false);
      return;
    }

    // Check if user has scrolled up by more than 200px from the bottom
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    setShowScrollButton(distanceFromBottom > 200);
  };

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  };

  const send = (text: string) => {
    onSend(text);
    setInput("");
  };

  const empty = messages.length === 0;

  return (
    <div className="relative flex-1 flex flex-col min-h-0">
      {/* gradient veil */}
      <div className="pointer-events-none absolute inset-0 bg-dawn opacity-80" />

      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="relative flex-1 overflow-y-auto"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 pb-40 md:pb-10">
          <AnimatePresence mode="wait">
            {empty ? (
              <motion.div
                key="hero"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="pt-10 sm:pt-20"
              >
                <div className="flex flex-col items-center text-center mb-10">
                  <div className="size-14 rounded-2xl bg-navy-gradient grid place-items-center shadow-glow mb-5">
                    <span className="font-serif text-gold text-2xl leading-none">✦</span>
                  </div>
                  <p className="text-xs uppercase tracking-[0.22em] text-gold mb-3">
                    Be still, and know
                  </p>
                  <h1 className="font-serif text-4xl sm:text-5xl leading-tight tracking-tight max-w-xl">
                    What would you like to explore today?
                  </h1>
                  <p className="text-muted-foreground mt-4 max-w-md text-[15px] leading-relaxed">
                    Ask about Scripture, request a prayer, or study a passage — gently and at your pace.
                  </p>
                </div>
                <PromptSuggestions onPick={send} />
              </motion.div>
            ) : (
              <motion.div
                key="thread"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {messages.map((m) => (
                  <ChatMessage key={m.id} message={m} />
                ))}
                {thinking && messages[messages.length - 1]?.role !== "assistant" && <TypingIndicator />}
                <div ref={endRef} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* composer */}
      <div className="relative">
        {/* Scroll to bottom button (perfectly centered above the input box) */}
        <AnimatePresence>
          {showScrollButton && (
            <motion.button
              initial={{ opacity: 0, y: 10, scale: 0.9, x: "-50%" }}
              animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
              exit={{ opacity: 0, y: 10, scale: 0.9, x: "-50%" }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={scrollToBottom}
              className="absolute -top-14 left-1/2 z-30 size-9 rounded-full bg-navy-gradient text-primary-foreground shadow-glow grid place-items-center cursor-pointer border border-border/30 active:scale-95"
              aria-label="Scroll to bottom"
            >
              <ArrowDown className="size-4 animate-bounce" style={{ animationDuration: "2s" }} />
            </motion.button>
          )}
        </AnimatePresence>
        <div className="absolute inset-x-0 -top-8 h-8 bg-gradient-to-t from-background to-transparent pointer-events-none" />
        <div className="px-4 sm:px-6 pb-6 sm:pb-8 pt-2">
          <div className="mx-auto max-w-3xl">
            <Composer
              value={input}
              onChange={setInput}
              onSend={send}
              generating={generating}
              onStop={onStop}
            />
            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              Lumen offers reflection, not doctrine. Verify with your community and conscience.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
