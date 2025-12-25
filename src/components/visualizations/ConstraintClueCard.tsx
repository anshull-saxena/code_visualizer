"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Lightbulb, Target } from "lucide-react";

interface ConstraintClueCardProps {
    constraint: string;
    hint?: string;
    type?: "constraint" | "insight" | "warning";
}

export function ConstraintClueCard({
    constraint,
    hint,
    type = "constraint",
}: ConstraintClueCardProps) {
    const styles = {
        constraint: {
            bg: "bg-indigo-500/10",
            border: "border-indigo-500/30",
            icon: Target,
            iconColor: "text-indigo-400",
            label: "Constraint Detected",
        },
        insight: {
            bg: "bg-teal-500/10",
            border: "border-teal-500/30",
            icon: Lightbulb,
            iconColor: "text-teal-400",
            label: "Key Insight",
        },
        warning: {
            bg: "bg-amber-500/10",
            border: "border-amber-500/30",
            icon: AlertTriangle,
            iconColor: "text-amber-400",
            label: "Edge Case",
        },
    };

    const style = styles[type];
    const Icon = style.icon;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`
        p-4 rounded-xl ${style.bg} border ${style.border}
        backdrop-blur-sm
      `}
        >
            <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${style.bg}`}>
                    <Icon className={`w-4 h-4 ${style.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-mono uppercase tracking-wider ${style.iconColor}`}>
                            {style.label}
                        </span>
                    </div>
                    <p className="font-mono text-sm text-white mb-1">{constraint}</p>
                    {hint && (
                        <p className="text-xs text-zinc-400 leading-relaxed">{hint}</p>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
