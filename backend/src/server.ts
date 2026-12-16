
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import transcriptionRouter from "./transcription";
import memoryRouter from "./memory";
import remindersRouter from "./reminders";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Health check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Nexa backend is running!",
    });
});

app.use("/api/transcribe", transcriptionRouter);
app.use("/api/memory", memoryRouter);
app.use("/api/reminders", remindersRouter);

app.listen(PORT, () => {
    console.log(`Nexa server running on port ${PORT}`);
});
