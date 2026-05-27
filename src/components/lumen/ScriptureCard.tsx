import { motion } from "motion/react";
import { Copy, ChevronDown, BookOpen } from "lucide-react";
import { useState } from "react";

interface Props {
  reference: string;
  translation?: string;
  text: string;
  explanation?: string;
}

export function ScriptureCard({
  reference,
  translation = "ESV",
  text,
  explanation,
}: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(`"${text}" — ${reference} (${translation})`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <motion.figure
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative my-4 rounded-2xl border border-border bg-card overflow-hidden shadow-elegant"
    >
      {/* subtle gold edge */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="p-5 sm:p-6 bg-dawn">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <BookOpen className="size-3.5 text-gold" />
            {reference}
            <span className="text-border">·</span>
            <span>{translation}</span>
          </div>
          <button
            onClick={copy}
            aria-label="Copy verse"
            className="text-xs flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Copy className="size-3.5" />
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-foreground">
          “{text}”
        </blockquote>

        <button
          onClick={() => setOpen((v) => !v)}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-gold transition-colors"
        >
          {open ? "Hide reflection" : "Read reflection"}
          <ChevronDown
            className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        <motion.div
          initial={false}
          animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="overflow-hidden"
        >
          {explanation && (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {explanation}
            </p>
          )}
        </motion.div>
      </div>
    </motion.figure>
  );
}
