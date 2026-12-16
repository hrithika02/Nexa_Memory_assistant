interface SidebarProps {
    activePage: string;
    onNavigate: (page: string) => void;
}

const navigation = [
    { id: "home", label: "Home", icon: "⌂" },
    { id: "tasks", label: "My Tasks", icon: "☑" },
    { id: "memories", label: "Memories", icon: "♧" },
    { id: "folders", label: "Folders", icon: "▱" },
    { id: "notifications", label: "Notifications", icon: "♧" },
    { id: "settings", label: "Settings", icon: "⚙" },
];

export default function Sidebar({
    activePage,
    onNavigate,
}: SidebarProps) {
    return (
        <aside className="sidebar">
            <div className="brand">
                <span className="brand-icon">N</span>
                <h2>Nexa</h2>
            </div>

            <p className="brand-caption">
                Your memories, connected.
            </p>

            <nav>
                {navigation.map((item) => (
                    <button
                        key={item.id}
                        className={
                            activePage === item.id ? "nav-item active" : "nav-item"
                        }
                        onClick={() => onNavigate(item.id)}
                    >
                        <span>{item.icon}</span>
                        {item.label}
                    </button>
                ))}
            </nav>

            <div className="premium-card">
                <h3>👑 Go Premium</h3>
                <p>Unlock unlimited memory and smart insights.</p>
                <button>Upgrade →</button>
            </div>

            <div className="profile">
                <div className="profile-avatar">H</div>
                <div>
                    <strong>Hrithika Sridhar</strong>
                    <small>@hrithika</small>
                </div>
            </div>
        </aside>
    );
}