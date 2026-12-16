
import dotenv from "dotenv";
dotenv.config();

import Groq from "groq-sdk";
import { MemoryExtraction } from "./memoryTypes";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

export async function generateMemoryAnswer(
    query: string,
    memories: MemoryExtraction[]
): Promise<string> {

    if (memories.length === 0) {
        return "I couldn't find any related memories.";
    }

    const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",
        messages: [
            {
                role: "system",
                content: `
You are Nexa, a personal memory assistant.

Answer the user's question using ONLY the supplied memories.

Rules:
- Give a clear, natural and concise answer.
- Connect relevant details across memories.
- Never invent information.
- Never assume missing dates or deadlines.
- If the memories do not contain the answer, say so.
- Do not present guesses as facts.
`
            },
            {
                role: "user",
                content: `
Question: ${query}

Available memories:
${JSON.stringify(memories, null, 2)}
`
            }
        ],
        temperature: 0.2,
    });

    return response.choices[0].message.content?.trim()
        || "I couldn't generate an answer from your memories.";
}
