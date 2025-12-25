"use client";

import { motion } from "framer-motion";

export interface ListNode {
    value: number | string;
    highlighted?: boolean;
    color?: "primary" | "secondary" | "success" | "warning" | "danger" | "default";
}

interface AnimatedLinkedListProps {
    nodes: ListNode[];
    title?: string;
    pointers?: Array<{
        index: number;
        label: string;
        color: string;
    }>;
}

const colorMap = {
    primary: "bg-indigo-500 text-white border-indigo-400",
    secondary: "bg-teal-500 text-white border-teal-400",
    success: "bg-green-500 text-white border-green-400",
    warning: "bg-yellow-500 text-black border-yellow-400",
    danger: "bg-red-500 text-white border-red-400",
    default: "bg-zinc-800 text-zinc-300 border-zinc-700",
};

export function AnimatedLinkedList({ nodes, title, pointers = [] }: AnimatedLinkedListProps) {
    return (
        <div className="w-full">
            {title && (
                <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-4">
                    {title}
                </div>
            )}

            <div className="flex items-center gap-2 overflow-x-auto pb-4">
                {nodes.map((node, idx) => {
                    const color = node.color || "default";
                    const hasPointer = pointers.some((p) => p.index === idx);

                    return (
                        <div key={idx} className="flex flex-col items-center gap-2">
                            {/* Pointer labels above node */}
                            {hasPointer && (
                                <div className="flex flex-col gap-1">
                                    {pointers
                                        .filter((p) => p.index === idx)
                                        .map((pointer, pIdx) => (
                                            <motion.div
                                                key={pIdx}
                                                className="text-xs font-mono px-2 py-0.5 rounded"
                                                style={{
                                                    color: pointer.color,
                                                    backgroundColor: `${pointer.color}20`,
                                                }}
                                                animate={{ opacity: [0.6, 1, 0.6] }}
                                                transition={{ duration: 1.5, repeat: Infinity }}
                                            >
                                                ↓ {pointer.label}
                                            </motion.div>
                                        ))}
                                </div>
                            )}

                            <div className="flex items-center gap-2">
                                {/* Node */}
                                <motion.div
                                    className={`
                                        w-14 h-14 rounded-lg flex items-center justify-center font-mono text-sm
                                        border-2 ${colorMap[color]}
                                    `}
                                    animate={{
                                        scale: node.highlighted ? 1.1 : 1,
                                        y: node.highlighted ? -4 : 0,
                                    }}
                                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                >
                                    {node.value}
                                </motion.div>

                                {/* Arrow */}
                                {idx < nodes.length - 1 && (
                                    <div className="text-zinc-600 text-xl">→</div>
                                )}
                            </div>
                        </div>
                    );
                })}

                {/* Null terminator */}
                <div className="text-zinc-600 font-mono text-sm">null</div>
            </div>
        </div>
    );
}
