import { apiRequest } from "./api";
import type { MemoryExtraction } from "../types/memory";

export const memoryService = {
    transcribe: async (audio: Blob) => {
        const formData = new FormData();

        formData.append("audio", audio, "nexa-recording.m4a");

        return apiRequest<{
            success: boolean;
            transcript: string;
        }>("/api/transcribe", {
            method: "POST",
            body: formData,
        });
    },

    save: (transcript: string) =>
        apiRequest<{
            success: boolean;
            duplicate?: boolean;
            extraction: MemoryExtraction;
        }>("/api/memory/extract", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ transcript }),
        }),

    ask: (question: string) =>
        apiRequest<{
            success: boolean;
            answer: string;
            sources: import("../types/memory").MemorySource[];
        }>(
            `/api/memory/ask?q=${encodeURIComponent(question)}`
        ),
};