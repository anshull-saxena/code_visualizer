"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { AnimatedArray, ArrayElement } from "../primitives/AnimatedArray";

interface BinarySearchProps {
    array?: number[];
    target?: number;
    speed?: number;
    autoPlay?: boolean;
}

export function BinarySearch({
    array = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19],
    target = 13,
    speed = 1,
    autoPlay = true,
}: BinarySearchProps) {
    const [left, setLeft] = useState(0);
    const [right, setRight] = useState(array.length - 1);
    const [mid, setMid] = useState(Math.floor((0 + array.length - 1) / 2));
    const [found, setFound] = useState(false);
    const [isPlaying, setIsPlaying] = useState(autoPlay);
    const [message, setMessage] = useState("Searching...");

    useEffect(() => {
        if (!isPlaying || found) return;

        const interval = setInterval(() => {
            setMid(Math.floor((left + right) / 2));

            if (left > right) {
                setMessage("❌ Target not found");
                setIsPlaying(false);
                return;
            }

            const currentMid = Math.floor((left + right) / 2);

            if (array[currentMid] === target) {
                setFound(true);
                setMessage(`✅ Found ${target} at index ${currentMid}!`);
                setIsPlaying(false);
            } else if (array[currentMid] < target) {
                setMessage(`${array[currentMid]} < ${target}, search right →`);
                setLeft(currentMid + 1);
            } else {
                setMessage(`${array[currentMid]} > ${target}, search left ←`);
                setRight(currentMid - 1);
            }
        }, 1500 / speed);

        return () => clearInterval(interval);
    }, [isPlaying, left, right, found, array, target, speed]);

    const handleReset = () => {
        setLeft(0);
        setRight(array.length - 1);
        setMid(Math.floor((0 + array.length - 1) / 2));
        setFound(false);
        setMessage("Searching...");
        setIsPlaying(true);
    };

    // Build array elements with colors
    const elements: ArrayElement[] = array.map((val, idx) => {
        let color: ArrayElement["color"] = "default";
        let highlighted = false;

        if (idx === mid && !found) {
            color = "info";
            highlighted = true;
        } else if (found && idx === mid) {
            color = "success";
            highlighted = true;
        } else if (idx < left || idx > right) {
            color = "default";
        }

        return { value: val, color, highlighted };
    });

    const pointers = [
        { index: left, label: "Left", color: "#6366f1" },
        { index: mid, label: "Mid", color: "#3b82f6" },
        { index: right, label: "Right", color: "#14b8a6" },
    ];

    return (
        <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800 glow-border-blue">
            <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                    Binary Search Visualization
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

            <AnimatedArray
                elements={elements}
                pointers={pointers}
                highlightRange={{ start: left, end: right }}
            />

            {/* Status message */}
            <motion.div
                key={message}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 text-center"
            >
                <div className="px-4 py-2 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-300 font-mono text-sm">
                    Target: <span className="text-white font-bold">{target}</span> | {message}
                </div>
            </motion.div>
        </div>
    );
}
