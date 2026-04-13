interface ElectronAPI {
  saveMissions: (missions: any[]) => Promise<{ success: boolean; error?: string }>;
  loadMissions: () => Promise<{ success: boolean; data: any[]; error?: string }>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};