# GoWork

A personal task and time management desktop application built with Electron + React + TypeScript + Vite.

## Features

### Task Management
- **Short-term tasks** — tasks with a due date and estimated duration; supports reminders before deadline
- **Long-term tasks** — tasks spanning a date range, with sub-tasks breakdown
- **Categories** — organize tasks with custom name and emoji icons
- **Priority levels** — 4-level priority system (urgent+important / important / urgent / neither)
- **Recurring ideas** — quick capture ideas before converting them into tasks

### Time Management
- **Week View** — visualize your week with task blocks scheduled by time
- **Four Quadrants** — Eisenhower matrix view based on priority and urgency
- **Day View** — detailed daily schedule with time blocks

### Inbox
- Quickly capture ideas and thoughts without breaking your current workflow
- Convert ideas into short-term tasks when you're ready

### System Integration
- **System Tray** — minimize to tray, keep app running in background
- **Reminder Notifications** — system notifications before task deadlines
- **Close Confirmation Dialog** — choose behavior on close (ask / minimize to tray / quit)

### Themes
- Built-in light and dark themes
- Custom CSS theme support

## Tech Stack

| Layer | Technology |
|---|---|
| Desktop Framework | Electron 41 |
| Frontend Framework | React 19 + TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4 + CSS Variables |
| Icons | Lucide React |
| State Management | React Context |
| Packaging | electron-builder |

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd gowork

# Install dependencies
npm install
```

### Development

```bash
npm start
```

This starts the Vite dev server on `http://localhost:5173` and launches the Electron app concurrently.

### Build

```bash
# Build for Linux (AppImage)
npm run pack:linux

# Build for Windows
npm run pack:win

# Build for both
npm run dist
```

Built outputs are placed in the `release/` directory.

## Project Structure

```
gowork/
├── electron/            # Electron main process
│   ├── main.js          # Main entry, window/tray/reminder management
│   └── preload.js       # Context bridge, IPC exposure
├── vite/                # Vite frontend
│   └── src/
│       ├── model/       # Business logic (mission, idea, config, category)
│       ├── components/  # React components
│       │   ├── Home/    # Home page sections (today, week, overdue...)
│       │   ├── Missions/# Task management components
│       │   ├── TimeTable/# Week/day/quadrant views
│       │   ├── Inbox/   # Ideas capture
│       │   ├── Profile/ # User profile
│       │   ├── Settings/# App settings
│       │   ├── Theme/   # Theme provider
│       │   ├── TitleBar/# Custom title bar + close dialog
│       │   └── utils/   # Shared utilities (Dropdown...)
│       └── App.tsx      # Root component, routing
├── dist/                # Vite build output
└── release/             # electron-builder output
```

## Data Storage

All user data is stored in Electron's user data directory:
- `missions.json` — task list
- `categories.json` — category definitions
- `ideas.json` — inbox ideas
- `config.json` — app configuration
- `themes/` — custom CSS themes

## License

GPL-3.0
