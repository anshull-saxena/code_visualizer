// Code execution stepper that tracks variables and enables step-by-step execution

export interface ExecutionState {
    currentLine: number;
    variables: Map<string, any>;
    arrayStates: Map<string, any[]>;
    stepIndex: number;
}

export interface StepInfo {
    line: number;
    variables: Record<string, any>;
    arrays: Record<string, any[]>;
    action: string;
}

export class CodeStepper {
    private steps: StepInfo[] = [];
    private currentStep: number = 0;
    public variables: Map<string, any> = new Map();
    public arrays: Map<string, any[]> = new Map();

    // Track a variable assignment
    track(name: string, value: any, line: number, action: string = 'assign'): any {
        // Store the variable
        this.variables.set(name, value);

        // If it's an array, store separately for visualization
        if (Array.isArray(value)) {
            this.arrays.set(name, value);
        }

        // Record this step
        this.steps.push({
            line,
            variables: Object.fromEntries(this.variables),
            arrays: Object.fromEntries(this.arrays),
            action: `${action} ${name} = ${JSON.stringify(value)}`
        });

        return value;
    }

    // Track an array access
    trackArrayAccess(arrayName: string, index: number, line: number): any {
        const arr = this.arrays.get(arrayName);
        if (!arr) return undefined;

        this.steps.push({
            line,
            variables: Object.fromEntries(this.variables),
            arrays: Object.fromEntries(this.arrays),
            action: `access ${arrayName}[${index}]`
        });

        return arr[index];
    }

    // Get all recorded steps
    getSteps(): StepInfo[] {
        return this.steps;
    }

    // Get specific step
    getStep(index: number): StepInfo | null {
        return this.steps[index] || null;
    }

    // Get current execution state
    getCurrentState(): ExecutionState {
        const step = this.steps[this.currentStep];
        return {
            currentLine: step?.line || 0,
            variables: new Map(Object.entries(step?.variables || {})),
            arrayStates: new Map(Object.entries(step?.arrays || {})),
            stepIndex: this.currentStep
        };
    }

    // Navigate steps
    nextStep(): ExecutionState | null {
        if (this.currentStep < this.steps.length - 1) {
            this.currentStep++;
            return this.getCurrentState();
        }
        return null;
    }

    previousStep(): ExecutionState | null {
        if (this.currentStep > 0) {
            this.currentStep--;
            return this.getCurrentState();
        }
        return null;
    }

    reset() {
        this.currentStep = 0;
        this.steps = [];
        this.variables.clear();
        this.arrays.clear();
    }
}
