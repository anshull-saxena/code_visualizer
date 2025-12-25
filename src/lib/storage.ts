const STORAGE_KEY = "dsa-intuition-state";

export interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: number;
    visualization?: string;
}

export interface Constraint {
    id: string;
    text: string;
    problem: string;
    timestamp: number;
}

export interface AppState {
    messages: Message[];
    constraints: Constraint[];
    currentPhase: number;
    currentProblem: string;
}

const defaultState: AppState = {
    messages: [],
    constraints: [],
    currentPhase: 1,
    currentProblem: "",
};

export const storage = {
    getState: (): AppState => {
        if (typeof window === "undefined") return defaultState;
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) return defaultState;
            return JSON.parse(stored);
        } catch {
            return defaultState;
        }
    },

    setState: (state: AppState): void => {
        if (typeof window === "undefined") return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.error("Failed to save state:", e);
        }
    },

    addMessage: (message: Omit<Message, "id" | "timestamp">): Message => {
        const state = storage.getState();
        const newMessage: Message = {
            ...message,
            id: crypto.randomUUID(),
            timestamp: Date.now(),
        };
        state.messages.push(newMessage);
        storage.setState(state);
        return newMessage;
    },

    addConstraint: (text: string, problem: string): Constraint => {
        const state = storage.getState();
        const newConstraint: Constraint = {
            id: crypto.randomUUID(),
            text,
            problem,
            timestamp: Date.now(),
        };
        // Avoid duplicates
        if (!state.constraints.some((c) => c.text === text)) {
            state.constraints.push(newConstraint);
            storage.setState(state);
        }
        return newConstraint;
    },

    setPhase: (phase: number): void => {
        const state = storage.getState();
        state.currentPhase = phase;
        storage.setState(state);
    },

    setProblem: (problem: string): void => {
        const state = storage.getState();
        state.currentProblem = problem;
        storage.setState(state);
    },

    clearMessages: (): void => {
        const state = storage.getState();
        state.messages = [];
        storage.setState(state);
    },

    clearAll: (): void => {
        if (typeof window === "undefined") return;
        localStorage.removeItem(STORAGE_KEY);
    },
};
