import { PanelLeftOpen } from "lucide-react";

export function TopBar({
  sidebarOpen,
  setSidebarOpen,
}: {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}) {
  return (
    <header className="h-16 border-b border-border/70 bg-background/70 backdrop-blur-xl flex items-center justify-between px-4 md:px-8 sticky top-0 z-20 shrink-0">
      <div className="flex items-center gap-2 text-sm">
        {!sidebarOpen ? (
          // Sidebar is closed: Show expand button and brand logo
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Expand sidebar"
              className="size-9 grid place-items-center rounded-lg hover:bg-accent transition-colors text-muted-foreground cursor-pointer"
            >
              <PanelLeftOpen className="size-5" />
            </button>
            <div className="flex items-center gap-2 ml-1">
              <div className="size-8 rounded-lg bg-navy-gradient grid place-items-center shadow-elegant shrink-0">
                <span className="font-serif text-gold text-sm leading-none">✦</span>
              </div>
              <span className="font-serif text-lg tracking-tight text-foreground font-semibold">Lumen</span>
            </div>
          </div>
        ) : (
          // Sidebar is open: Do not render any toggle buttons in TopBar to avoid duplication
          null
        )}
      </div>
    </header>
  );
}
