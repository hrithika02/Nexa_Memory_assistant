import { apiRequest } from "./api";
import type { Reminder } from "../types/reminder";

export const reminderService = {
    getAll: () =>
        apiRequest<{
            success: boolean;
            reminders: Reminder[];
        }>("/api/reminders"),

    create: (title: string, reminderAt: string) =>
        apiRequest("/api/reminders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                title,
                reminder_at: reminderAt,
            }),
        }),

    complete: (id: number) =>
        apiRequest(`/api/reminders/${id}/complete`, {
            method: "PATCH",
        }),
};