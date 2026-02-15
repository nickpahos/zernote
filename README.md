# Zernote

A VSCode × Notion hybrid developer journal. Dark, minimal, monospace-forward, block-editor powered.

## Features

- **Block-based Editor**: Rich text editing with BlockNote, supporting headings, lists, checklists, and code blocks
- **File Tree Navigation**: Hierarchical folder structure with expandable/collapsible folders
- **Auto-save**: Changes are automatically saved to IndexedDB every 500ms
- **Dark Theme**: Beautiful dark theme with monospace fonts (JetBrains Mono) for the editor
- **Keyboard Shortcuts**:
  - `Ctrl+K`: Open search dialog
  - `Ctrl+B`: Toggle sidebar
  - `Ctrl+S`: Explicit save (auto-save is always active)
  - `Ctrl+N`: Create new entry (coming soon)
- **Activity Bar**: Quick access to journal, search, calendar, and tags views
- **Status Bar**: Shows cursor position, sync status, and file information

## Tech Stack

- **React 18** + **Vite** - Fast development with HMR
- **TypeScript** - Type-safe code
- **BlockNote** - Rich text block editor
- **Tailwind CSS 4** - Utility-first styling
- **Zustand** - Lightweight state management
- **IndexedDB** - Local persistence via `idb`
- **Lucide React** - Beautiful icons

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173/`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
zernote/
├── src/
│   ├── components/
│   │   ├── shell/          # App shell components (TitleBar, StatusBar, AppShell)
│   │   ├── activity-bar/   # Activity bar with navigation icons
│   │   ├── sidebar/        # File tree sidebar
│   │   ├── editor/         # Editor area with BlockNote
│   │   └── ui/            # Reusable UI components
│   ├── stores/            # Zustand state management
│   ├── lib/               # Utilities and storage
│   ├── types/             # TypeScript type definitions
│   ├── App.tsx           # Root component
│   ├── main.tsx          # Application entry point
│   └── index.css         # Global styles and CSS variables
├── public/               # Static assets
├── index.html           # HTML entry point
└── vite.config.ts       # Vite configuration
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` | Open search dialog |
| `Ctrl+B` | Toggle sidebar |
| `Ctrl+S` | Explicit save |
| `Ctrl+N` | New entry (coming soon) |
| `/` | Open slash menu in editor |

## Future Enhancements

- Line numbers in the editor gutter
- Syntax highlighting for code blocks with Shiki
- Inline tags/callouts for JIRA-style references
- File creation, deletion, and renaming
- Search functionality across all notes
- Calendar view of entries
- Tag management
- Export to Markdown files
- Git integration
- Collaboration features
- Desktop app with Electron/Tauri

## License

MIT
