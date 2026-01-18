# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Zernote is a note-taking application inspired by Obsidian/Logseq. Features include:
- Folder tree navigation with nested folders
- Personal/Business category tabs
- Rich text editor with right-click context menu (appears on text selection)
- Auto-save with debouncing (no save button needed)
- 30 VS Code-inspired themes (dark & light)

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **UI**: SHADCN UI (Tailwind CSS v4, Radix UI primitives)
- **Rich Text**: TipTap editor with custom context menu
- **Backend**: Convex (real-time database + serverless functions)
- **Theming**: CSS variables with localStorage persistence

## Development Commands

```bash
# Install dependencies
npm install

# Start frontend dev server only
npm run dev

# Start Convex backend (required for full functionality)
npm run dev:backend

# Start both frontend and backend together
npm run dev:all

# Build for production
npm run build

# Lint
npm run lint
```

## Initial Setup

1. Run `npm install`
2. Run `npx convex dev` to initialize Convex (creates a new project or links existing)
3. This generates `convex/_generated/` files and sets `VITE_CONVEX_URL` in `.env.local`
4. Run `npm run dev:all` to start both frontend and backend

Note: The project includes stub types in `convex/_generated/` so that `npm run build` and `npm run dev` work before Convex is initialized.

## Architecture

### Frontend (`src/`)
- `main.tsx` - App entry point with ConvexProvider and ThemeProvider
- `App.tsx` - Main layout with header tabs and sidebar/editor split
- `components/FolderTree.tsx` - Hierarchical folder/note tree navigation
- `components/NoteEditor.tsx` - Auto-saving note editor with debouncing
- `components/RichTextEditor.tsx` - TipTap with custom right-click context menu
- `components/SettingsDialog.tsx` - Theme picker with visual previews
- `components/ui/` - SHADCN UI components
- `lib/themes.ts` - 30 VS Code-inspired theme definitions
- `lib/ThemeContext.tsx` - Theme state management with localStorage

### Backend (`convex/`)
- `schema.ts` - Database schema for `folders` and `notes` tables
- `folders.ts` - Folder CRUD operations
- `notes.ts` - Note CRUD operations with folder support

### Data Model
- **Folders**: `name`, `parentId` (optional, for nesting), `category`, `createdAt`
- **Notes**: `title`, `content` (HTML), `folderId` (optional), `category`, `createdAt`, `updatedAt`

## Key Patterns

### Theming
Themes are defined in `src/lib/themes.ts` with CSS variable colors. The `applyTheme()` function sets CSS variables on `:root` and toggles the `dark` class. Theme preference is stored in localStorage.

### Right-Click Context Menu
The rich text editor shows a custom context menu when right-clicking on selected text. This replaces the browser's default context menu for formatting actions.

### Auto-Save
Notes auto-save 500ms after the user stops typing. The `NoteEditor` uses a wrapper/form pattern to handle initial data loading without useEffect setState issues.

## Available Themes

Dark: Dracula, One Dark Pro, Monokai, Nord, GitHub Dark, Tokyo Night, Gruvbox Dark, Material Darker, SynthWave '84, Ayu Dark, Catppuccin Mocha, Cobalt2, Night Owl, Palenight, Vitesse Dark, Rosé Pine, Poimandres, Andromeda, Min Dark

Light: GitHub Light, Solarized Light, One Light, Nord Light, Gruvbox Light, Ayu Light, Catppuccin Latte, Vitesse Light, Rosé Pine Dawn, Quiet Light, Min Light

## Path Aliases

`@/*` maps to `./src/*` (configured in tsconfig and vite.config.ts)

## Adding SHADCN Components

```bash
npx shadcn@latest add <component-name>
```
