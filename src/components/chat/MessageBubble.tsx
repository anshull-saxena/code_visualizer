"use client";

import { motion } from "framer-motion";
import { User, Sparkles } from "lucide-react";
import { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

interface MessageBubbleProps {
    role: "user" | "assistant";
    content: string;
    isStreaming?: boolean;
    visualization?: ReactNode;
}

export function MessageBubble({
    role,
    content,
    isStreaming = false,
    visualization,
}: MessageBubbleProps) {
    const isUser = role === "user";

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
        >
            {/* Avatar */}
            <div
                className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
          ${isUser ? "bg-zinc-700" : "bg-gradient-to-br from-indigo-500 to-teal-500"}
        `}
            >
                {isUser ? (
                    <User className="w-4 h-4 text-zinc-300" />
                ) : (
                    <Sparkles className="w-4 h-4 text-white" />
                )}
            </div>

            {/* Message content */}
            <div
                className={`
          flex-1 max-w-[80%] space-y-3
          ${isUser ? "flex flex-col items-end" : ""}
        `}
            >
                {/* Text bubble */}
                <div
                    className={`
            px-4 py-3 rounded-2xl
            ${isUser
                            ? "bg-zinc-800 text-zinc-100 rounded-br-md"
                            : "bg-transparent text-zinc-200"
                        }
          `}
                >
                    <div
                        className={`
              text-sm leading-relaxed
              ${!isUser ? "font-light" : ""}
              prose prose-invert prose-sm max-w-none
              prose-headings:font-semibold prose-headings:text-zinc-100
              prose-p:text-zinc-200 prose-p:my-2
              prose-strong:text-white prose-strong:font-semibold
              prose-code:text-indigo-300 prose-code:bg-zinc-800 prose-code:px-1 prose-code:py-0.5 prose-code:rounded
              prose-pre:bg-zinc-900 prose-pre:border prose-pre:border-zinc-800
              prose-ul:text-zinc-200 prose-ol:text-zinc-200
              prose-li:my-1
            `}
                    >
                        {isUser ? (
                            content
                        ) : (
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm, remarkMath]}
                                rehypePlugins={[rehypeKatex]}
                                components={{
                                    // Custom styling for different markdown elements
                                    h1: ({ children }) => (
                                        <h1 className="text-xl font-semibold text-zinc-100 mt-4 mb-2">
                                            {children}
                                        </h1>
                                    ),
                                    h2: ({ children }) => (
                                        <h2 className="text-lg font-semibold text-zinc-100 mt-3 mb-2">
                                            {children}
                                        </h2>
                                    ),
                                    h3: ({ children }) => (
                                        <h3 className="text-base font-semibold text-zinc-200 mt-2 mb-1">
                                            {children}
                                        </h3>
                                    ),
                                    p: ({ children }) => (
                                        <p className="text-zinc-200 my-2 leading-relaxed">{children}</p>
                                    ),
                                    ul: ({ children }) => (
                                        <ul className="list-disc list-inside space-y-1 my-2 text-zinc-200">
                                            {children}
                                        </ul>
                                    ),
                                    ol: ({ children }) => (
                                        <ol className="list-decimal list-inside space-y-1 my-2 text-zinc-200">
                                            {children}
                                        </ol>
                                    ),
                                    li: ({ children }) => (
                                        <li className="text-zinc-200 ml-2">{children}</li>
                                    ),
                                    code: ({ children, className }) => {
                                        const isInline = !className;
                                        return isInline ? (
                                            <code className="text-indigo-300 bg-zinc-800 px-1.5 py-0.5 rounded text-sm font-mono">
                                                {children}
                                            </code>
                                        ) : (
                                            <code className={className}>{children}</code>
                                        );
                                    },
                                    strong: ({ children }) => (
                                        <strong className="text-white font-semibold">{children}</strong>
                                    ),
                                    em: ({ children }) => (
                                        <em className="text-zinc-300 italic">{children}</em>
                                    ),
                                }}
                            >
                                {content}
                            </ReactMarkdown>
                        )}
                        {isStreaming && (
                            <motion.span
                                animate={{ opacity: [0, 1, 0] }}
                                transition={{ duration: 1, repeat: Infinity }}
                                className="inline-block w-2 h-4 ml-1 bg-indigo-400 rounded-sm"
                            />
                        )}
                    </div>
                </div>

                {/* Visualization slot */}
                {visualization && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="w-full"
                    >
                        {visualization}
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
}
