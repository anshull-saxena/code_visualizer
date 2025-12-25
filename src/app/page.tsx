"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ChatContainer, Message } from "@/components/chat";
import { DetectiveNotebook } from "@/components/DetectiveNotebook";
import { SuggestionChips } from "@/components/SuggestionChips";
import { TwoPointers, SlidingWindow, StackViz, ConstraintClueCard, BinarySearch, FastSlowPointers, BFSVisualization, DFSVisualization, DPTable } from "@/components/visualizations";
import { storage, Constraint } from "@/lib/storage";
import { CodePlaygroundEnhanced } from "@/components/CodePlaygroundEnhanced";
import { Code2 } from "lucide-react";
import { AnimatePresence } from "framer-motion";

// Helper to detect visualization triggers in AI response
function detectVisualization(content: string) {
  const lower = content.toLowerCase();
  if (lower.includes("two pointer") || lower.includes("two-pointer") || lower.includes("opposite ends")) {
    return "two_pointers";
  }
  if (lower.includes("sliding window") || (lower.includes("window") && lower.includes("slide"))) {
    return "sliding_window";
  }
  if (lower.includes("stack") || lower.includes("lifo") || lower.includes("last in first out")) {
    return "stack";
  }
  if (lower.includes("binary search") || lower.includes("search space")) {
    return "binary_search";
  }
  if (lower.includes("fast") && lower.includes("slow") || lower.includes("cycle detection") || lower.includes("floyd")) {
    return "fast_slow";
  }
  if (lower.includes("bfs") || lower.includes("breadth-first") || lower.includes("breadth first") || lower.includes("level order")) {
    return "bfs";
  }
  if (lower.includes("dfs") || lower.includes("depth-first") || lower.includes("depth first") || lower.includes("preorder") || lower.includes("inorder") || lower.includes("postorder")) {
    return "dfs";
  }
  if ((lower.includes("dynamic programming") || lower.includes("dp")) && (lower.includes("table") || lower.includes("fibonacci") || lower.includes("memoization"))) {
    return "dp_table";
  }
  return null;
}

// Helper to extract constraints from content
function extractConstraints(content: string): string[] {
  const patterns = [
    /\b\d+\s*[<≤≥>]\s*\w+\s*[<≤≥>]\s*\d+/g,
    /\b[Nn]\s*[<≤≥>]\s*10\^?\d+/g,
    /\b1\s*[<≤≥>]\s*\w+\.length\s*[<≤≥>]\s*10\^?\d+/g,
    /constraint[s]?:?\s*([^.]+)/gi,
    /\bO\([^)]+\)/g,
  ];

  const found: string[] = [];
  patterns.forEach((pattern) => {
    const matches = content.match(pattern);
    if (matches) {
      found.push(...matches);
    }
  });

  return [...new Set(found)];
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [constraints, setConstraints] = useState<Constraint[]>([]);
  const [currentPhase, setCurrentPhase] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [showPlayground, setShowPlayground] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load persisted state on mount
  useEffect(() => {
    setMounted(true);
    const state = storage.getState();
    setConstraints(state.constraints);
    setCurrentPhase(state.currentPhase);
    // Load persisted messages
    setMessages(state.messages.map(m => ({
      id: m.id,
      role: m.role,
      content: m.content
    })));
  }, []);

  const handleSend = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text.trim(),
    };

    setMessages(prev => [...prev, userMessage]);
    storage.addMessage({ role: "user", content: text.trim() });
    setIsLoading(true);
    setStreamingContent("");

    try {
      abortControllerRef.current = new AbortController();

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
          phase: currentPhase,
          constraints: constraints.map(c => c.text),
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) throw new Error("Failed to fetch");
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullContent += chunk;
        setStreamingContent(fullContent);
      }

      // Add assistant message
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: fullContent,
      };

      setMessages(prev => [...prev, assistantMessage]);
      storage.addMessage({ role: "assistant", content: fullContent });
      setStreamingContent("");

      // Extract constraints
      const newConstraints = extractConstraints(fullContent);
      newConstraints.forEach((constraint) => {
        storage.addConstraint(constraint, "current");
        setConstraints((prev) => {
          if (prev.some((c) => c.text === constraint)) return prev;
          return [...prev, { id: crypto.randomUUID(), text: constraint, problem: "current", timestamp: Date.now() }];
        });
      });

    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        console.error("Chat error:", error);
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [messages, currentPhase, constraints, isLoading]);

  const clearConstraints = useCallback(() => {
    setConstraints([]);
    const state = storage.getState();
    state.constraints = [];
    storage.setState(state);
  }, []);

  // Transform messages to include visualizations
  const transformedMessages: Message[] = messages.map((msg) => {
    const vizType = msg.role === "assistant" ? detectVisualization(msg.content) : null;
    let visualization = undefined;

    if (vizType === "two_pointers") {
      visualization = <TwoPointers />;
    } else if (vizType === "sliding_window") {
      visualization = <SlidingWindow />;
    } else if (vizType === "stack") {
      visualization = <StackViz />;
    } else if (vizType === "binary_search") {
      visualization = <BinarySearch />;
    } else if (vizType === "fast_slow") {
      visualization = <FastSlowPointers />;
    } else if (vizType === "bfs") {
      visualization = <BFSVisualization />;
    } else if (vizType === "dfs") {
      visualization = <DFSVisualization />;
    } else if (vizType === "dp_table") {
      visualization = <DPTable />;
    }

    // Check for constraint mentions
    const mentionedConstraints = extractConstraints(msg.content);
    if (mentionedConstraints.length > 0 && msg.role === "assistant" && !visualization) {
      visualization = (
        <ConstraintClueCard
          constraint={mentionedConstraints[0]}
          hint="This constraint is a key clue to the approach"
          type="constraint"
        />
      );
    }

    return {
      id: msg.id,
      role: msg.role,
      content: msg.content,
      visualization,
    };
  });

  if (!mounted) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#09090b]">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="h-screen flex overflow-hidden bg-[#09090b]">
      {/* Left Sidebar - Detective's Notebook */}
      <DetectiveNotebook
        constraints={constraints}
        currentPhase={currentPhase}
        onClearConstraints={clearConstraints}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <ChatContainer
          messages={transformedMessages}
          isLoading={isLoading}
          onSend={handleSend}
          streamingContent={streamingContent}
        />

        {/* Suggestion Chips */}
        {messages.length > 0 && (
          <SuggestionChips
            currentPhase={currentPhase}
            onSuggestionClick={handleSend}
          />
        )}
      </div>

      {/* Floating Action Button - Code Playground */}
      <button
        onClick={() => setShowPlayground(true)}
        className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg hover:shadow-xl transition-all flex items-center justify-center group z-40"
        title="Open Code Playground"
      >
        <Code2 className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
      </button>

      {/* Code Playground Modal */}
      <AnimatePresence>
        {showPlayground && (
          <CodePlaygroundEnhanced onClose={() => setShowPlayground(false)} />
        )}
      </AnimatePresence>
    </main>
  );
}
