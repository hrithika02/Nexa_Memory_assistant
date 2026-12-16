interface AssistantInputProps {
    onAddTask: () => void;
    onAskToday: () => void;
    onShowNotes: () => void;
}

export default function AssistantInput({
    onAddTask,
    onAskToday,
    onShowNotes,
}: AssistantInputProps) {
    return (
        <section className="assistant-input">
            <input
                type="text"
                placeholder="✨ Ask me anything..."
            />

            <div className="quick-actions">
                <button onClick={onAddTask}>
                    🎙 Add a task
                </button>

                <button onClick={onAskToday}>
                    📅 What's today?
                </button>

                <button onClick={onShowNotes}>
                    📁 Show my notes
                </button>
            </div>
        </section>
    );
}