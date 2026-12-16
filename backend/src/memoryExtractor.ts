
import { MemoryExtraction } from "./memoryTypes";

export function extractMemory(transcript: string): MemoryExtraction {
    const text = transcript.trim();

    const extraction: MemoryExtraction = {
        people: [],
        projects: [],
        facts: [],
        tasks: [],
        events: [],
        originalTranscript: text,
    };

    // Detect project names
    const projectMatch = text.match(/\b(Stratum|Nexa|Acadexa)\b/gi);

    if (projectMatch) {
        [...new Set(projectMatch)].forEach((name) => {
            extraction.projects.push({ name });
        });
    }

    // Detect people's names in the demo sentence
    const personMatch = text.match(/\bKarthik\b/gi);

    if (personMatch) {
        [...new Set(personMatch)].forEach((name) => {
            extraction.people.push({ name });
        });
    }

    // Detect tasks
    if (/discuss/i.test(text)) {
        extraction.tasks.push({
            description: "Discuss the project with Karthik",
            deadline: null,
            status: "pending",
        });
    }

    if (/share|submit|send/i.test(text)) {
        extraction.tasks.push({
            description: "Share the frontend progress report",
            deadline: /\bFriday\b/i.test(text) ? "Friday" : null,
            status: "pending",
        });
    }

    return extraction;
}
