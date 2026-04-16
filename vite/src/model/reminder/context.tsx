import { createContext, useContext, useEffect, ReactNode } from "react";
import { Mission, ShortProps } from "../../model/types";

export const ReminderContext = createContext<{
  lastReminderMissionId: string | null;
}>({
  lastReminderMissionId: null,
});

interface ReminderProviderProps {
  children: ReactNode;
}

export function ReminderProvider({ children }: ReminderProviderProps) {
  useEffect(() => {
    if (!window.electronAPI?.onReminder) return;

    const handleReminder = (mission: Mission) => {
      const tp = mission.timeProps as ShortProps;
      if (Notification.permission === "granted") {
        new Notification(`Reminder: ${mission.title}`, {
          body: `Due at ${new Date(tp.dueDate).toLocaleTimeString()}`,
        });
      }
    };

    window.electronAPI.onReminder(handleReminder);

    return () => {
      window.electronAPI?.removeReminderListener?.();
    };
  }, []);

  return (
    <ReminderContext.Provider value={{ lastReminderMissionId: null }}>
      {children}
    </ReminderContext.Provider>
  );
}

export const useReminder = () => useContext(ReminderContext);
