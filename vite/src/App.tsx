import { useState } from "react";
import { MissionListProvider } from "./components/MissionList/MissionList";
import { CategoryListProvider } from "./components/CategoryList/CategoryList";
import { ThemeProvider } from "./components/Theme/ThemeProvider";
import { ToastProvider } from "./components/Toast/Toast";
import { ConfigProvider } from "./components/Config/ConfigContext";
import Sidebar from "./components/sidebar/Sidebar";
import HomePage from "./components/Home/Home";
import Profile from "./components/Profile/Profile";
import SettingsPage from "./components/Settings/Settings";
import Missions from "./components/Missions/Missions";
import TimeTable from "./components/TimeTable/TimeTable";
import TitleBar from "./components/TitleBar/TitleBar";
import "./App.css";
import {
  Home as HomeIcon,
  User,
  Settings as SettingsIcon,
  Rocket,
  Calendar,
  LucideIcon,
} from "lucide-react";

interface MenuItem {
  id: string;
  icon: LucideIcon;
  label: React.ComponentType;
}

export default function App() {
  const [active, setActive] = useState("home");

  const components: MenuItem[] = [
    { id: "home", icon: HomeIcon, label: HomePage },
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
                <div className="main-content">
                  <Sidebar active={active} onChange={setActive} menuItems={components} />
                  <RenderContent active={active} />
                </div>
              </ToastProvider>
            </MissionListProvider>
          </CategoryListProvider>
        </ConfigProvider>
      </ThemeProvider>
    </div>
  );
}