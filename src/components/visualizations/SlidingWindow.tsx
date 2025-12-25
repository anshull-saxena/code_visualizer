"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface SlidingWindowProps {
    arraySize?: number;
    windowSize?: number;
    speed?: number;
    autoPlay?: boolean;
}

export function SlidingWindow({
    arraySize = 10,
    windowSize = 3,
    speed = 1,
    autoPlay = true,
}: SlidingWindowProps) {
    const [windowStart, setWindowStart] = useState(0);
    const [isPlaying, setIsPlaying] = useState(autoPlay);
    const [currentWindowSize, setCurrentWindowSize] = useState(windowSize);

    const array = Array.from({ length: arraySize }, (_, i) =>
        Math.floor(Math.random() * 20) + 1
    );

    useEffect(() => {
        if (!isPlaying) return;

        const interval = setInterval(() => {
            setWindowStart((prev) => {
                const next = prev + 1;
                if (next + currentWindowSize > arraySize) {
                    return 0; // Reset
                }
                return next;
            });
        }, 1200 / speed);

        return () => clearInterval(interval);
    }, [isPlaying, arraySize, currentWindowSize, speed]);

    const windowEnd = windowStart + currentWindowSize - 1;
    const windowSum = array.slice(windowStart, windowStart + currentWindowSize).reduce((a, b) => a + b, 0);

    return (
        <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800 glow-border-teal">
            <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                    Sliding Window Visualization
                </span>
                <div className="flex gap-2">
                    <button
                        onClick={() => setCurrentWindowSize(Math.max(1, currentWindowSize - 1))}
                        className="px-2 py-1 text-xs font-mono rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                    >
                        -
                    </button>
                    <span className="px-2 py-1 text-xs font-mono text-zinc-400">
                        Size: {currentWindowSize}
                    </span>
                    <button
                        onClick={() => setCurrentWindowSize(Math.min(arraySize, currentWindowSize + 1))}
                        className="px-2 py-1 text-xs font-mono rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                    >
                        +
                    </button>
                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="px-3 py-1 text-xs font-mono rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors ml-2"
                    >
                        {isPlaying ? "Pause" : "Play"}
                    </button>
                </div>
            </div>

            <div className="relative flex justify-center gap-1 mb-6">
                {/* The sliding window overlay */}
                <motion.div
                    className="absolute top-0 h-full rounded-lg border-2 border-teal-500 bg-teal-500/10 pointer-events-none"
                    animate={{
                        left: `calc(${windowStart} * (2.5rem + 0.25rem))`,
                        width: `calc(${currentWindowSize} * 2.5rem + ${currentWindowSize - 1} * 0.25rem)`,
                    }}
                    transition={{ type: "spring", stiffness: 200, damping: 25 }}
                    style={{ zIndex: 10 }}
                />

                {array.map((num, idx) => (
                    <motion.div
                        key={idx}
                        className={`
              w-10 h-10 rounded-lg flex items-center justify-center font-mono text-sm
              ${idx >= windowStart && idx <= windowEnd ? "bg-zinc-700 text-white" : "bg-zinc-800/50 text-zinc-500"}
            `}
                        animate={{
                            scale: idx >= windowStart && idx <= windowEnd ? 1.05 : 0.95,
                            opacity: idx >= windowStart && idx <= windowEnd ? 1 : 0.5,
                        }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                        {num}
                    </motion.div>
                ))}
            </div>

            {/* Window info */}
            <motion.div
                className="flex justify-center gap-6 text-xs font-mono"
                key={windowSum}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="px-4 py-2 rounded-lg bg-teal-500/10 border border-teal-500/30 text-teal-400">
                    Window Sum: <span className="text-white font-bold">{windowSum}</span>
                </div>
                <div className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-400">
                    Range: [{windowStart}, {windowEnd}]
                </div>
            </motion.div>
        </div>
    );
}
