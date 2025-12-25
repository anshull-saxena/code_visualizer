"use client";

import { useState } from "react";
import Editor from "@monaco-editor/react";
import { Play, Pause, RotateCcw, FastForward, Code2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CodePlaygroundProps {
    onClose: () => void;
}

const defaultCode = `// Binary Search Example
function binarySearch(arr, target) {
    let left = 0;
    let right = arr.length - 1;
    
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        
        if (arr[mid] === target) {
            return mid; // Found!
        } else if (arr[mid] < target) {
            left = mid + 1; // Search right half
        } else {
            right = mid - 1; // Search left half
        }
    }
    
    return -1; // Not found
}

// Test
const sortedArray = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
const target = 13;
const result = binarySearch(sortedArray, target);
console.log(\`Found at index: \${result}\`);`;

export function CodePlayground({ onClose }: CodePlaygroundProps) {
    const [code, setCode] = useState(defaultCode);
    const [testCase, setTestCase] = useState("arr: [1,3,5,7,9,11,13,15,17,19], target: 13");
    const [output, setOutput] = useState<string[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [executionSpeed, setExecutionSpeed] = useState(1);

    const handleRun = () => {
        setOutput([]);
        setIsRunning(true);

        try {
            // Create a console mock that captures output
            const consoleLog: string[] = [];
            const mockConsole = {
                log: (...args: any[]) => {
                    consoleLog.push(args.map(String).join(" "));
                },
            };

            // Use Function constructor to execute code in isolated scope
            const fn = new Function("console", code);
            fn(mockConsole);

            setOutput(consoleLog);
            setOutput((prev) => [...prev, "✅ Execution completed successfully"]);
        } catch (error) {
            setOutput([`❌ Error: ${(error as Error).message}`]);
        } finally {
            setIsRunning(false);
        }
    };

    const handleReset = () => {
        setCode(defaultCode);
        setOutput([]);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-6xl h-[80vh] flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                            <Code2 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-white">Code Playground</h2>
                            <p className="text-xs text-zinc-500">
                                Write your algorithm and see it visualize
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                    >
                        ✕
                    </button>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Left: Code Editor */}
                    <div className="flex-1 flex flex-col border-r border-zinc-800">
                        <div className="px-4 py-2 border-b border-zinc-800 bg-zinc-900/50">
                            <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                                JavaScript Editor
                            </span>
                        </div>
                        <div className="flex-1">
                            <Editor
                                height="100%"
                                defaultLanguage="javascript"
                                value={code}
                                onChange={(value) => setCode(value || "")}
                                theme="vs-dark"
                                options={{
                                    minimap: { enabled: false },
                                    fontSize: 14,
                                    fontFamily: "JetBrains Mono, monospace",
                                    lineNumbers: "on",
                                    scrollBeyondLastLine: false,
                                    automaticLayout: true,
                                    tabSize: 2,
                                }}
                            />
                        </div>
                    </div>

                    {/* Right: Controls & Output */}
                    <div className="w-96 flex flex-col">
                        {/* Test Case Input */}
                        <div className="p-4 border-b border-zinc-800">
                            <label className="block text-xs font-mono text-zinc-500 uppercase tracking-wider mb-2">
                                Test Case
                            </label>
                            <textarea
                                value={testCase}
                                onChange={(e) => setTestCase(e.target.value)}
                                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm font-mono text-zinc-200 focus:outline-none focus:border-purple-500 resize-none"
                                rows={3}
                                placeholder="arr: [1,2,3], target: 2"
                            />
                        </div>

                        {/* Controls */}
                        <div className="p-4 border-b border-zinc-800 space-y-3">
                            <div className="flex gap-2">
                                <button
                                    onClick={handleRun}
                                    disabled={isRunning}
                                    className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 rounded-lg text-white font-medium text-sm flex items-center justify-center gap-2 transition-all"
                                >
                                    <Play className="w-4 h-4" />
                                    Run Code
                                </button>
                                <button
                                    onClick={handleReset}
                                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 font-medium text-sm flex items-center justify-center gap-2 transition-colors"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                </button>
                            </div>

                            <div>
                                <label className="block text-xs font-mono text-zinc-500 mb-2">
                                    Speed: {executionSpeed}x
                                </label>
                                <input
                                    type="range"
                                    min="0.5"
                                    max="3"
                                    step="0.5"
                                    value={executionSpeed}
                                    onChange={(e) => setExecutionSpeed(parseFloat(e.target.value))}
                                    className="w-full"
                                />
                            </div>
                        </div>

                        {/* Output Console */}
                        <div className="flex-1 flex flex-col overflow-hidden">
                            <div className="px-4 py-2 border-b border-zinc-800 bg-zinc-900/50">
                                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                                    Console Output
                                </span>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-1 font-mono text-sm">
                                {output.length === 0 ? (
                                    <p className="text-zinc-600 italic">No output yet. Run your code!</p>
                                ) : (
                                    output.map((line, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className={`${line.startsWith("✅")
                                                    ? "text-green-400"
                                                    : line.startsWith("❌")
                                                        ? "text-red-400"
                                                        : "text-zinc-300"
                                                }`}
                                        >
                                            {line}
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}
