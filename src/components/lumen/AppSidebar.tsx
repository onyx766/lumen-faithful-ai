import { motion, AnimatePresence } from "motion/react";
import { Plus, MessageSquare, Trash2, PanelLeftClose } from "lucide-react";
import { cn } from "@/lib/utils";
import { type Conversation } from "@/routes/index";

export function AppSidebar({
  open,
  setOpen,
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
}) {
  return (
    <>
      {/* ========================================================
          1. MOBILE SIDEBAR DRAWER (Slide-in absolute overlay drawer)
         ======================================================== */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            {/* Backdrop overlay fade */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/60"
            />

            {/* Sidebar drawer content spring slide */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative w-[280px] bg-sidebar border-r border-sidebar-border h-full flex flex-col overflow-hidden z-10 shadow-elegant"
            >
              <SidebarContent
                conversations={conversations}
                activeId={activeId}
                onSelect={(id) => {
                  onSelect(id);
                  setOpen(false);
                }}
                onNew={() => {
                  onNew();
                  setOpen(false);
                }}
                onDelete={onDelete}
                onClose={() => setOpen(false)}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================
          2. DESKTOP SIDEBAR (Cinematic smooth width crop slide)
         ======================================================== */}
      <motion.aside
        animate={{ width: open ? 280 : 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 28 }}
        className={cn(
          "hidden md:flex flex-col bg-sidebar h-dvh shrink-0 overflow-hidden relative transition-[border-width] duration-300",
          open ? "border-r border-sidebar-border" : "border-r-0"
        )}
      >
        {/* Fixed-width crop container to prevent text wrapping/warp during collapse */}
        <div className="w-[280px] h-full flex flex-col shrink-0">
          <SidebarContent
            conversations={conversations}
            activeId={activeId}
            onSelect={onSelect}
            onNew={onNew}
            onDelete={onDelete}
            onClose={() => setOpen(false)}
          />
        </div>
      </motion.aside>
    </>
  );
}

/* ========================================================
   REUSABLE SIDEBAR CONTENT PRESENTATION LAYER
   ======================================================== */
function SidebarContent({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  onClose,
}: {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onClose: () => void;
}) {
  return (
    <>
      {/* brand & collapse toggle */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-sidebar-border shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-lg bg-navy-gradient grid place-items-center shadow-elegant shrink-0">
            <span className="font-serif text-gold text-sm leading-none">✦</span>
          </div>
          <span className="font-serif text-lg tracking-tight text-foreground font-semibold">Lumen</span>
        </div>
        <button
          onClick={onClose}
          aria-label="Collapse sidebar"
          className="size-8 grid place-items-center rounded-lg hover:bg-sidebar-accent transition-colors text-muted-foreground cursor-pointer"
        >
          <PanelLeftClose className="size-4" />
        </button>
      </div>

      {/* New Conversation Button */}
      <div className="px-3 pt-4 shrink-0">
        <button
          onClick={onNew}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-border hover:border-gold/40 hover:shadow-elegant transition-all text-sm font-medium bg-card text-foreground cursor-pointer group"
        >
          <Plus className="size-4 text-gold group-hover:scale-110 transition-transform" />
          <span>New Conversation</span>
        </button>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 min-h-0 space-y-1">
        <p className="px-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-2">
          Recent Chats
        </p>
        <div className="space-y-0.5">
          {conversations.length === 0 ? (
            <p className="px-3 py-4 text-xs text-muted-foreground/75 italic">
              No recent conversations
            </p>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => onSelect(conv.id)}
                className={cn(
                  "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm transition-all text-left group relative cursor-pointer",
                  conv.id === activeId
                    ? "bg-sidebar-accent text-foreground font-medium shadow-sm border border-border/50"
                    : "text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 border border-transparent"
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <MessageSquare
                    className={cn(
                      "size-4 shrink-0",
                      conv.id === activeId ? "text-gold" : "text-muted-foreground"
                    )}
                  />
                  <span className="truncate pr-5">{conv.title}</span>
                </div>

                {/* Hover Trash Action */}
                <button
                  onClick={(e) => onDelete(conv.id, e)}
                  aria-label="Delete chat"
                  className="absolute right-2 opacity-0 group-hover:opacity-100 size-6 rounded-lg grid place-items-center hover:bg-background text-muted-foreground hover:text-destructive transition-all cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
