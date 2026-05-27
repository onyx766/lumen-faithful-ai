import { motion } from "motion/react";
import { BookOpen, HandHeart, Compass, ImageIcon } from "lucide-react";

const suggestions = [
  {
    icon: BookOpen,
    title: "Explain John 3:16",
    desc: "Unpack meaning, context, and translations.",
  },
  {
    icon: HandHeart,
    title: "A prayer for anxiety",
    desc: "Personal, gentle, rooted in Scripture.",
  },
  {
    icon: Compass,
    title: "Catholic view on salvation",
    desc: "Balanced overview across traditions.",
  },
  {
    icon: ImageIcon,
    title: "Create peaceful Bible artwork",
    desc: "Generate a serene illustration to reflect on.",
  },
];

export function PromptSuggestions({
  onPick,
}: {
  onPick?: (s: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
      {suggestions.map((s, i) => (
        <motion.button
          key={s.title}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * i, duration: 0.4, ease: "easeOut" }}
          whileHover={{ y: -2 }}
          onClick={() => onPick?.(s.title)}
          className="group text-left p-4 rounded-2xl border border-border bg-card hover:border-gold/40 hover:shadow-elegant transition-all"
        >
          <div className="flex items-start gap-3">
            <div className="size-9 rounded-xl bg-secondary grid place-items-center shrink-0 group-hover:bg-gold/15 transition-colors">
              <s.icon className="size-[18px] text-primary group-hover:text-gold transition-colors" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium leading-snug">{s.title}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                {s.desc}
              </p>
            </div>
          </div>
        </motion.button>
      ))}
    </div>
  );
}
