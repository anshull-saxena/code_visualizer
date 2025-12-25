"use client";

import { useRef, useEffect, ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";
import { Brain, Sparkles } from "lucide-react";

export interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    visualization?: ReactNode;
}

interface ChatContainerProps {
    messages: Message[];
    isLoading: boolean;
    onSend: (message: string) => void;
    streamingContent?: string;
}

export function ChatContainer({
    messages,
    isLoading,
    onSend,
    streamingContent,
}: ChatContainerProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, streamingContent]);

    return (
        <div className="flex flex-col h-full">
            {/* Messages area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6 overscroll-contain"
                style={{ overscrollBehavior: 'contain' }}
            >
                <div className="max-w-3xl mx-auto space-y-6">
                    {/* Welcome message when empty */}
                    {messages.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col items-center justify-center min-h-[60vh] text-center"
                        >
                            <motion.div
                                className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-teal-500 
                           flex items-center justify-center mb-6 glow-indigo"
                                animate={{
                                    boxShadow: [
                                        "0 0 20px rgba(99, 102, 241, 0.3)",
                                        "0 0 40px rgba(99, 102, 241, 0.5)",
                                        "0 0 20px rgba(99, 102, 241, 0.3)",
                                    ],
                                }}
                                transition={{ duration: 3, repeat: Infinity }}
                            >
                                <Brain className="w-10 h-10 text-white" />
                            </motion.div>

                            <h1 className="text-2xl font-light text-white mb-2">
                                DSA Intuition Engine
                            </h1>
                            <p className="text-zinc-500 max-w-md leading-relaxed mb-8">
                                I&apos;m your mentor for building algorithmic intuition. Share a problem,
                                and I&apos;ll guide you to discover the solution yourself — without giving it away.
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-2xl">
                                {[
                                    "Two Sum problem",
                                    "Valid Parentheses",
                                    "Maximum Subarray",
                                ].map((suggestion, idx) => (
                                    <motion.button
                                        key={suggestion}
                                        onClick={() => onSend(`Help me understand: ${suggestion}`)}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 + idx * 0.1 }}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="px-4 py-3 text-sm text-zinc-400 rounded-xl bg-zinc-900 
                             border border-zinc-800 hover:border-zinc-700 hover:text-zinc-300
                             transition-colors text-left"
                                    >
                                        <Sparkles className="w-4 h-4 inline-block mr-2 text-indigo-400" />
                                        {suggestion}
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Message list */}
                    <AnimatePresence mode="popLayout">
                        {messages.map((message) => (
                            <MessageBubble
                                key={message.id}
                                role={message.role}
                                content={message.content}
                                visualization={message.visualization}
                            />
                        ))}
                    </AnimatePresence>

                    {/* Streaming message */}
                    {streamingContent && (
                        <MessageBubble
                            role="assistant"
                            content={streamingContent}
                            isStreaming={true}
                        />
                    )}

                    {/* Loading indicator */}
                    {isLoading && !streamingContent && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex gap-3"
                        >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-teal-500 flex items-center justify-center">
                                <Sparkles className="w-4 h-4 text-white" />
                            </div>
                            <div className="flex items-center gap-1 px-4 py-3">
                                {[0, 1, 2].map((i) => (
                                    <motion.div
                                        key={i}
                                        className="w-2 h-2 rounded-full bg-zinc-600"
                                        animate={{ opacity: [0.3, 1, 0.3] }}
                                        transition={{
                                            duration: 1,
                                            repeat: Infinity,
                                            delay: i * 0.2,
                                        }}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input area */}
            <ChatInput onSend={onSend} isLoading={isLoading} />
        </div>
    );
}
