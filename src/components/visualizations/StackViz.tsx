"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

interface StackVizProps {
    maxSize?: number;
    autoDemo?: boolean;
}

export function StackViz({ maxSize = 6, autoDemo = false }: StackVizProps) {
    const [stack, setStack] = useState<number[]>([3, 7, 2]);
    const [inputValue, setInputValue] = useState("");
    const [lastAction, setLastAction] = useState<string>("");

    const push = (value: number) => {
        if (stack.length >= maxSize) {
            setLastAction("Stack Overflow! Cannot push.");
            return;
        }
        setStack([...stack, value]);
        setLastAction(`Pushed ${value}`);
    };

    const pop = () => {
        if (stack.length === 0) {
            setLastAction("Stack Underflow! Nothing to pop.");
            return;
        }
        const poppedValue = stack[stack.length - 1];
        setStack(stack.slice(0, -1));
        setLastAction(`Popped ${poppedValue}`);
    };

    const peek = () => {
        if (stack.length === 0) {
            setLastAction("Stack is empty!");
            return;
        }
        setLastAction(`Top element: ${stack[stack.length - 1]}`);
    };

    const handlePush = () => {
        const value = parseInt(inputValue);
        if (!isNaN(value)) {
            push(value);
            setInputValue("");
        }
    };

    return (
        <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800 glow-border-indigo">
            <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                    Stack Visualization (LIFO)
                </span>
                <span className="text-xs font-mono text-zinc-600">
                    Size: {stack.length}/{maxSize}
                </span>
            </div>

            {/* Stack visual */}
            <div className="flex flex-col-reverse items-center gap-1 min-h-[200px] mb-4 py-4">
                <div className="w-32 h-2 rounded-full bg-zinc-700" /> {/* Base */}

                <AnimatePresence mode="popLayout">
                    {stack.map((value, idx) => (
                        <motion.div
                            key={`${idx}-${value}`}
                            initial={{ opacity: 0, y: -50, scale: 0.8 }}
                            animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                                backgroundColor: idx === stack.length - 1 ? "#6366f1" : "#3f3f46"
                            }}
                            exit={{ opacity: 0, x: 100, scale: 0.5 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className={`
                w-28 h-10 rounded-lg flex items-center justify-center font-mono text-sm
                ${idx === stack.length - 1 ? "text-white ring-2 ring-indigo-400/50" : "text-zinc-300"}
              `}
                        >
                            {value}
                            {idx === stack.length - 1 && (
                                <motion.span
                                    className="absolute -right-12 text-xs text-indigo-400"
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                >
                                    ← TOP
                                </motion.span>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                {stack.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-zinc-600 font-mono text-sm"
                    >
                        Empty Stack
                    </motion.div>
                )}
            </div>

            {/* Controls */}
            <div className="flex flex-wrap gap-2 justify-center mb-3">
                <input
                    type="number"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handlePush()}
                    placeholder="Value"
                    className="w-20 px-3 py-1.5 text-sm font-mono rounded-lg bg-zinc-800 border border-zinc-700 
                     text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                <button
                    onClick={handlePush}
                    className="px-4 py-1.5 text-sm font-mono rounded-lg bg-indigo-600 hover:bg-indigo-500 
                     text-white transition-colors"
                >
                    Push
                </button>
                <button
                    onClick={pop}
                    className="px-4 py-1.5 text-sm font-mono rounded-lg bg-zinc-700 hover:bg-zinc-600 
                     text-white transition-colors"
                >
                    Pop
                </button>
                <button
                    onClick={peek}
                    className="px-4 py-1.5 text-sm font-mono rounded-lg bg-zinc-800 hover:bg-zinc-700 
                     text-zinc-300 transition-colors border border-zinc-700"
                >
                    Peek
                </button>
            </div>

            {/* Status */}
            <AnimatePresence mode="wait">
                {lastAction && (
                    <motion.div
                        key={lastAction}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-center text-xs font-mono text-zinc-400"
                    >
                        {lastAction}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
