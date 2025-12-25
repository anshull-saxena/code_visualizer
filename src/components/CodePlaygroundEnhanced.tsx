"use client";

import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import { Play, Pause, RotateCcw, SkipForward, SkipBack, Code2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CodeStepper } from "@/lib/code-execution/stepper";
import { instrumentCode } from "@/lib/code-execution/instrumentor";
import { detectPattern } from "@/lib/code-execution/pattern-detector";
import { AnimatedArray, ArrayElement } from "./visualizations/primitives/AnimatedArray";

interface CodePlaygroundEnhancedProps {
    onClose: () => void;
}

const defaultCode = `// Binary Search - Watch it animate!
function binarySearch(arr, target) {
    let left = 0;
    let right = arr.length - 1;
    
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        
        if (arr[mid] === target) {
            return mid;
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    
    return -1;
}

const sortedArray = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
const target = 13;
const result = binarySearch(sortedArray, target);
console.log(\`Found at index: \${result}\`);`;

export function CodePlaygroundEnhanced({ onClose }: CodePlaygroundEnhancedProps) {
    const [code, setCode] = useState(defaultCode);
    const [stepper] = useState(() => new CodeStepper());
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [executionSpeed, setExecutionSpeed] = useState(1);
    const [output, setOutput] = useState<string[]>([]);
    const [hasExecuted, setHasExecuted] = useState(false);
    const [editorInstance, setEditorInstance] = useState<any>(null);
    const [monacoInstance, setMonacoInstance] = useState<any>(null);

    // Get current state for visualization
    const currentStep = stepper.getStep(currentStepIndex);

    // Auto-play when playing
    useEffect(() => {
        if (!isPlaying || !hasExecuted) return;

        const interval = setInterval(() => {
            const nextState = stepper.nextStep();
            if (nextState) {
                setCurrentStepIndex(prev => prev + 1);
            } else {
                setIsPlaying(false);
            }
        }, 1000 / executionSpeed);

        return () => clearInterval(interval);
    }, [isPlaying, currentStepIndex, executionSpeed, stepper, hasExecuted]);

    // Highlight current line in Monaco
    useEffect(() => {
        if (!editorInstance || !monacoInstance || !currentStep) return;

        const lineNumber = currentStep.line;
        const decorations = editorInstance.deltaDecorations(
            [],
            [
                {
                    range: new monacoInstance.Range(lineNumber, 1, lineNumber, 1),
                    options: {
                        isWholeLine: true,
                        className: 'current-line-highlight',
                        glyphMarginClassName: 'current-line-glyph',
                        overviewRuler: {
                            color: '#facc15',
                            position: monacoInstance.editor.OverviewRulerLane.Full
                        }
                    }
                }
            ]
        );

        // Scroll to line
        editorInstance.revealLineInCenter(lineNumber);

        return () => {
            editorInstance.deltaDecorations(decorations, []);
        };
    }, [currentStep, editorInstance, monacoInstance]);

    const executeCode = () => {
        setOutput([]);
        stepper.reset();
        setCurrentStepIndex(0);
        setHasExecuted(false);

        try {
            const consoleLog: string[] = [];
            const mockConsole = {
                log: (...args: any[]) => {
                    consoleLog.push(args.map(String).join(" "));
                },
            };

            // Instrument and execute
            const instrumented = instrumentCode(code);

            // Create execution context
            const fn = new Function("_stepper", "console", instrumented);
            fn(stepper, mockConsole);

            setOutput(consoleLog);
            setOutput(prev => [...prev, `✅ Recorded ${stepper.getSteps().length} execution steps`]);
            setHasExecuted(true);
            setIsPlaying(true);
        } catch (error) {
            setOutput([`❌ Error: ${(error as Error).message}`]);
        }
    };

    const handleNext = () => {
        const nextState = stepper.nextStep();
        if (nextState) {
            setCurrentStepIndex(prev => prev + 1);
        }
    };

    const handlePrevious = () => {
        const prevState = stepper.previousStep();
        if (prevState) {
            setCurrentStepIndex(prev => prev - 1);
        }
    };

    const handleReset = () => {
        stepper.reset();
        setCurrentStepIndex(0);
        setIsPlaying(false);
        setHasExecuted(false);
        setOutput([]);
    };

    // Pattern detection for visualization
    const pattern = currentStep ? detectPattern(new Map(Object.entries(currentStep.variables))) : null;

    // Build visualization
    let visualization = null;
    if (currentStep && pattern) {
        const arrayVar = pattern.arrayVariable;
        const arrayData = arrayVar ? currentStep.arrays[arrayVar] : null;

        if (arrayData && (pattern.pattern === 'binary_search' || pattern.pattern === 'two_pointers' || pattern.pattern === 'array_iteration')) {
            // Get pointer indices to highlight those elements
            const pointerIndices = new Set<number>();
            (pattern.pointerVariables || []).forEach(varName => {
                const index = currentStep.variables[varName];
                if (typeof index === 'number' && index >= 0 && index < arrayData.length) {
                    pointerIndices.add(index);
                }
            });

            const elements: ArrayElement[] = arrayData.map((val, idx) => ({
                value: val,
                highlighted: pointerIndices.has(idx),
                color: "default" as const,
            }));

            const pointers = (pattern.pointerVariables || []).map(varName => {
                const index = currentStep.variables[varName];
                return {
                    index: typeof index === 'number' ? index : 0,
                    label: varName,
                    color: varName === 'left' ? '#6366f1' : varName === 'mid' ? '#3b82f6' : '#14b8a6',
                };
            });

            visualization = (
                <AnimatedArray
                    elements={elements}
                    pointers={pointers.filter(p => p.index >= 0 && p.index < elements.length)}
                    showIndices={true}
                />
            );
        }
    }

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
                className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-7xl h-[85vh] flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-gradient-to-r from-purple-950/50 to-pink-950/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                            <Code2 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-white">Live Code Animation</h2>
                            <p className="text-xs text-zinc-400">
                                Step through your code and watch it come alive!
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

                {/* Main Content - 3 Column Layout */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Left: Editor (40%) */}
                    <div className="w-2/5 flex flex-col border-r border-zinc-800">
                        <div className="px-4 py-2 border-b border-zinc-800 bg-zinc-900/50 flex items-center justify-between">
                            <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                                Code Editor
                            </span>
                            {currentStep && (
                                <span className="text-xs font-mono text-purple-400">
                                    Line {currentStep.line}
                                </span>
                            )}
                        </div>
                        <div className="flex-1">
                            <Editor
                                height="100%"
                                defaultLanguage="javascript"
                                value={code}
                                onChange={(value) => setCode(value || "")}
                                onMount={(editor, monaco) => {
                                    setEditorInstance(editor);
                                    setMonacoInstance(monaco);
                                }}
                                theme="vs-dark"
                                options={{
                                    minimap: { enabled: false },
                                    fontSize: 13,
                                    fontFamily: "JetBrains Mono, monospace",
                                    lineNumbers: "on",
                                    scrollBeyondLastLine: false,
                                    automaticLayout: true,
                                    tabSize: 2,
                                    readOnly: hasExecuted,
                                }}
                            />
                        </div>
                    </div>

                    {/* Middle: Visualization (35%) */}
                    <div className="flex-1 flex flex-col border-r border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950">
                        <div className="px-4 py-2 border-b border-zinc-800 bg-zinc-900/50">
                            <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                                Live Visualization
                            </span>
                            {pattern && (
                                <div className="text-xs text-purple-400 mt-1">
                                    Detected: {pattern.pattern.replace('_', ' ')}
                                </div>
                            )}
                        </div>
                        <div className="flex-1 flex items-center justify-center p-6">
                            {visualization ? (
                                <motion.div
                                    initial={false}
                                    className="w-full"
                                >
                                    {visualization}
                                </motion.div>
                            ) : (
                                <div className="text-center text-zinc-600">
                                    <Play className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                    <p>Run your code to see animation</p>
                                </div>
                            )}
                        </div>

                        {/* Variable Watcher */}
                        {currentStep && (
                            <div className="border-t border-zinc-800 p-4 max-h-32 overflow-y-auto bg-zinc-900/30">
                                <div className="text-xs font-mono text-zinc-500 mb-2 uppercase tracking-wider">Variables</div>
                                <div className="grid grid-cols-2 gap-2">
                                    {Object.entries(currentStep.variables).map(([key, value]) => (
                                        <motion.div
                                            key={key}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="flex items-center gap-2 text-xs font-mono"
                                        >
                                            <span className="text-purple-400">{key}:</span>
                                            <span className="text-zinc-300">{JSON.stringify(value)}</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Controls (25%) */}
                    <div className="w-1/4 flex flex-col bg-zinc-950/50">
                        {/* Execution Controls */}
                        <div className="p-4 border-b border-zinc-800 space-y-4">
                            <button
                                onClick={executeCode}
                                className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg text-white font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl"
                            >
                                <Play className="w-4 h-4" />
                                Execute & Animate
                            </button>

                            {hasExecuted && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={handlePrevious}
                                        className="flex-1 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 flex items-center justify-center gap-1 transition-colors"
                                    >
                                        <SkipBack className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => setIsPlaying(!isPlaying)}
                                        className="flex-1 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 flex items-center justify-center gap-1 transition-colors"
                                    >
                                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                    </button>
                                    <button
                                        onClick={handleNext}
                                        className="flex-1 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 flex items-center justify-center gap-1 transition-colors"
                                    >
                                        <SkipForward className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={handleReset}
                                        className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 flex items-center justify-center transition-colors"
                                    >
                                        <RotateCcw className="w-4 h-4" />
                                    </button>
                                </div>
                            )}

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

                            {hasExecuted && (
                                <div className="text-center text-xs font-mono text-zinc-500">
                                    Step {currentStepIndex + 1} / {stepper.getSteps().length}
                                </div>
                            )}
                        </div>

                        {/* Console Output */}
                        <div className="flex-1 flex flex-col overflow-hidden">
                            <div className="px-4 py-2 border-b border-zinc-800 bg-zinc-900/50">
                                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                                    Console
                                </span>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-1 font-mono text-xs">
                                {output.length === 0 ? (
                                    <p className="text-zinc-600 italic">Ready to execute...</p>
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
