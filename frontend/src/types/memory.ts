export interface MemorySource {
    memoryId: number;
    originalTranscript: string;
    createdAt: string;
}

export interface ExtractedTask {
    description: string;
    deadline: string | null;
    status: "pending" | "completed";
}

export interface MemoryExtraction {
    people: { name: string }[];
    projects: { name: string }[];
    technologies: string[];
    facts: string[];
    tasks: ExtractedTask[];
    events: {
        description: string;
        date: string | null;
    }[];
    originalTranscript: string;
}