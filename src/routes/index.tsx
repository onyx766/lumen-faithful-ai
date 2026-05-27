import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { AppSidebar } from "@/components/lumen/AppSidebar";
import { TopBar } from "@/components/lumen/TopBar";
import { ChatView } from "@/components/lumen/ChatView";

export type Source = {
  filename: string;
  page: number;
  score: number;
};

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: number;
  sources?: Source[];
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
const SIDEBAR_OPEN_KEY = "lumen_sidebar_open_v1";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [thinking, setThinking] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setThinking(false);
    setGenerating(false);
  };

  // Initialize and load conversations on mount
  useEffect(() => {
    const storedConvs = localStorage.getItem(STORAGE_KEY);
    const storedActive = localStorage.getItem(ACTIVE_ID_KEY);

    let convs: Conversation[] = [];
    if (storedConvs) {
      try {
        convs = JSON.parse(storedConvs);
        // Backfill missing timestamps for backward compatibility
        convs = convs.map((c) => ({
          ...c,
          messages: c.messages.map((m, idx) => ({
            ...m,
            timestamp: m.timestamp || (c.createdAt + idx * 60 * 1000),
          })),
        }));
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

    // Set sidebar defaults based on viewport and storage on client mount
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      setSidebarOpen(false);
    } else {
      const stored = localStorage.getItem(SIDEBAR_OPEN_KEY);
      if (stored !== null) {
        setSidebarOpen(stored === "true");
      }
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

  // Save sidebar state to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(SIDEBAR_OPEN_KEY, sidebarOpen.toString());
    }
  }, [sidebarOpen, isLoaded]);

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

  const handleSendMessage = async (text: string) => {
    if (!activeId) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    // Extract conversation history before adding user's new message to state
    const activeConv = conversations.find((c) => c.id === activeId);
    const history = activeConv
      ? activeConv.messages
          .filter((m) => m.content)
          .map((m) => ({
            role: m.role,
            content: m.content,
          }))
      : [];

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

    const normalizedText = text.trim().toLowerCase();
    const isImageCommand =
      text.startsWith("/draw") ||
      text.startsWith("/image") ||
      normalizedText.startsWith("draw ") ||
      normalizedText.startsWith("generate ") ||
      normalizedText.includes("generate artwork") ||
      normalizedText.includes("create peaceful bible artwork") ||
      normalizedText.includes("peaceful bible artwork") ||
      normalizedText.includes("generate an image") ||
      normalizedText.includes("create an image") ||
      normalizedText.includes("generate image") ||
      normalizedText.includes("create image") ||
      normalizedText.includes("make a drawing") ||
      normalizedText.includes("make an illustration");

    if (isImageCommand) {
      setThinking(true);
      setTimeout(() => {
        setThinking(false);
        const assistantMsg: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "IMAGE_GENERATION_COMING_SOON",
          timestamp: Date.now(),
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
      }, 1000);
      return;
    }

    setThinking(true);
    setGenerating(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const assistantMsgId = crypto.randomUUID();

     try {
      const ragApiUrl = import.meta.env.VITE_RAG_API_URL;
      const response = await fetch(ragApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: text,
          history: history,
          stream: true,
        }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to connect to reflection service");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      // Create initial assistant message in state
      const assistantMsg: Message = {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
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

      let done = false;
      let accumulatedContent = "";
      let sources: Source[] = [];

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          const chunk = decoder.decode(value, { stream: !done });
          
          // Split by newline to capture individual NDJSON lines
          const lines = chunk.split("\n").filter(Boolean);
          
          for (const line of lines) {
            try {
              const parsed = JSON.parse(line);
              if (parsed.type === "chunk") {
                accumulatedContent += parsed.content;
              } else if (parsed.type === "citations") {
                sources = parsed.sources || [];
              }
            } catch (err) {
              // Fallback: If line fails to parse, treat raw line text as direct content
              accumulatedContent += line;
            }
          }

          // Turn off the thinking indicator as soon as the first chunk arrives
          setThinking(false);

          setConversations((prev) =>
            prev.map((c) => {
              if (c.id === activeId) {
                return {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId 
                      ? { ...m, content: accumulatedContent, sources } 
                      : m
                  ),
                };
              }
              return c;
            })
          );
        }
      }

      // Ensure typing indicator is disabled
      setThinking(false);
      setGenerating(false);
      abortControllerRef.current = null;
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.log("Stream generation aborted by user.");
        setThinking(false);
        setGenerating(false);
        abortControllerRef.current = null;

        // Gracefully show that the generation was stopped by the user
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id === activeId) {
              const msgExists = c.messages.some((m) => m.id === assistantMsgId);
              if (msgExists) {
                return {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          content: m.content
                            ? `${m.content}\n\nGeneration stopped by user.`
                            : "Generation stopped by user.",
                        }
                      : m
                  ),
                };
              } else {
                const stoppedMsg: Message = {
                  id: assistantMsgId,
                  role: "assistant",
                  content: "Generation stopped by user.",
                  timestamp: Date.now(),
                };
                return {
                  ...c,
                  messages: [...c.messages, stoppedMsg],
                };
              }
            }
            return c;
          })
        );
        return;
      }

      console.error("Error fetching from RAG API:", error);
      setThinking(false);
      setGenerating(false);
      abortControllerRef.current = null;

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === activeId) {
            const hasEmptyAssistant = c.messages.some((m) => m.id === assistantMsgId);
            if (hasEmptyAssistant) {
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        content: "I apologize, but I encountered an error connecting to the reflection service. Please try sending your message again.",
                      }
                    : m
                ),
              };
            } else {
              const errorMsg: Message = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: "I apologize, but I encountered an error connecting to the reflection service. Please try sending your message again.",
                timestamp: Date.now(),
              };
              return {
                ...c,
                messages: [...c.messages, errorMsg],
              };
            }
          }
          return c;
        })
      );
    }
  };

  const handleImageClick = () => {
    if (!activeId) return;

    setThinking(true);
    setTimeout(() => {
      setThinking(false);
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "IMAGE_GENERATION_COMING_SOON",
        timestamp: Date.now(),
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
    }, 800);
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
            generating={generating}
            onStop={handleStopGeneration}
            onImageClick={handleImageClick}
          />
        </main>
      </div>
    </div>
  );
}
