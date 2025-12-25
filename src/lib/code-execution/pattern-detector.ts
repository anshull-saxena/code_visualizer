// Detect algorithm patterns from variable names and operations

export type AlgorithmPattern =
    | 'binary_search'
    | 'two_pointers'
    | 'fast_slow'
    | 'array_iteration'
    | 'stack'
    | 'unknown';

export interface PatternDetectionResult {
    pattern: AlgorithmPattern;
    confidence: number;
    pointerVariables?: string[];
    arrayVariable?: string;
}

export function detectPattern(variables: Map<string, any>): PatternDetectionResult {
    const varNames = Array.from(variables.keys()).map(v => v.toLowerCase());
    const varEntries = Array.from(variables.entries());

    // Find array variables
    const arrayVar = varEntries.find(([_, val]) => Array.isArray(val))?.[0];

    // Binary Search: left, right, mid
    if (varNames.includes('left') && varNames.includes('right') && varNames.includes('mid')) {
        return {
            pattern: 'binary_search',
            confidence: 0.95,
            pointerVariables: ['left', 'mid', 'right'],
            arrayVariable: arrayVar
        };
    }

    // Two Pointers: left/right OR i/j with specific pattern
    if ((varNames.includes('left') && varNames.includes('right')) ||
        (varNames.includes('i') && varNames.includes('j'))) {
        return {
            pattern: 'two_pointers',
            confidence: 0.85,
            pointerVariables: varNames.includes('left') ? ['left', 'right'] : ['i', 'j'],
            arrayVariable: arrayVar
        };
    }

    // Fast/Slow Pointers: fast, slow
    if (varNames.includes('fast') && varNames.includes('slow')) {
        return {
            pattern: 'fast_slow',
            confidence: 0.90,
            pointerVariables: ['slow', 'fast'],
            arrayVariable: arrayVar
        };
    }

    // Simple array iteration: i or index with array
    if ((varNames.includes('i') || varNames.includes('index')) && arrayVar) {
        return {
            pattern: 'array_iteration',
            confidence: 0.70,
            pointerVariables: [varNames.includes('i') ? 'i' : 'index'],
            arrayVariable: arrayVar
        };
    }

    // Stack operations
    if (varNames.includes('stack')) {
        return {
            pattern: 'stack',
            confidence: 0.80,
            pointerVariables: []
        };
    }

    return {
        pattern: 'unknown',
        confidence: 0,
        pointerVariables: [],
        arrayVariable: arrayVar
    };
}
