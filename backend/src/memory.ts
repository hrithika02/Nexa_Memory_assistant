
import { Router, Request, Response } from "express";
import { extractMemoryWithAI } from "./memoryAI";
import db from "./database";
import { generateMemoryAnswer } from "./memoryAnswer";

const router = Router();

// Extract and save memories using AI
router.post(
    "/extract",
    async (req: Request, res: Response) => {
        try {
            const { transcript } = req.body;

            if (
                typeof transcript !== "string" ||
                !transcript.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid transcript.",
                });
            }

            // Normalize transcript to detect duplicates
            const normalizedTranscript = transcript
                .trim()
                .replace(/\s+/g, " ")
                .toLowerCase();

            // Check whether transcript already exists
            const existingMemory = db.prepare(`
                SELECT id, original_transcript, created_at
                FROM memories
                WHERE LOWER(
                    TRIM(
                        REPLACE(
                            original_transcript,
                            char(10),
                            ' '
                        )
                    )
                ) = ?
            `).all(normalizedTranscript) as any[];

            if (existingMemory.length > 0) {
                return res.status(200).json({
                    success: true,
                    duplicate: true,
                    message: "This memory already exists!",
                    memoryId: existingMemory[0].id,
                    extraction: null,
                });
            }

            // Extract structured memories using AI
            const extraction = await extractMemoryWithAI(transcript);

            // Save extracted memory into SQLite
            const result = db.prepare(`
                INSERT INTO memories (
                    original_transcript,
                    people,
                    projects,
                    technologies,
                    facts,
                    tasks,
                    events
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(
                extraction.originalTranscript,
                JSON.stringify(extraction.people),
                JSON.stringify(extraction.projects),
                JSON.stringify(extraction.technologies),
                JSON.stringify(extraction.facts),
                JSON.stringify(extraction.tasks),
                JSON.stringify(extraction.events)
            );

            return res.status(200).json({
                success: true,
                message: "Memory saved successfully!",
                memoryId: result.lastInsertRowid,
                extraction,
            });

        } catch (error) {
            console.error("Memory extraction error:", error);

            return res.status(500).json({
                success: false,
                message: "Memory extraction failed.",
            });
        }
    }
);

// Retrieve all memories
router.get("/all", (req: Request, res: Response) => {
    try {
        const memories = db.prepare(`
            SELECT * FROM memories
            ORDER BY created_at DESC
        `).all() as any[];

        const formattedMemories = memories.map((memory: any) => ({
            ...memory,
            people: JSON.parse(memory.people),
            projects: JSON.parse(memory.projects),
            technologies: JSON.parse(memory.technologies || "[]"),
            facts: JSON.parse(memory.facts),
            tasks: JSON.parse(memory.tasks),
            events: JSON.parse(memory.events),
        }));

        return res.status(200).json({
            success: true,
            count: formattedMemories.length,
            memories: formattedMemories,
        });

    } catch (error) {
        console.error("Memory retrieval error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve memories.",
        });
    }
});

// Search memories
router.get("/search", (req: Request, res: Response) => {
    try {
        const query = String(req.query.q || "").trim();

        if (!query) {
            return res.status(400).json({
                success: false,
                message: "Please provide a search query.",
            });
        }

        const pattern = `%${query.toLowerCase()}%`;

        const memories = db.prepare(`
            SELECT * FROM memories
            WHERE
                LOWER(original_transcript) LIKE ?
                OR LOWER(people) LIKE ?
                OR LOWER(projects) LIKE ?
                OR LOWER(technologies) LIKE ?
                OR LOWER(tasks) LIKE ?
            ORDER BY created_at DESC
        `).all(
            pattern,
            pattern,
            pattern,
            pattern,
            pattern
        ) as any[];

        const formattedMemories = memories.map((memory: any) => ({
            ...memory,
            people: JSON.parse(memory.people),
            projects: JSON.parse(memory.projects),
            technologies: JSON.parse(memory.technologies || "[]"),
            facts: JSON.parse(memory.facts),
            tasks: JSON.parse(memory.tasks),
            events: JSON.parse(memory.events),
        }));

        return res.status(200).json({
            success: true,
            query,
            count: formattedMemories.length,
            memories: formattedMemories,
        });

    } catch (error) {
        console.error("Memory search error:", error);

        return res.status(500).json({
            success: false,
            message: "Memory search failed.",
        });
    }
});

// Ask Nexa about stored memories
router.get("/ask", async (req: Request, res: Response) => {
    try {
        const query = String(req.query.q || "").trim();

        if (!query) {
            return res.status(400).json({
                success: false,
                message: "Please ask a question.",
            });
        }

        const stopWords = [
            "what", "did", "i", "need", "to", "do",
            "the", "a", "an", "is", "was", "with",
            "my", "me", "about", "which", "who",
            "when", "where", "how", "can", "could"
        ];

        const keywords = query
            .toLowerCase()
            .replace(/[?!.,]/g, "")
            .split(/\s+/)
            .filter(word =>
                word.length > 2 && !stopWords.includes(word)
            );

        if (keywords.length === 0) {
            return res.status(200).json({
                success: true,
                question: query,
                answer: "Please ask a more specific question.",
                memoriesFound: 0,
            });
        }

        const conditions = keywords.map(() => `
            LOWER(original_transcript) LIKE ?
            OR LOWER(people) LIKE ?
            OR LOWER(projects) LIKE ?
            OR LOWER(technologies) LIKE ?
            OR LOWER(tasks) LIKE ?
        `);

        const memories = db.prepare(`
            SELECT * FROM memories
            WHERE ${conditions.join(" OR ")}
            ORDER BY created_at DESC
        `).all(
            ...keywords.flatMap(keyword => {
                const pattern = `%${keyword}%`;
                return [
                    pattern,
                    pattern,
                    pattern,
                    pattern,
                    pattern
                ];
            })
        ) as any[];

        const formattedMemories = memories.map((memory: any) => ({
            people: JSON.parse(memory.people),
            projects: JSON.parse(memory.projects),
            technologies: JSON.parse(memory.technologies || "[]"),
            facts: JSON.parse(memory.facts),
            tasks: JSON.parse(memory.tasks),
            events: JSON.parse(memory.events),
            originalTranscript: memory.original_transcript,
        }));

        const answer = await generateMemoryAnswer(
            query,
            formattedMemories
        );

        return res.status(200).json({
            success: true,
            question: query,
            answer,
            memoriesFound: formattedMemories.length,
            sources: memories.map((memory: any) => ({
                memoryId: memory.id,
                originalTranscript: memory.original_transcript,
                createdAt: memory.created_at,
            })),
        });

    } catch (error) {
        console.error("Memory answer error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not answer your question.",
        });
    }
});

export default router;
