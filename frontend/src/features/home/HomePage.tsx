import { useState } from "react";

import WelcomeSection from "./WelcomeSection";
import AssistantInput from "./AssistantInput";
import VoiceAssistant from "./VoiceAssistant";

export default function HomePage() {
    const [isRecording, setIsRecording] = useState(false);
    const [isTranscribing] = useState(false);
    const [status] = useState("Ready to listen");

    return (
        <div className="home-page">
            <WelcomeSection />

            <AssistantInput
                onAddTask={() => {
                    document
                        .getElementById("voice-assistant")
                        ?.scrollIntoView({ behavior: "smooth" });
                }}
                onAskToday={() => { }}
                onShowNotes={() => { }}
            />

            <VoiceAssistant
                isRecording={isRecording}
                isTranscribing={isTranscribing}
                status={status}
                onStart={() => setIsRecording(true)}
                onStop={() => setIsRecording(false)}
            />
        </div>
    );
}