import { useState } from "react";
import { MissionListProvider } from "./components/content/MissionList";
import Sidebar from "./components/sidebar/Sidebar";
import HomePage from "./components/content/Home";
import Profile from "./components/content/Profile";
import SettingsPage from "./components/content/Settings";
import Missions from "./components/content/Missions";
import TimeTable from "./components/content/TimeTable";
import "./App.css";
import { Home as HomeIcon, User, Settings as SettingsIcon, Rocket, Calendar } from "lucide-react";

export default function App() {
  const [active, setActive] = useState("home");

  const components = [
    { id: "home", icon: HomeIcon, label: HomePage },
    { id: "profile", icon: User, label: Profile },
    { id: "settings", icon: SettingsIcon, label: SettingsPage },
    { id: "missions", icon: Rocket, label: Missions },
    { id: "timetable", icon: Calendar, label: TimeTable },
  ]

  const RenderContent = ({active}) => {
    const Component = components.find(c => c.id === active)?.label;
    return Component ? <Component /> : <div> Not Found! </div>;
  };

  return (
    <div>
      <MissionListProvider>
        <div className="main-content">
        <Sidebar active={active} onChange={setActive} menuItems={components}/>
        <RenderContent active={active} />
        </div>
      </MissionListProvider>
    </div>
  )
};