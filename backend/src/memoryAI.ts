
import dotenv from "dotenv";
dotenv.config();

import Groq from "groq-sdk";
import { MemoryExtraction } from "./memoryTypes";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

export async function extractMemoryWithAI(
    transcript: string
): Promise<MemoryExtraction> {
    if (!process.env.GROQ_API_KEY) {
        throw new Error("GROQ_API_KEY is missing from backend/.env");
    }

    // Get today's date using the Indian timezone.
    const now = new Date();

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(now);

    const weekday = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
    }).format(now);

    const currentDate = `${today} (${weekday})`;

    const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",

        messages: [
            {
                role: "system",

                content: `
You are Nexa, an intelligent personal memory extraction assistant.

Your job is to understand the user's conversation and extract
accurate, useful personal memories.

CURRENT DATE:
Today is ${currentDate}.
Timezone: Asia/Kolkata (IST).

UNDERSTANDING LANGUAGES:

- Support English, Tamil, Thanglish and mixed-language input.
- Understand natural conversational language, spelling variations,
  informal expressions and code-mixed sentences.
- Understand Tamil words written in Tamil script and English letters.
- Do not require users to speak grammatically perfect sentences.

EXTRACTION CATEGORIES:

1. PEOPLE:
- Extract names of individuals explicitly mentioned.
- Recognize names followed by Tamil or Thanglish expressions.
- Example: "கார்த்திக்கிட்ட project பற்றி பேசணும்"
  identifies Karthik.

2. PROJECTS:
- Extract actual applications, products, academic projects
  and software projects.
- Do not automatically treat generic descriptions such as
  "startup project" as a named project.
- Use a meaningful project name only when explicitly provided.

3. TECHNOLOGIES:
- Extract programming languages, frameworks, libraries,
  databases, tools and platforms.
- Examples: Java, Spring Boot, React, MongoDB,
  Python, Firebase and GitHub.
- Never classify technologies as projects.

4. FACTS:
- Extract important personal, educational, professional
  and contextual information.
- Keep facts concise and meaningful.

5. TASKS:
- Extract actions the user intends to perform or has completed.
- Communication intentions are also tasks.
- Keep different actions as separate tasks.
- Include deadlines when explicitly stated or clearly implied.
- Status must be either "pending" or "completed".

6. EVENTS:
- Extract important meetings, discussions, appointments
  and other occurrences.
- Include a date when available.
- Do not duplicate an event as a separate task unless
  the user also has an actionable commitment.

TAMIL AND THANGLISH UNDERSTANDING:

Understand these expressions and their meanings:

- "கிட்ட", "கிட்டே", "kitta" can identify a person.
- "பேச வேண்டும்", "பேசணும்", "pesanum" mean
  wanting or needing to talk.
- "நாளைக்கு", "naalaiku" and "tomorrow" mean tomorrow.
- "முடிக்கணும்", "complete pannanum" indicate a task
  that needs to be completed.
- "க்குள்ளே", "kulla" can indicate a deadline.
- Understand mixed sentences containing Tamil and English words.

Example:
"நாளைக்கு கார்த்திக்கிட்ட project பற்றி பேசணும்"

Expected extraction:
Person: Karthik
Task: Discuss the project with Karthik
Deadline: Tomorrow's actual calendar date
Status: pending

TASK DEDUPLICATION:

- Compare tasks by their actual meaning, not just their wording.
- If two tasks describe the same action, person and topic,
  return only one task.
- Do not create a generic communication task when a more
  specific communication task already exists.
- Do not merge unrelated tasks.
- For example, discussing a project with Karthik and
  completing a login page are two separate tasks.

DATE RESOLUTION:

- Use the CURRENT DATE provided above as the reference.
- Resolve today, tomorrow, yesterday and relative dates
  using the Asia/Kolkata timezone.
- Convert deadlines into YYYY-MM-DD format.
- For a weekday without a specific date, choose its next
  upcoming occurrence, including today only when the
  context clearly indicates today.
- "Next Tuesday" means Tuesday of the following week.
- Calculate weekdays and calendar dates accurately.
- Never guess a date or weekday.
- If the intended date is ambiguous, use null.
- Do not confuse the deadline date with the date
  on which the memory was created.

GENERAL RULES:

- Extract only explicitly stated or clearly implied information.
- Never invent people, projects, technologies, facts or deadlines.
- Use empty arrays when a category has no information.
- Use null when a date or deadline is unknown.
- Write descriptions in clear English.
- Preserve the meaning of the original conversation.
- Preserve the original transcript exactly.
- Return valid JSON matching the requested schema.
                `,
            },
            {
                role: "user",
                content: transcript,
            },
        ],

        response_format: {
            type: "json_schema",
            json_schema: {
                name: "nexa_memory",
                strict: true,

                schema: {
                    type: "object",

                    properties: {
                        people: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    name: {
                                        type: "string",
                                    },
                                },
                                required: ["name"],
                                additionalProperties: false,
                            },
                        },

                        projects: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    name: {
                                        type: "string",
                                    },
                                },
                                required: ["name"],
                                additionalProperties: false,
                            },
                        },

                        technologies: {
                            type: "array",
                            items: {
                                type: "string",
                            },
                        },

                        facts: {
                            type: "array",
                            items: {
                                type: "string",
                            },
                        },

                        tasks: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    description: {
                                        type: "string",
                                    },
                                    deadline: {
                                        type: ["string", "null"],
                                    },
                                    status: {
                                        type: "string",
                                        enum: ["pending", "completed"],
                                    },
                                },
                                required: [
                                    "description",
                                    "deadline",
                                    "status",
                                ],
                                additionalProperties: false,
                            },
                        },

                        events: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    description: {
                                        type: "string",
                                    },
                                    date: {
                                        type: ["string", "null"],
                                    },
                                },
                                required: ["description", "date"],
                                additionalProperties: false,
                            },
                        },

                        originalTranscript: {
                            type: "string",
                        },
                    },

                    required: [
                        "people",
                        "projects",
                        "technologies",
                        "facts",
                        "tasks",
                        "events",
                        "originalTranscript",
                    ],

                    additionalProperties: false,
                },
            },
        },

        temperature: 0.1,
    });

    const content = response.choices[0].message.content;

    if (!content) {
        throw new Error("AI returned an empty response");
    }

    const result = JSON.parse(content) as MemoryExtraction;

    return {
        ...result,
        originalTranscript: transcript.trim(),
    };
}
