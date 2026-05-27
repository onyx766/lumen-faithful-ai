import { ArrowUp, Mic, Square, Image as ImageIcon } from "lucide-react";
import { useState, useEffect, useRef, type KeyboardEvent } from "react";

export function Composer({
  onSend,
  value,
  onChange,
  generating,
  onStop,
  onImageClick,
}: {
  onSend: (text: string) => void;
  value: string;
  onChange: (v: string) => void;
  generating?: boolean;
  onStop?: () => void;
  onImageClick?: () => void;
}) {
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [placeholder, setPlaceholder] = useState("Ask about Scripture, request a prayer, or generate sacred art…");

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setPlaceholder("Ask anything...");
      } else {
        setPlaceholder("Ask about Scripture, request a prayer, or generate sacred art…");
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Auto-adjust height to fit content (including wrapped placeholder on mobile/narrow screens)
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Reset height temporarily to get accurate measurements
    textarea.style.height = "auto";
    
    // If empty, temporarily set the value to the placeholder to measure its wrapped scrollHeight
    if (!value && textarea.placeholder) {
      const originalVal = textarea.value;
      textarea.value = textarea.placeholder;
      textarea.style.height = `${textarea.scrollHeight}px`;
      textarea.value = originalVal;
    } else {
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [value]);

  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  // Sync refs to capture latest input value inside the speech callback
  useEffect(() => {
    valueRef.current = value;
    onChangeRef.current = onChange;
  }, [value, onChange]);

  // Initialize Speech Recognition once on client mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = "en-US";

        rec.onstart = () => {
          setListening(true);
        };

        rec.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          if (transcript) {
            const currentValue = valueRef.current;
            onChangeRef.current(currentValue + (currentValue ? " " : "") + transcript);
          }
        };

        rec.onend = () => {
          setListening(false);
        };

        rec.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          setListening(false);
        };

        recognitionRef.current = rec;
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Try Chrome, Safari, or Edge.");
      return;
    }

    if (listening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const send = () => {
    const t = value.trim();
    if (!t) return;
    onSend(t);
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div
      className={`relative rounded-3xl bg-card border transition-all ${
        focused ? "border-gold/50 shadow-glow" : "border-border shadow-elegant"
      }`}
    >
      <textarea
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKey}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        aria-label="Message Lumen"
        className="w-full bg-transparent resize-none px-5 pt-4 pb-2 text-[15px] leading-relaxed placeholder:text-muted-foreground/70 focus:outline-none max-h-48 overflow-y-auto"
      />
      <div className="flex items-center justify-between px-3 pb-3 pt-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onImageClick}
            aria-label="Generate art"
            className="size-9 grid place-items-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
          >
            <ImageIcon className="size-4" />
          </button>
          <button
            type="button"
            onClick={toggleListening}
            aria-label={listening ? "Stop voice input" : "Voice input"}
            className={`size-9 grid place-items-center rounded-lg transition-colors cursor-pointer relative ${
              listening
                ? "text-red-500 bg-red-50 dark:bg-red-950/30"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            }`}
          >
            {listening && (
              <span className="absolute inset-0 rounded-lg bg-red-500/20 animate-ping" />
            )}
            <Mic className="size-4" />
          </button>
        </div>
        {generating ? (
          <button
            onClick={onStop}
            aria-label="Stop generating"
            className="size-9 rounded-full bg-navy-gradient text-primary-foreground grid place-items-center hover:shadow-glow transition-all cursor-pointer"
          >
            <Square className="size-3.5 fill-current" />
          </button>
        ) : (
          <button
            onClick={send}
            disabled={!value.trim()}
            aria-label="Send message"
            className="size-9 rounded-full bg-navy-gradient text-primary-foreground grid place-items-center disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-glow transition-all"
          >
            <ArrowUp className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}

function IconBtn({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <button
      aria-label={label}
      className="size-9 grid place-items-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
    >
      {children}
    </button>
  );
}
