"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { AnimatedTree, TreeNode } from "../primitives/AnimatedTree";

interface DFSVisualizationProps {
    speed?: number;
    autoPlay?: boolean;
}

export function DFSVisualization({
    speed = 1,
    autoPlay = true,
}: DFSVisualizationProps) {
    // Sample tree
    const initialTree: TreeNode = {
        value: 1,
        left: {
            value: 2,
            left: { value: 4 },
            right: { value: 5 },
        },
        right: {
            value: 3,
            left: { value: 6 },
            right: { value: 7 },
        },
    };

    const [tree, setTree] = useState<TreeNode>(initialTree);
    const [stack, setStack] = useState<number[]>([1]);
    const [visited, setVisited] = useState<number[]>([]);
    const [current, setCurrent] = useState<number | null>(null);
    const [isPlaying, setIsPlaying] = useState(autoPlay);
    const [message, setMessage] = useState("Starting DFS...");

    useEffect(() => {
        if (!isPlaying || stack.length === 0) {
            if (stack.length === 0 && visited.length > 0) {
                setMessage("✅ DFS Complete!");
            }
            return;
        }

        const interval = setInterval(() => {
            setStack((prevStack) => {
                if (prevStack.length === 0) return [];

                const node = prevStack[prevStack.length - 1];
                const rest = prevStack.slice(0, -1);

                setCurrent(node);
                setMessage(`Visiting node ${node}`);

                setVisited((prev) => [...prev, node]);

                // Add children to stack (right then left for correct DFS order)
                const newStack = [...rest];
                if (node === 1) {
                    newStack.push(3, 2); // Right, then left
                } else if (node === 2) {
                    newStack.push(5, 4);
                } else if (node === 3) {
                    newStack.push(7, 6);
                }

                setTimeout(() => setCurrent(null), 500);

                return newStack;
            });
        }, 1200 / speed);

        return () => clearInterval(interval);
    }, [isPlaying, stack, speed]);

    // Update tree to reflect visited state
    const markVisited = (node: TreeNode | null, visitedSet: Set<number>): TreeNode | null => {
        if (!node) return null;
        return {
            ...node,
            visited: visitedSet.has(Number(node.value)),
            highlighted: node.value === current,
            left: markVisited(node.left || null, visitedSet),
            right: markVisited(node.right || null, visitedSet),
        };
    };

    const visitedSet = new Set(visited);
    const displayTree = markVisited(tree, visitedSet);

    const handleReset = () => {
        setTree(initialTree);
        setStack([1]);
        setVisited([]);
        setCurrent(null);
        setMessage("Starting DFS...");
        setIsPlaying(true);
    };

    return (
        <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800 glow-border-purple">
            <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                    Depth-First Search (DFS)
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

            <AnimatedTree root={displayTree} />

            {/* Stack and visited status */}
            <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-zinc-500 w-20">Stack:</span>
                    <div className="flex gap-2">
                        {stack.length > 0 ? (
                            stack.map((node, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-500 text-purple-300 flex items-center justify-center font-mono text-sm"
                                >
                                    {node}
                                </motion.div>
                            ))
                        ) : (
                            <span className="text-zinc-600 text-sm">Empty</span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-zinc-500 w-20">Visited:</span>
                    <div className="flex gap-2 flex-wrap">
                        {visited.map((node, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-8 h-8 rounded-lg bg-green-500/20 border border-green-500 text-green-300 flex items-center justify-center font-mono text-sm"
                            >
                                {node}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Status message */}
            <motion.div
                key={message}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 text-center"
            >
                <div className="px-4 py-2 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 font-mono text-sm">
                    {message}
                </div>
            </motion.div>
        </div>
    );
}
