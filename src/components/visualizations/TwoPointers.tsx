"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface TwoPointersProps {
    arraySize?: number;
    speed?: number;
    autoPlay?: boolean;
}

export function TwoPointers({
    arraySize = 8,
    speed = 1,
    autoPlay = true,
}: TwoPointersProps) {
    const [leftPointer, setLeftPointer] = useState(0);
    const [rightPointer, setRightPointer] = useState(arraySize - 1);
    const [isPlaying, setIsPlaying] = useState(autoPlay);

    const array = Array.from({ length: arraySize }, (_, i) => i + 1);

    useEffect(() => {
        if (!isPlaying) return;

        const interval = setInterval(() => {
            setLeftPointer((prev) => {
                const next = prev + 1;
                if (next >= rightPointer) {
                    // Reset animation
                    setTimeout(() => {
                        setLeftPointer(0);
                        setRightPointer(arraySize - 1);
                    }, 1000 / speed);
                    return prev;
                }
                return next;
            });

            setRightPointer((prev) => {
                const next = prev - 1;
                if (next <= leftPointer) {
                    return prev;
                }
                return next;
            });
        }, 1500 / speed);

        return () => clearInterval(interval);
    }, [isPlaying, leftPointer, rightPointer, arraySize, speed]);

    return (
        <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800 glow-border-indigo">
            <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                    Two Pointers Visualization
                </span>
                <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="px-3 py-1 text-xs font-mono rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                >
                    {isPlaying ? "Pause" : "Play"}
                </button>
            </div>

            <div className="flex justify-center gap-2 mb-6">
                {array.map((num, idx) => (
                    <motion.div
                        key={idx}
                        className={`
              relative w-10 h-10 rounded-lg flex items-center justify-center font-mono text-sm
              ${idx === leftPointer ? "bg-indigo-500 text-white" : ""}
              ${idx === rightPointer ? "bg-teal-500 text-white" : ""}
              ${idx !== leftPointer && idx !== rightPointer ? "bg-zinc-800 text-zinc-400" : ""}
              ${idx > leftPointer && idx < rightPointer ? "bg-zinc-700/50" : ""}
            `}
                        animate={{
                            scale: idx === leftPointer || idx === rightPointer ? 1.1 : 1,
                            y: idx === leftPointer || idx === rightPointer ? -4 : 0,
                        }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                        {num}
                    </motion.div>
                ))}
            </div>

            {/* Pointer labels */}
            <div className="flex justify-center gap-6 text-xs font-mono">
                <motion.div
                    className="flex items-center gap-2 text-indigo-400"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                >
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    Left: {leftPointer}
                </motion.div>
                <motion.div
                    className="flex items-center gap-2 text-teal-400"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                >
                    <span className="w-2 h-2 rounded-full bg-teal-500" />
                    Right: {rightPointer}
                </motion.div>
            </div>
        </div>
    );
}
