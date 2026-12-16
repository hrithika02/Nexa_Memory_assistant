interface VoiceAssistantProps {
    isRecording: boolean;
    isTranscribing: boolean;
    status: string;
    onStart: () => void;
    onStop: () => void;
}

export default function VoiceAssistant({
    isRecording,
    isTranscribing,
    status,
    onStart,
    onStop,
}: VoiceAssistantProps) {
    return (
        <section
            className="voice-assistant"
            id="voice-assistant"
        >
            <div className="voice-animation">
                <div className="voice-wave">
                    <button
                        className="microphone-button"
                        onClick={isRecording ? onStop : onStart}
                        disabled={isTranscribing}
                    >
                        🎙
                    </button>
                </div>
            </div>

            <h2>
                {isRecording
                    ? "I'm listening..."
                    : isTranscribing
                        ? "Understanding your voice..."
                        : "Ready to listen"}
            </h2>

            <p>{status}</p>

            <span className="voice-language">
                🌐 Listening in English
            </span>
        </section>
    );
}