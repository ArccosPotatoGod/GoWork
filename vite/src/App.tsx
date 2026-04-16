import { useState, useEffect } from "react";
import { MissionListProvider } from "./model/mission/context";
import { CategoryListProvider } from "./model/category/context";
import { ConfigProvider } from "./model/config/context";
import { IdeaListProvider } from "./model/idea/context";
import { ReminderProvider } from "./model/reminder/context";
import { ThemeProvider } from "./components/Theme/ThemeProvider";
import { ToastProvider } from "./components/Toast/Toast";
import Sidebar from "./components/sidebar/Sidebar";
import HomePage from "./components/Home/Home";
import Profile from "./components/Profile/Profile";
import SettingsPage from "./components/Settings/Settings";
import Missions from "./components/Missions/Missions";
import TimeTable from "./components/TimeTable/TimeTable";
import InboxPage from "./components/Inbox/Inbox";
import TitleBar from "./components/TitleBar/TitleBar";
import "./App.css";
import {
  Home as HomeIcon,
  User,
  Settings as SettingsIcon,
  Rocket,
  Calendar,
  LucideIcon,
  Lightbulb,
} from "lucide-react";

interface MenuItem {
  id: string;
  icon: LucideIcon;
  label: React.ComponentType;
}

export default function App() {
  const [active, setActive] = useState("home");

  // Listen for quick-add trigger from floating ball / system tray
  useEffect(() => {
    if (!window.electronAPI?.onQuickAddRequest) return;
    window.electronAPI.onQuickAddRequest(() => {
      setActive("inbox");
    });
    return () => {
      window.electronAPI?.removeQuickAddListener?.();
    };
  }, []);

  const components: MenuItem[] = [
    { id: "home", icon: HomeIcon, label: HomePage },
    { id: "inbox", icon: Lightbulb, label: InboxPage },
    { id: "profile", icon: User, label: Profile },
    { id: "timetable", icon: Calendar, label: TimeTable },
    { id: "missions", icon: Rocket, label: Missions },
    { id: "settings", icon: SettingsIcon, label: SettingsPage },
  ];

  const RenderContent = ({ active }: { active: string }) => {
    const Component = components.find((c) => c.id === active)?.label;
    return Component ? <Component /> : <div>Not Found!</div>;
  };

  return (
    <div>
      <TitleBar />
      <ThemeProvider>
        <ConfigProvider>
          <CategoryListProvider>
            <MissionListProvider>
              <ToastProvider>
                <IdeaListProvider>
                  <ReminderProvider>
                    <div className="main-content">
                      <Sidebar active={active} onChange={setActive} menuItems={components} />
                      <RenderContent active={active} />
                    </div>
                  </ReminderProvider>
                </IdeaListProvider>
              </ToastProvider>
            </MissionListProvider>
          </CategoryListProvider>
        </ConfigProvider>
      </ThemeProvider>
    </div>
  );
}