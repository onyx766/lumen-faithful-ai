import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/lumen/AppSidebar";
import { TopBar } from "@/components/lumen/TopBar";
import { ChatView } from "@/components/lumen/ChatView";

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  scripture?: {
    reference: string;
    translation: string;
    text: string;
    explanation: string;
  };
};

export type Conversation = {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
};

const STORAGE_KEY = "lumen_conversations_v1";
const ACTIVE_ID_KEY = "lumen_active_id_v1";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [thinking, setThinking] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize and load conversations on mount
  useEffect(() => {
    const storedConvs = localStorage.getItem(STORAGE_KEY);
    const storedActive = localStorage.getItem(ACTIVE_ID_KEY);

    let convs: Conversation[] = [];
    if (storedConvs) {
      try {
        convs = JSON.parse(storedConvs);
        setConversations(convs);
      } catch (e) {
        console.error("Failed to load stored conversations:", e);
      }
    }

    if (storedActive && convs.some((c) => c.id === storedActive)) {
      setActiveId(storedActive);
    } else if (convs.length > 0) {
      setActiveId(convs[0].id);
    } else {
      // Create initial conversation draft
      const newId = crypto.randomUUID();
      const newConv: Conversation = {
        id: newId,
        title: "New conversation",
        messages: [],
        createdAt: Date.now(),
      };
      setConversations([newConv]);
      setActiveId(newId);
    }

    // Set sidebar defaults based on viewport on mount
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }

    setIsLoaded(true);
  }, []);

  // Save conversations to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    }
  }, [conversations, isLoaded]);

  // Save activeId to localStorage
  useEffect(() => {
    if (isLoaded && activeId) {
      localStorage.setItem(ACTIVE_ID_KEY, activeId);
    }
  }, [activeId, isLoaded]);

  const handleNewConversation = () => {
    // If there is already an empty draft conversation, just switch to it
    const emptyConv = conversations.find((c) => c.messages.length === 0);
    if (emptyConv) {
      setActiveId(emptyConv.id);
      return;
    }

    const newId = crypto.randomUUID();
    const newConv: Conversation = {
      id: newId,
      title: "New conversation",
      messages: [],
      createdAt: Date.now(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveId(newId);
  };

  const handleDeleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextConvs = conversations.filter((c) => c.id !== id);
    setConversations(nextConvs);

    if (activeId === id) {
      if (nextConvs.length > 0) {
        setActiveId(nextConvs[0].id);
      } else {
        const newId = crypto.randomUUID();
        const newConv: Conversation = {
          id: newId,
          title: "New conversation",
          messages: [],
          createdAt: Date.now(),
        };
        setConversations([newConv]);
        setActiveId(newId);
      }
    }
  };

  const handleSendMessage = (text: string) => {
    if (!activeId) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === activeId) {
          const title =
            c.messages.length === 0
              ? text.length > 25
                ? text.substring(0, 23) + "..."
                : text
              : c.title;
          return {
            ...c,
            title,
            messages: [...c.messages, userMsg],
          };
        }
        return c;
      })
    );

    setThinking(true);

    setTimeout(() => {
      setThinking(false);

      const seedResponse = {
        id: crypto.randomUUID(),
        role: "assistant" as const,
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
      };

      // Check if it's the first assistant message for this active conversation
      const activeConv = conversations.find((c) => c.id === activeId);
      const isFirstReply = activeConv ? activeConv.messages.length === 0 : true;

      const assistantMsg: Message = isFirstReply
        ? seedResponse
        : {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              "Let's reflect together. I'll offer a Scripture passage, a short interpretation, and a quiet prayer you can carry into the day.",
          };

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === activeId) {
            return {
              ...c,
              messages: [...c.messages, assistantMsg],
            };
          }
          return c;
        })
      );
    }, 1200);
  };

  const activeConv = conversations.find((c) => c.id === activeId);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <AppSidebar
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={handleNewConversation}
        onDelete={handleDeleteConversation}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 flex flex-col min-h-0">
          <ChatView
            messages={activeConv ? activeConv.messages : []}
            onSend={handleSendMessage}
            thinking={thinking}
          />
        </main>
      </div>
    </div>
  );
}
