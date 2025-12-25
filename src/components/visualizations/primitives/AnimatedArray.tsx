"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

export interface ArrayElement {
    value: number | string;
    highlighted?: boolean;
    color?: "primary" | "secondary" | "success" | "warning" | "danger" | "info" | "default";
    label?: string;
}

interface AnimatedArrayProps {
    elements: ArrayElement[];
    title?: string;
    pointers?: Array<{
        index: number;
        label: string;
        color: string;
    }>;
    showIndices?: boolean;
    highlightRange?: { start: number; end: number };
}

const colorMap = {
    primary: "bg-indigo-500 text-white",
    secondary: "bg-teal-500 text-white",
    success: "bg-green-500 text-white",
    warning: "bg-yellow-500 text-black",
    danger: "bg-red-500 text-white",
    info: "bg-blue-500 text-white",
    default: "bg-zinc-800 text-zinc-400",
};

export function AnimatedArray({
    elements,
    title,
    pointers = [],
    showIndices = true,
    highlightRange,
}: AnimatedArrayProps) {
    return (
        <div className="w-full">
            {title && (
                <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-3">
                    {title}
                </div>
            )}

            <div className="relative">
                {/* Array elements */}
                <div className="flex gap-2 justify-center mb-8">
                    {elements.map((elem, idx) => {
                        const isInRange =
                            highlightRange &&
                            idx >= highlightRange.start &&
                            idx <= highlightRange.end;
                        const color = elem.color || "default";

                        return (
                            <div key={idx} className="flex flex-col items-center gap-1">
                                {/* Index label */}
                                {showIndices && (
                                    <span className="text-xs font-mono text-zinc-600">
                                        {idx}
                                    </span>
                                )}

                                {/* Array cell */}
                                <motion.div
                                    className={`
                                        w-12 h-12 rounded-lg flex items-center justify-center font-mono text-sm
                                        border-2 transition-colors duration-300
                                        ${colorMap[color]}
                                        ${isInRange ? "border-teal-400 bg-teal-500/20" : "border-transparent"}
                                        ${elem.highlighted ? "ring-2 ring-yellow-400 shadow-lg shadow-yellow-400/50" : ""}
                                    `}
                                    initial={false}
                                    animate={{
                                        scale: elem.highlighted ? 1.15 : 1,
                                        y: elem.highlighted ? -6 : 0,
                                    }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 400,
                                        damping: 25,
                                        mass: 0.5
                                    }}
                                >
                                    {elem.value}
                                </motion.div>

                                {/* Element label */}
                                {elem.label && (
                                    <span className="text-xs font-mono text-zinc-500">
                                        {elem.label}
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Pointers */}
                {pointers.length > 0 && (
                    <div className="flex justify-center gap-6 text-xs font-mono">
                        {pointers.map((pointer, idx) => (
                            <motion.div
                                key={`${pointer.label}-${pointer.index}`}
                                className="flex items-center gap-2"
                                style={{ color: pointer.color }}
                                initial={false}
                                animate={{
                                    opacity: 1,
                                    scale: [1, 1.05, 1]
                                }}
                                transition={{
                                    scale: {
                                        duration: 0.6,
                                        repeat: Infinity,
                                        repeatType: "reverse",
                                        ease: "easeInOut"
                                    }
                                }}
                            >
                                <motion.span
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: pointer.color }}
                                    animate={{
                                        boxShadow: [
                                            `0 0 0px ${pointer.color}`,
                                            `0 0 8px ${pointer.color}`,
                                            `0 0 0px ${pointer.color}`
                                        ]
                                    }}
                                    transition={{
                                        duration: 1.5,
                                        repeat: Infinity,
                                        ease: "easeInOut"
                                    }}
                                />
                                {pointer.label}: {pointer.index}
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
