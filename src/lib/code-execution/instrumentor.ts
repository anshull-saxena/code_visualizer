// Simple code instrumentation using regex patterns

export function instrumentCode(code: string): string {
    let instrumented = code;
    let lineNum = 1;

    // Split into lines for line number tracking
    const lines = instrumented.split('\n');
    const instrumentedLines = lines.map((line, idx) => {
        let instrumentedLine = line;

        // Skip comments and empty lines
        if (line.trim().startsWith('//') || line.trim().startsWith('/*') || line.trim() === '') {
            return line;
        }

        // Instrument variable declarations with initialization
        // let x = 5; => let x = _stepper.track('x', 5, lineNum);
        instrumentedLine = instrumentedLine.replace(
            /(let|const|var)\s+(\w+)\s*=\s*([^;]+);/g,
            `$1 $2 = _stepper.track('$2', $3, ${idx + 1});`
        );

        // Instrument standalone assignments  
        // x = 5; => x = _stepper.track('x', 5, lineNum);
        // But avoid double-instrumentation
        if (!instrumentedLine.includes('_stepper.track')) {
            instrumentedLine = instrumentedLine.replace(
                /^(\s*)(\w+)\s*=\s*([^;=]+);/g,
                `$1$2 = _stepper.track('$2', $3, ${idx + 1});`
            );
        }

        return instrumentedLine;
    });

    return instrumentedLines.join('\n');
}

// Extract function body for instrumentation
export function extractFunctionBody(code: string): { setup: string; functionBody: string; functionName: string } {
    const functionMatch = code.match(/function\s+(\w+)\s*\([^)]*\)\s*{([^}]*)}/s);

    if (!functionMatch) {
        // No function found, return whole code as setup
        return {
            setup: code,
            functionBody: '',
            functionName: ''
        };
    }

    const functionName = functionMatch[1];
    const functionBody = functionMatch[2];

    // Everything before and after the function
    const setup = code.replace(functionMatch[0], '');

    return { setup, functionBody, functionName };
}
