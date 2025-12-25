"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { AnimatedLinkedList, ListNode } from "../primitives/AnimatedLinkedList";

interface FastSlowPointersProps {
    listSize?: number;
    cycleStart?: number | null; // null means no cycle
    speed?: number;
    autoPlay?: boolean;
}

export function FastSlowPointers({
    listSize = 8,
    cycleStart = 4,
    speed = 1,
    autoPlay = true,
}: FastSlowPointersProps) {
    const [slow, setSlow] = useState(0);
    const [fast, setFast] = useState(0);
    const [detected, setDetected] = useState(false);
    const [isPlaying, setIsPlaying] = useState(autoPlay);
    const [message, setMessage] = useState("Detecting cycle...");

    const hasCycle = cycleStart !== null && cycleStart < listSize;

    useEffect(() => {
        if (!isPlaying || detected) return;

        const interval = setInterval(() => {
            setSlow((prev) => {
                const next = prev + 1;
                if (hasCycle && next === listSize) return cycleStart!;
                if (next >= listSize) {
                    setMessage("✅ No cycle detected");
                    setIsPlaying(false);
                    return prev;
                }
                return next;
            });

            setFast((prev) => {
                let next = prev + 2;
                if (hasCycle && next >= listSize) {
                    next = cycleStart! + (next - listSize);
                }
                if (!hasCycle && next >= listSize) {
                    setMessage("✅ No cycle detected");
                    setIsPlaying(false);
                    return prev;
                }
                return next;
            });
        }, 1000 / speed);

        return () => clearInterval(interval);
    }, [isPlaying, detected, hasCycle, cycleStart, listSize, speed]);

    useEffect(() => {
        if (slow === fast && slow > 0) {
            setDetected(true);
            setMessage(`🔄 Cycle detected at position ${slow}!`);
            setIsPlaying(false);
        }
    }, [slow, fast]);

    const handleReset = () => {
        setSlow(0);
        setFast(0);
        setDetected(false);
        setMessage("Detecting cycle...");
        setIsPlaying(true);
    };

    // Build linked list nodes
    const nodes: ListNode[] = Array.from({ length: listSize }, (_, idx) => {
        let color: ListNode["color"] = "default";
        let highlighted = false;

        if (idx === slow || idx === fast) {
            highlighted = true;
        }
        if (detected && idx >= (cycleStart || listSize)) {
            color = "danger";
        }

        return { value: idx + 1, color, highlighted };
    });

    const pointers = [
        { index: slow, label: "Slow", color: "#6366f1" },
        { index: fast, label: "Fast", color: "#14b8a6" },
    ];

    return (
        <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800 glow-border-indigo">
            <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                    Fast & Slow Pointers (Cycle Detection)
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

            <AnimatedLinkedList nodes={nodes} pointers={pointers} />

            {/* Status message */}
            <motion.div
                key={message}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 text-center"
            >
                <div className="px-4 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-mono text-sm">
                    {message}
                    {hasCycle && !detected && " (Cycle starts at " + (cycleStart! + 1) + ")"}
                </div>
            </motion.div>
        </div>
    );
}
