"use client";

import { motion } from "framer-motion";
import { HelpCircle, Zap, RotateCcw, ArrowRight } from "lucide-react";

interface SuggestionChipsProps {
    onSuggestionClick: (suggestion: string) => void;
    currentPhase: number;
}

const phaseBasedSuggestions: Record<number, string[]> = {
    1: [
        "What's the core question here?",
        "What can I ignore?",
        "Simplify this for me",
    ],
    2: [
        "What do these constraints mean?",
        "Why this specific limit?",
        "What about edge cases?",
    ],
    3: [
        "Give me a metaphor",
        "How can I visualize this?",
        "What objects are moving?",
    ],
    4: [
        "What must always be true?",
        "What patterns emerge?",
        "What changes, what stays?",
    ],
    5: [
        "What if the input is empty?",
        "What happens at boundaries?",
        "Guide me to the next step",
    ],
};

export function SuggestionChips({
    onSuggestionClick,
    currentPhase,
}: SuggestionChipsProps) {
    const suggestions = phaseBasedSuggestions[currentPhase] || phaseBasedSuggestions[1];

    const icons = [HelpCircle, Zap, ArrowRight];

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap gap-2 justify-center px-4 pb-2"
        >
            {suggestions.map((suggestion, idx) => {
                const Icon = icons[idx % icons.length];
                return (
                    <motion.button
                        key={suggestion}
                        onClick={() => onSuggestionClick(suggestion)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="
              inline-flex items-center gap-1.5 px-3 py-1.5
              text-xs text-zinc-400 font-medium
              rounded-full bg-zinc-900/50 border border-zinc-800
              hover:border-zinc-700 hover:text-zinc-300
              transition-colors
            "
                    >
                        <Icon className="w-3 h-3" />
                        {suggestion}
                    </motion.button>
                );
            })}
            <motion.button
                onClick={() => onSuggestionClick("Let's start fresh with a new problem")}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="
          inline-flex items-center gap-1.5 px-3 py-1.5
          text-xs text-zinc-500 font-medium
          rounded-full border border-dashed border-zinc-800
          hover:border-zinc-700 hover:text-zinc-400
          transition-colors
        "
            >
                <RotateCcw className="w-3 h-3" />
                New Problem
            </motion.button>
        </motion.div>
    );
}
