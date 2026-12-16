
import { Router, Request, Response } from "express";
import db from "./database";

const router = Router();

// Create a reminder
router.post("/", (req: Request, res: Response) => {
    try {
        const { title, reminder_at, memory_id } = req.body;

        if (!title || typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Reminder title is required.",
            });
        }

        if (!reminder_at || typeof reminder_at !== "string") {
            return res.status(400).json({
                success: false,
                message: "Reminder date and time are required.",
            });
        }

        const parsedDate = new Date(reminder_at);

        if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid reminder date and time.",
            });
        }

        if (
            memory_id !== undefined &&
            memory_id !== null &&
            (!Number.isInteger(memory_id) || memory_id <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid memory ID.",
            });
        }

        const result = db.prepare(`
            INSERT INTO reminders (
                title,
                reminder_at,
                memory_id
            )
            VALUES (?, ?, ?)
        `).run(
            title.trim(),
            parsedDate.toISOString(),
            memory_id ?? null
        );

        return res.status(201).json({
            success: true,
            message: "Reminder created successfully!",
            reminder: {
                id: result.lastInsertRowid,
                title: title.trim(),
                reminder_at: parsedDate.toISOString(),
                status: "pending",
                memory_id: memory_id ?? null,
            },
        });

    } catch (error) {
        console.error("Create reminder error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create reminder.",
        });
    }
});


// Get all reminders
router.get("/", (req: Request, res: Response) => {
    try {
        const reminders = db.prepare(`
            SELECT *
            FROM reminders
            ORDER BY reminder_at ASC
        `).all();

        return res.status(200).json({
            success: true,
            reminders,
        });

    } catch (error) {
        console.error("Get reminders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch reminders.",
        });
    }
});


// Mark a reminder as completed
router.patch("/:id/complete", (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid reminder ID.",
            });
        }

        const result = db.prepare(`
            UPDATE reminders
            SET status = 'completed'
            WHERE id = ? AND status = 'pending'
        `).run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Pending reminder not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Reminder marked as completed.",
        });

    } catch (error) {
        console.error("Complete reminder error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to complete reminder.",
        });
    }
});

export default router;
