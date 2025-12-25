"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { Send, Loader2 } from "lucide-react";

interface ChatInputProps {
    onSend: (message: string) => void;
    isLoading?: boolean;
    placeholder?: string;
}

export function ChatInput({
    onSend,
    isLoading = false,
    placeholder = "Describe your DSA problem...",
}: ChatInputProps) {
    const [input, setInput] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
        }
    }, [input]);

    const handleSubmit = () => {
        if (input.trim() && !isLoading) {
            onSend(input.trim());
            setInput("");
            if (textareaRef.current) {
                textareaRef.current.style.height = "auto";
            }
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="sticky bottom-0 p-4 bg-gradient-to-t from-[#09090b] via-[#09090b] to-transparent"
        >
            <div className="max-w-3xl mx-auto">
                <div
                    className={`
            relative flex items-end gap-2 p-2 rounded-2xl
            bg-zinc-900/80 border border-zinc-800
            backdrop-blur-xl
            transition-all duration-200
            ${input.trim() ? "ring-2 ring-indigo-500/30 border-indigo-500/50" : ""}
          `}
                >
                    <textarea
                        ref={textareaRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={placeholder}
                        disabled={isLoading}
                        rows={1}
                        className="
              flex-1 px-4 py-2.5 text-sm text-white placeholder-zinc-500
              bg-transparent border-none outline-none resize-none
              font-light leading-relaxed
              scrollbar-thin
            "
                    />
                    <motion.button
                        onClick={handleSubmit}
                        disabled={!input.trim() || isLoading}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`
              flex-shrink-0 p-2.5 rounded-xl
              transition-all duration-200
              ${input.trim() && !isLoading
                                ? "bg-indigo-600 text-white hover:bg-indigo-500"
                                : "bg-zinc-800 text-zinc-500"
                            }
            `}
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Send className="w-5 h-5" />
                        )}
                    </motion.button>
                </div>

                <p className="mt-2 text-center text-xs text-zinc-600">
                    Press <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 font-mono">Enter</kbd> to send,{" "}
                    <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 font-mono">Shift+Enter</kbd> for new line
                </p>
            </div>
        </motion.div>
    );
}
