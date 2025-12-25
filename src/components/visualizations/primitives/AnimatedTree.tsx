"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

export interface TreeNode {
    value: number | string;
    left?: TreeNode | null;
    right?: TreeNode | null;
    highlighted?: boolean;
    visited?: boolean;
    color?: "primary" | "secondary" | "success" | "warning" | "danger" | "default";
}

interface AnimatedTreeProps {
    root: TreeNode | null;
    title?: string;
}

const colorMap = {
    primary: "bg-indigo-500 text-white border-indigo-400",
    secondary: "bg-teal-500 text-white border-teal-400",
    success: "bg-green-500 text-white border-green-400",
    warning: "bg-yellow-500 text-black border-yellow-400",
    danger: "bg-red-500 text-white border-red-400",
    default: "bg-zinc-800 text-zinc-300 border-zinc-700",
};

function TreeNodeComponent({ node, x, y, level }: { node: TreeNode; x: number; y: number; level: number }) {
    const color = node.color || "default";
    const spacing = 80 / Math.pow(2, level);

    return (
        <g>
            {/* Left child edge */}
            {node.left && (
                <line
                    x1={x}
                    y1={y}
                    x2={x - spacing}
                    y2={y + 80}
                    stroke="#52525b"
                    strokeWidth="2"
                />
            )}

            {/* Right child edge */}
            {node.right && (
                <line
                    x1={x}
                    y1={y}
                    x2={x + spacing}
                    y2={y + 80}
                    stroke="#52525b"
                    strokeWidth="2"
                />
            )}

            {/* Node circle */}
            <motion.g
                animate={{
                    scale: node.highlighted ? 1.2 : 1,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
                <circle
                    cx={x}
                    cy={y}
                    r="20"
                    className={`${colorMap[color]} stroke-2`}
                    fill={node.visited ? "#10b981" : colorMap[color].split(" ")[0].replace("bg-", "#")}
                />
                <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="text-sm font-mono fill-white"
                >
                    {node.value}
                </text>
            </motion.g>

            {/* Recursively render children */}
            {node.left && (
                <TreeNodeComponent node={node.left} x={x - spacing} y={y + 80} level={level + 1} />
            )}
            {node.right && (
                <TreeNodeComponent node={node.right} x={x + spacing} y={y + 80} level={level + 1} />
            )}
        </g>
    );
}

export function AnimatedTree({ root, title }: AnimatedTreeProps) {
    if (!root) {
        return (
            <div className="text-center text-zinc-500 font-mono">
                Empty tree
            </div>
        );
    }

    return (
        <div className="w-full">
            {title && (
                <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-4">
                    {title}
                </div>
            )}

            <svg
                width="100%"
                height="300"
                viewBox="0 0 400 300"
                className="overflow-visible"
            >
                <TreeNodeComponent node={root} x={200} y={40} level={0} />
            </svg>
        </div>
    );
}
