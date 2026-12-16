
export interface ExtractedPerson {
    name: string;
}

export interface ExtractedProject {
    name: string;
}

export interface ExtractedTask {
    description: string;
    deadline: string | null;
    status: "pending" | "completed";
}

export interface ExtractedEvent {
    description: string;
    date: string | null;
}

export interface MemoryExtraction {
    people: ExtractedPerson[];
    projects: ExtractedProject[];
    technologies: string[];
    facts: string[];
    tasks: ExtractedTask[];
    events: ExtractedEvent[];
    originalTranscript: string;
}
