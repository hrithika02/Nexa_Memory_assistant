import type { ReactNode } from "react";
import Sidebar from "./Sidebar";


interface MainLayoutProps {
    children: ReactNode;
    activePage: string;
    onNavigate: (page: string) => void;
}

export default function MainLayout({
    children,
    activePage,
    onNavigate,
}: MainLayoutProps) {
    return (
        <div className="app-layout">
            <Sidebar
                activePage={activePage}
                onNavigate={onNavigate}
            />

            <main className="main-content">
                {children}
            </main>
        </div>
    );
}