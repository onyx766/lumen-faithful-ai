import { MessageSquareText, BookMarked, HandHeart, Images, User } from "lucide-react";

const tabs = [
  { icon: MessageSquareText, label: "Chat" },
  { icon: BookMarked, label: "Sermons" },
  { icon: HandHeart, label: "Prayers" },
  { icon: Images, label: "Art" },
  { icon: User, label: "Me" },
];

export function MobileNav() {
  return (
    <nav
      aria-label="Primary"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-background/85 backdrop-blur-xl border-t border-border"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-5">
        {tabs.map((t, i) => (
          <li key={t.label}>
            <button
              className={`w-full flex flex-col items-center gap-1 py-2.5 text-[11px] transition-colors ${
                i === 0 ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <t.icon className="size-5" />
              <span>{t.label}</span>
              {i === 0 && <span className="absolute -mt-2 size-1 rounded-full bg-gold" />}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
