
import { Router, Request, Response } from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";

const router = Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
});

router.post(
    "/",
    upload.single("audio"),
    async (req: Request, res: Response) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload an audio file.",
                });
            }

            const apiKey = process.env.GNANI_API_KEY;

            if (!apiKey) {
                return res.status(500).json({
                    success: false,
                    message: "Gnani API key is not configured.",
                });
            }

            console.log("Received audio:", {
                filename: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size,
            });

            const form = new FormData();

            form.append("audio_file", req.file.buffer, {
                filename: req.file.originalname,
                contentType: req.file.mimetype,
            });

            // Enable Gnani Prisma v3.0
            form.append("model", "prisma-v3.0");

            // Automatically identify the spoken language
            form.append("language_code", "indic-auto");

            // Preserve mixed-language speech
            form.append("format", "codemix");

            form.append("itn_native_numerals", "true");

            const response = await axios.post(
                "https://api.vachana.ai/stt/v3",
                form,
                {
                    headers: {
                        ...form.getHeaders(),
                        "X-API-Key-ID": apiKey,
                    },
                    timeout: 60000,
                }
            );

            return res.status(200).json({
                success: true,
                transcript: response.data.transcript,
                detectedLanguage:
                    response.data.detected_language_code ?? null,
                requestId: response.data.request_id,
            });

        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.error("Gnani API diagnostic:", {
                    message: error.message,
                    status: error.response?.status ?? "No HTTP response",
                    data: error.response?.data ?? "No response body",
                    code: error.code,
                });
            } else {
                console.error("Other error:", error);
            }

            return res.status(500).json({
                success: false,
                message: "Audio transcription failed.",
            });
        }
    }
);

export default router;
