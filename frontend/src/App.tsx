import { useState } from "react";
import MainLayout from "./components/layout/MainLayout";
import HomePage from "./features/home/HomePage";

function App() {
  const [activePage, setActivePage] = useState("home");

  const renderPage = () => {
    switch (activePage) {
      case "home":
        return <HomePage />;

      case "tasks":
        return <div>My Tasks</div>;

      case "memories":
        return <div>Memories</div>;

      case "folders":
        return <div>Folders</div>;

      case "notifications":
        return <div>Notifications</div>;

      case "settings":
        return <div>Settings</div>;

      default:
        return <HomePage />;
    }
  };

  return (
    <MainLayout
      activePage={activePage}
      onNavigate={setActivePage}
    >
      {renderPage()}
    </MainLayout>
  );
}

export default App;