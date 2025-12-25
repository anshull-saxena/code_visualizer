"use client";

import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Trash2, Target, Lightbulb, ChevronRight } from "lucide-react";
import { Constraint } from "@/lib/storage";

interface DetectiveNotebookProps {
    constraints: Constraint[];
    currentPhase: number;
    onClearConstraints: () => void;
}

const phases = [
    { id: 1, name: "Reframe", desc: "Understand the problem" },
    { id: 2, name: "Hints", desc: "What constraints tell us" },
    { id: 3, name: "Model", desc: "Build a mental model" },
    { id: 4, name: "Patterns", desc: "Identify invariants" },
    { id: 5, name: "Direction", desc: "Guided discovery" },
];

export function DetectiveNotebook({
    constraints,
    currentPhase,
    onClearConstraints,
}: DetectiveNotebookProps) {
    return (
        <div className="w-72 h-full border-r border-zinc-800 bg-zinc-950/50 flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-zinc-800">
                <div className="flex items-center gap-2 mb-1">
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                    <h2 className="font-medium text-sm text-white">Detective&apos;s Notebook</h2>
                </div>
                <p className="text-xs text-zinc-500">Track your discoveries</p>
            </div>

            {/* Phase tracker */}
            <div className="p-4 border-b border-zinc-800">
                <h3 className="text-xs font-mono text-zinc-600 uppercase tracking-wider mb-3">
                    Learning Phase
                </h3>
                <div className="space-y-1">
                    {phases.map((phase) => (
                        <motion.div
                            key={phase.id}
                            className={`
                flex items-center gap-2 px-3 py-2 rounded-lg text-xs
                transition-colors duration-200
                ${phase.id === currentPhase
                                    ? "bg-indigo-500/10 border border-indigo-500/30 text-indigo-300"
                                    : phase.id < currentPhase
                                        ? "text-zinc-500"
                                        : "text-zinc-600"
                                }
              `}
                        >
                            <div
                                className={`
                  w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono
                  ${phase.id === currentPhase
                                        ? "bg-indigo-500 text-white"
                                        : phase.id < currentPhase
                                            ? "bg-zinc-700 text-zinc-400"
                                            : "bg-zinc-800/50 text-zinc-600"
                                    }
                `}
                            >
                                {phase.id}
                            </div>
                            <div className="flex-1">
                                <div className="font-medium">{phase.name}</div>
                            </div>
                            {phase.id === currentPhase && (
                                <ChevronRight className="w-3 h-3 text-indigo-400" />
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Constraints list */}
            <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-mono text-zinc-600 uppercase tracking-wider">
                        Clues Found
                    </h3>
                    {constraints.length > 0 && (
                        <button
                            onClick={onClearConstraints}
                            className="p-1 rounded hover:bg-zinc-800 text-zinc-600 hover:text-zinc-400 transition-colors"
                        >
                            <Trash2 className="w-3 h-3" />
                        </button>
                    )}
                </div>

                <AnimatePresence mode="popLayout">
                    {constraints.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-xs text-zinc-600 text-center py-8"
                        >
                            <Target className="w-8 h-8 mx-auto mb-2 text-zinc-700" />
                            No clues yet.
                            <br />
                            Share a problem to start!
                        </motion.div>
                    ) : (
                        <div className="space-y-2">
                            {constraints.map((constraint) => (
                                <motion.div
                                    key={constraint.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800"
                                >
                                    <div className="flex items-start gap-2">
                                        <Lightbulb className="w-3 h-3 text-amber-400 mt-0.5 flex-shrink-0" />
                                        <p className="text-xs text-zinc-300 font-mono leading-relaxed">
                                            {constraint.text}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
