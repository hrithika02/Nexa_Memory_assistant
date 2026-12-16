export interface Reminder {
    id: number;
    title: string;
    reminder_at: string;
    status: "pending" | "completed";
    memory_id: number | null;
    created_at?: string;
}