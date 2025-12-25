"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface DPTableProps {
    speed?: number;
    autoPlay?: boolean;
}

export function DPTable({
    speed = 1,
    autoPlay = true,
}: DPTableProps) {
    // Fibonacci example: dp[i] = dp[i-1] + dp[i-2]
    const n = 8;
    const [dp, setDp] = useState<number[]>(Array(n).fill(null));
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(autoPlay);
    const [message, setMessage] = useState("Computing Fibonacci using DP...");

    useEffect(() => {
        if (!isPlaying || currentIndex >= n) {
            if (currentIndex >= n) {
                setMessage(`✅ Complete! F(${n - 1}) = ${dp[n - 1]}`);
            }
            return;
        }

        const interval = setInterval(() => {
            setDp((prev) => {
                const newDp = [...prev];
                if (currentIndex === 0) {
                    newDp[0] = 0;
                    setMessage("Base case: F(0) = 0");
                } else if (currentIndex === 1) {
                    newDp[1] = 1;
                    setMessage("Base case: F(1) = 1");
                } else {
                    newDp[currentIndex] = newDp[currentIndex - 1] + newDp[currentIndex - 2];
                    setMessage(`F(${currentIndex}) = F(${currentIndex - 1}) + F(${currentIndex - 2}) = ${newDp[currentIndex - 1]} + ${newDp[currentIndex - 2]} = ${newDp[currentIndex]}`);
                }
                return newDp;
            });
            setCurrentIndex((prev) => prev + 1);
        }, 1500 / speed);

        return () => clearInterval(interval);
    }, [isPlaying, currentIndex, n, speed, dp]);

    const handleReset = () => {
        setDp(Array(n).fill(null));
        setCurrentIndex(0);
        setMessage("Computing Fibonacci using DP...");
        setIsPlaying(true);
    };

    return (
        <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800 glow-border-yellow">
            <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                    Dynamic Programming Table (Fibonacci)
                </span>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="px-3 py-1 text-xs font-mono rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                    >
                        {isPlaying ? "Pause" : "Play"}
                    </button>
                    <button
                        onClick={handleReset}
                        className="px-3 py-1 text-xs font-mono rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                    >
                        Reset
                    </button>
                </div>
            </div>

            {/* DP Table */}
            <div className="mb-6">
                <div className="flex gap-2 justify-center">
                    {dp.map((val, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-1">
                            {/* Index label */}
                            <span className="text-xs font-mono text-zinc-600">
                                {idx}
                            </span>

                            {/* DP cell */}
                            <motion.div
                                className={`
                                    w-14 h-14 rounded-lg flex items-center justify-center font-mono text-sm
                                    border-2 transition-all
                                    ${val === null
                                        ? "bg-zinc-800 border-zinc-700 text-zinc-600"
                                        : idx === currentIndex - 1
                                            ? "bg-yellow-500/20 border-yellow-500 text-yellow-300 ring-2 ring-yellow-400"
                                            : "bg-green-500/20 border-green-500 text-green-300"
                                    }
                                `}
                                animate={{
                                    scale: idx === currentIndex - 1 ? 1.1 : 1,
                                    y: idx === currentIndex - 1 ? -4 : 0,
                                }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            >
                                {val === null ? "?" : val}
                            </motion.div>

                            {/* Label */}
                            <span className="text-xs font-mono text-zinc-500">
                                F({idx})
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Status message */}
            <motion.div
                key={message}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
            >
                <div className="px-4 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 font-mono text-sm">
                    {message}
                </div>
            </motion.div>
        </div>
    );
}
