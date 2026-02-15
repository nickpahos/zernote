# Zernote — Implementation Plan

> A VSCode × Notion hybrid developer journal. Dark, minimal, monospace-forward, block-editor powered.

---

## 1. Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| **Framework** | React 18 + Vite | Fast HMR, zero-config TypeScript, no SSR overhead — pure SPA |
| **Language** | TypeScript (strict) | Non-negotiable for an editor project — types catch schema drift early |
| **Rich Text Editor** | BlockNote (MIT, built on TipTap → ProseMirror) | Free block editor with drag handles, slash menu, and full CSS theming out of the box |
| **Styling** | Tailwind CSS 4 + CSS variables | Utility-first for layout chrome; CSS variables for BlockNote theming |
| **Fonts** | `JetBrains Mono` (editor), `Geist Sans` (UI chrome) | Monospace editor aesthetic, clean geometric UI font — both free |
| **Icons** | `lucide-react` | Consistent, tree-shakeable, MIT. Covers all VS Code-style icons needed |
| **State Management** | Zustand | Lightweight, no boilerplate, great for sidebar/editor/UI state |
| **File Tree** | Custom React component + Zustand store | Recursive tree structure, mirrors the sidebar in the design |
| **Syntax Highlighting** | Shiki (code blocks inside editor) | Same highlighter VS Code uses, supports all themes |
| **Local Persistence** | IndexedDB via `idb` wrapper | Browser-native, handles large documents, no server needed |
| **Package Manager** | pnpm | Fast, strict, disk-efficient |

---

## 2. Project Structure

```
zernote/
├── index.html                    # Vite entry HTML — loads fonts, mounts #root
├── vite.config.ts                # Vite config with React plugin
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx                  # ReactDOM.createRoot entry point
│   ├── App.tsx                   # Root component — wraps AppShell
│   ├── index.css                 # Tailwind base + CSS variables + BlockNote theme overrides
│   ├── components/
│   │   ├── shell/
│   │   │   ├── TitleBar.tsx      # Top bar: traffic lights, app name, search, avatar
│   │   │   ├── StatusBar.tsx     # Bottom bar: branch, sync status, cursor position, encoding
│   │   │   └── AppShell.tsx      # Orchestrates TitleBar + ActivityBar + Sidebar + Editor + StatusBar
│   │   ├── activity-bar/
│   │   │   └── ActivityBar.tsx   # Narrow left icon rail (journal, search, calendar, tags, settings)
│   │   ├── sidebar/
│   │   │   ├── Sidebar.tsx       # Sidebar container with header + filter + file tree
│   │   │   ├── FileTree.tsx      # Recursive file/folder tree component
│   │   │   └── FileTreeNode.tsx  # Single tree node (folder or file)
│   │   ├── editor/
│   │   │   ├── EditorArea.tsx    # Editor container: breadcrumbs + tab bar + BlockNote + line numbers
│   │   │   ├── Breadcrumbs.tsx   # Path breadcrumb nav: 2023 > October > 2023-10-24.md
│   │   │   ├── TabBar.tsx        # Open file tab(s) with close button
│   │   │   ├── LineNumbers.tsx   # Line number gutter (rendered from block count)
│   │   │   ├── ZernoteEditor.tsx # BlockNote instance + config + custom blocks
│   │   │   └── blocks/
│   │   │       ├── ChecklistBlock.tsx    # Custom checkbox block with full style control
│   │   │       ├── CodeBlock.tsx         # Fenced code block with Shiki syntax highlighting
│   │   │       ├── CalloutBlock.tsx      # Inline callout/tag block (e.g., JIRA-882 pill)
│   │   │       └── HeadingBlock.tsx      # Custom heading with timestamp-style rendering
│   │   └── ui/
│   │       ├── Tooltip.tsx
│   │       └── SearchDialog.tsx  # Ctrl+K search modal
│   ├── stores/
│   │   ├── useFileStore.ts       # File tree state: nodes, active file, expanded folders
│   │   ├── useEditorStore.ts     # Editor state: open tabs, cursor position, dirty flags
│   │   └── useUIStore.ts         # UI state: sidebar visible, active activity tab
│   ├── lib/
│   │   ├── storage.ts            # IndexedDB wrapper: save/load documents
│   │   ├── file-tree.ts          # Tree data structure helpers (insert, delete, move, flatten)
│   │   ├── sample-data.ts        # Default journal entries for first-run experience
│   │   └── theme.ts              # CSS variable tokens for the theme
│   └── types/
│       └── index.ts              # Shared types: FileNode, FolderNode, Document, EditorTab
```

### Vite Configuration

#### `vite.config.ts`

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),  // import from @/components/... etc.
    },
  },
});
```

#### `index.html`

```html
<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Zernote</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
  <link href="https://fonts.googleapis.com/css2?family=Geist+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

#### `src/main.tsx`

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

#### `src/App.tsx`

```tsx
import { AppShell } from '@/components/shell/AppShell';

export default function App() {
  return <AppShell />;
}
```

No routing library is needed — Zernote is a single-view application. All navigation is handled internally via the file tree and Zustand stores. If routing is needed later (e.g., a settings page), add `react-router-dom` at that point.

---

All theming is driven by CSS variables so BlockNote and the app shell share one source of truth.

### `src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  /* === Core Palette === */
  --zn-bg-primary: #0d1117;       /* Editor background */
  --zn-bg-secondary: #111318;     /* Sidebar background */
  --zn-bg-tertiary: #0b0d11;      /* Activity bar background */
  --zn-bg-surface: #1c1f27;       /* Input fields, hover states, active items */
  --zn-bg-elevated: #282e39;      /* Borders, scrollbar thumb */

  /* === Text === */
  --zn-text-primary: #e6edf3;     /* Main editor text */
  --zn-text-secondary: #9da6b9;   /* Sidebar labels, breadcrumbs, muted text */
  --zn-text-muted: #5a6275;       /* Placeholders, inactive icons */
  --zn-text-gutter: #4b5263;      /* Line numbers */

  /* === Accent === */
  --zn-accent: #135bec;           /* Primary blue — active states, status bar, checkbox fill */
  --zn-accent-hover: #1a6fff;

  /* === Syntax (editor inline colors) === */
  --zn-syntax-heading: #79c0ff;   /* Headings */
  --zn-syntax-keyword: #ff7b72;   /* List markers, keywords */
  --zn-syntax-string: #a5d6ff;    /* Strings, mentions */
  --zn-syntax-function: #d2a8ff;  /* Function names, tags */
  --zn-syntax-comment: #8b949e;   /* Comments, code fences */

  /* === Semantic === */
  --zn-success: #3fb950;
  --zn-warning: #d29922;
  --zn-error: #f85149;

  /* === Dimensions === */
  --zn-title-bar-h: 40px;
  --zn-status-bar-h: 24px;
  --zn-activity-bar-w: 56px;
  --zn-sidebar-w: 256px;
  --zn-tab-bar-h: 40px;
  --zn-gutter-w: 48px;

  /* === Typography === */
  --zn-font-ui: 'Geist Sans', system-ui, sans-serif;
  --zn-font-editor: 'JetBrains Mono', monospace;
  --zn-font-size-xs: 11px;
  --zn-font-size-sm: 13px;
  --zn-font-size-base: 14px;
}

/* === Scrollbar === */
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--zn-bg-elevated); border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: #3b4354; }

/* === BlockNote Theme Overrides === */
.bn-container {
  --bn-colors-editor-background: var(--zn-bg-primary);
  --bn-colors-editor-text: var(--zn-text-primary);
  --bn-colors-menu-background: var(--zn-bg-surface);
  --bn-colors-menu-text: var(--zn-text-primary);
  --bn-colors-tooltip-background: var(--zn-bg-surface);
  --bn-colors-tooltip-text: var(--zn-text-primary);
  --bn-colors-hovered-background: var(--zn-bg-surface);
  --bn-colors-selected-background: var(--zn-accent);
  --bn-colors-disabled-background: var(--zn-bg-elevated);
  --bn-colors-disabled-text: var(--zn-text-muted);
  --bn-colors-side-menu: var(--zn-text-muted);
  --bn-font-family: var(--zn-font-editor);
}

/* Remove BlockNote default padding so we control spacing via the editor area */
.bn-editor {
  padding: 0 !important;
  font-family: var(--zn-font-editor) !important;
  font-size: var(--zn-font-size-base) !important;
  line-height: 1.75 !important;
  color: var(--zn-text-primary) !important;
}

/* === Custom Checkbox Styling === */
.bn-editor [data-content-type="checkListItem"] input[type="checkbox"] {
  appearance: none;
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  border: 1px solid var(--zn-text-muted);
  border-radius: 2px;
  background: transparent;
  cursor: pointer;
  position: relative;
  vertical-align: middle;
  margin-right: 8px;
  flex-shrink: 0;
}

.bn-editor [data-content-type="checkListItem"] input[type="checkbox"]:checked {
  background: var(--zn-accent);
  border-color: var(--zn-accent);
}

.bn-editor [data-content-type="checkListItem"] input[type="checkbox"]:checked::after {
  content: '';
  position: absolute;
  left: 4px;
  top: 1px;
  width: 4px;
  height: 8px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

/* === Heading Colors (markdown-style) === */
.bn-editor h1, .bn-editor h2, .bn-editor h3 {
  color: var(--zn-syntax-heading) !important;
  font-weight: 700 !important;
}

/* === Inline Code === */
.bn-editor code {
  background: #1f2428;
  color: var(--zn-syntax-heading);
  padding: 2px 6px;
  border-radius: 3px;
  font-family: var(--zn-font-editor);
  font-size: 0.9em;
}

/* === Code Block === */
.bn-editor pre {
  background: var(--zn-bg-primary);
  border: 1px solid var(--zn-bg-elevated);
  border-radius: 4px;
  padding: 12px 16px;
  overflow-x: auto;
}

/* === List Markers — red like the design === */
.bn-editor ul > li::marker {
  color: var(--zn-syntax-keyword);
}
```

---

## 4. Component Implementation Details

### 4.1 AppShell (`components/shell/AppShell.tsx`)

The top-level layout. Every panel is a CSS grid area so resizing the sidebar later is trivial.

```tsx
// Simplified structure
export function AppShell() {
  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-[var(--zn-bg-primary)] text-[var(--zn-text-primary)]">
      <TitleBar />                            {/* h-10 fixed */}
      <div className="flex flex-1 overflow-hidden">
        <ActivityBar />                       {/* w-14 fixed */}
        <Sidebar />                           {/* w-64 collapsible */}
        <EditorArea />                        {/* flex-1 */}
      </div>
      <StatusBar />                           {/* h-6 fixed */}
    </div>
  );
}
```

**Key behaviors:**
- Sidebar is toggle-able via the activity bar icon (store in `useUIStore`).
- The editor area takes all remaining space.
- No scrolling on the shell — only internal panels scroll.

### 4.2 TitleBar (`components/shell/TitleBar.tsx`)

Three sections: left (traffic lights + version label), center (search input), right (avatar).

- Traffic light dots: three `<div>` circles, purely decorative.
- Search input: `Ctrl+K` opens a `SearchDialog` modal. The input in the title bar is just a visual trigger.
- Version label: `"Zernote - v0.1.0"` in monospace, muted color.

### 4.3 ActivityBar (`components/activity-bar/ActivityBar.tsx`)

Narrow icon rail on the far left. Each icon is a button that sets the active panel in `useUIStore`.

```
Icons (top to bottom):
1. article (Journal)     — active state: white icon + left blue bar
2. search (Search)
3. calendar_month (Calendar)
4. sell (Tags)

Bottom:
5. account_circle (Profile)
6. settings (Settings)
```

Active icon gets: `text-white` + a `2px wide × 32px tall` blue bar on the left edge (absolutely positioned).
Inactive icons: `text-[var(--zn-text-muted)]`, hover → `text-white`.

Use `lucide-react` icons: `FileText`, `Search`, `Calendar`, `Tag`, `User`, `Settings`.

### 4.4 Sidebar (`components/sidebar/Sidebar.tsx`)

Three parts stacked vertically:

1. **Header**: "JOURNAL" label (uppercase, tracked, muted) + filter input.
2. **File Tree**: scrollable list of `FileTreeNode` components.
3. No footer needed.

#### FileTree Data Model

```typescript
// types/index.ts
type FileNode = {
  id: string;
  name: string;
  type: 'file';
  createdAt: string;       // ISO date
  parentId: string | null;
};

type FolderNode = {
  id: string;
  name: string;
  type: 'folder';
  parentId: string | null;
  children: (FileNode | FolderNode)[];
};

type TreeNode = FileNode | FolderNode;
```

#### FileTreeNode Rendering Rules

Each node is indented based on depth. Visual cues from the design:

| Element | Icon | Color |
|---|---|---|
| Root folder `my-dev-journal` | none | white, bold |
| Year folder `2023` (open) | `folder_open` | blue-400 |
| Month folder `October` (open) | `folder_open` | blue-400 |
| Month folder (closed) | `folder` | yellow-500/80 |
| Markdown file | `markdown` icon or `FileText` | muted |
| Active file | `markdown` | `var(--zn-accent)` text, `var(--zn-bg-surface)` bg, blue left border |
| Special: `TODO.md` | `CheckSquare` | purple-400 |
| Special: `ideas.md` | `Lightbulb` | green-400 |

Chevron behavior:
- Expanded folder → `ChevronDown`
- Collapsed folder → `ChevronRight`
- Files → no chevron (but maintain indentation alignment)

Active file indicator: `border-l-2 border-[var(--zn-accent)]` on the left, bg `var(--zn-bg-surface)`, file name colored `var(--zn-accent)`.

Vertical tree lines: `border-l border-[var(--zn-bg-elevated)]` on nested containers, using `margin-left` matching the parent's indent.

### 4.5 EditorArea (`components/editor/EditorArea.tsx`)

Three layers stacked vertically:

1. **TabBar/Breadcrumbs** (h-10): Shows path breadcrumbs (`2023 > October > 2023-10-24.md`) and action buttons (preview, split).
2. **Editor Body** (flex-1): Line number gutter + BlockNote editor side by side.
3. Line numbers sit in a fixed-width column to the left of the editor content.

#### Breadcrumbs

Path segments separated by `ChevronRight` icons. The active file segment is styled as a pill: `bg-[var(--zn-bg-surface)] border border-[var(--zn-bg-elevated)] rounded px-2` with a close icon.

#### Line Numbers

BlockNote renders blocks as DOM elements. To show line numbers:

1. After each editor update, query all top-level block elements from the DOM.
2. Map each block to a line number.
3. For multi-line blocks (like code blocks), calculate the number of visual lines using `element.offsetHeight / lineHeight`.
4. Render a `<div>` column to the left with numbers aligned to each block's vertical position.

```tsx
// Simplified approach
function LineNumbers({ editorRef }: { editorRef: RefObject<HTMLDivElement> }) {
  const [lines, setLines] = useState<{ top: number; number: number }[]>([]);

  useEffect(() => {
    // Use ResizeObserver + MutationObserver to recalculate
    const blocks = editorRef.current?.querySelectorAll('[data-node-type]');
    // Map each block's offsetTop to a line number
  }, []);

  return (
    <div className="w-12 select-none text-right pr-4 text-[var(--zn-text-gutter)] font-mono text-sm">
      {lines.map(l => (
        <div key={l.number} style={{ position: 'absolute', top: l.top }}>
          {l.number}
        </div>
      ))}
    </div>
  );
}
```

### 4.6 ZernoteEditor (`components/editor/ZernoteEditor.tsx`)

The core BlockNote instance.

```tsx
import { BlockNoteEditor, PartialBlock } from "@blocknote/core";
import { BlockNoteView } from "@blocknote/mantine"; // or shadcn
import "@blocknote/core/fonts/inter.css";           // we override this with our fonts
import "@blocknote/mantine/style.css";               // base styles, overridden in globals.css

export function ZernoteEditor() {
  const editor = useCreateBlockNote({
    initialContent: loadFromStore(),   // from IndexedDB
    domAttributes: {
      editor: {
        class: "zernote-editor",       // hook for our CSS overrides
      },
    },
  });

  return (
    <BlockNoteView
      editor={editor}
      theme="dark"
      onChange={() => {
        saveToStore(editor.document);  // persist to IndexedDB
      }}
    />
  );
}
```

**Key configuration:**
- `theme="dark"` — enables BlockNote's dark mode, which we then override via CSS variables.
- Custom blocks registered via `schema` prop (see next section).
- Slash menu items customized to match the design vocabulary (heading, checklist, code, callout).

### 4.7 Custom Blocks

#### Checklist Block

BlockNote includes a built-in check list item. We restyle it entirely via CSS (see `globals.css` above). No custom block code needed unless we want additional behavior like strikethrough on checked items:

```css
/* Optional: dim checked items */
.bn-editor [data-content-type="checkListItem"][data-checked="true"] {
  text-decoration: line-through;
  opacity: 0.5;
}
```

#### Code Block with Syntax Highlighting

BlockNote's built-in code block is basic. For Shiki-powered highlighting:

1. Create a custom block type `codeBlock` that accepts `language` and `code` props.
2. Render the block with Shiki's `codeToHtml()` for static highlighting.
3. Use a `<textarea>` overlay or contentEditable `<code>` for editing, with Shiki re-highlighting on change.

```tsx
// blocks/CodeBlock.tsx — simplified
import { createReactBlockSpec } from "@blocknote/react";
import { codeToHtml } from "shiki";

export const CodeBlock = createReactBlockSpec(
  {
    type: "codeBlock",
    propSchema: {
      language: { default: "typescript" },
    },
    content: "inline",  // or "none" if managing content internally
  },
  {
    render: ({ block, contentRef }) => {
      // Shiki highlighting applied via useEffect on the content
      return (
        <div className="relative my-2 rounded border border-[var(--zn-bg-elevated)] bg-[var(--zn-bg-primary)]">
          <div className="absolute top-2 right-2 text-xs text-[var(--zn-text-muted)]">
            {block.props.language}
          </div>
          <pre className="p-4 overflow-x-auto">
            <code ref={contentRef} />
          </pre>
        </div>
      );
    },
  }
);
```

#### Inline Tag / Callout (JIRA-882 pill)

This is an inline content type — a styled `<span>` that renders ticket IDs, mentions, or tags as pills.

```tsx
import { createReactInlineContentSpec } from "@blocknote/react";

export const InlineTag = createReactInlineContentSpec(
  {
    type: "inlineTag",
    propSchema: {
      value: { default: "" },
    },
    content: "none",
  },
  {
    render: ({ inlineContent }) => (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#1f2428] text-[var(--zn-syntax-heading)] font-mono text-sm">
        {inlineContent.props.value}
      </span>
    ),
  }
);
```

---

## 5. State Management

### `useFileStore.ts` (Zustand)

```typescript
interface FileStore {
  tree: FolderNode;                    // Root folder
  activeFileId: string | null;         // Currently open file
  expandedFolderIds: Set<string>;      // Which folders are open
  openTabs: string[];                  // Open file IDs (tab bar)

  setActiveFile: (id: string) => void;
  toggleFolder: (id: string) => void;
  closeTab: (id: string) => void;
  createFile: (parentId: string, name: string) => void;
  deleteFile: (id: string) => void;
  renameFile: (id: string, name: string) => void;
}
```

### `useEditorStore.ts` (Zustand)

```typescript
interface EditorStore {
  cursorLine: number;
  cursorCol: number;
  isDirty: boolean;                    // Unsaved changes
  syncStatus: 'synced' | 'syncing' | 'offline';

  setCursor: (line: number, col: number) => void;
  setDirty: (dirty: boolean) => void;
  setSyncStatus: (status: string) => void;
}
```

### `useUIStore.ts` (Zustand)

```typescript
interface UIStore {
  sidebarVisible: boolean;
  activePanel: 'journal' | 'search' | 'calendar' | 'tags';
  searchOpen: boolean;                 // Ctrl+K modal

  toggleSidebar: () => void;
  setActivePanel: (panel: string) => void;
  toggleSearch: () => void;
}
```

---

## 6. Local Persistence (IndexedDB)

### `lib/storage.ts`

```typescript
import { openDB } from 'idb';

const DB_NAME = 'zernote';
const DB_VERSION = 1;

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Documents store: keyed by file ID, value is BlockNote JSON
      db.createObjectStore('documents', { keyPath: 'id' });
      // File tree store: single record holding the full tree
      db.createObjectStore('tree', { keyPath: 'key' });
      // Settings store
      db.createObjectStore('settings', { keyPath: 'key' });
    },
  });
}

export async function saveDocument(id: string, content: Block[]) {
  const db = await getDB();
  await db.put('documents', { id, content, updatedAt: Date.now() });
}

export async function loadDocument(id: string): Promise<Block[] | null> {
  const db = await getDB();
  const doc = await db.get('documents', id);
  return doc?.content ?? null;
}

export async function saveTree(tree: FolderNode) {
  const db = await getDB();
  await db.put('tree', { key: 'root', tree });
}

export async function loadTree(): Promise<FolderNode | null> {
  const db = await getDB();
  const record = await db.get('tree', 'root');
  return record?.tree ?? null;
}
```

---

## 7. StatusBar (`components/shell/StatusBar.tsx`)

Matches the design's blue bottom bar exactly.

```tsx
export function StatusBar() {
  const { cursorLine, cursorCol, syncStatus } = useEditorStore();
  const { activeFileId } = useFileStore();

  return (
    <div
      className="h-6 flex items-center justify-between px-3 font-mono text-white select-none"
      style={{ backgroundColor: 'rgba(19, 91, 236, 0.9)', fontSize: 'var(--zn-font-size-xs)' }}
    >
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1">
          <GitBranch size={12} /> main*
        </span>
        <span className="flex items-center gap-1">
          <Cloud size={12} /> Synced
        </span>
        <span className="flex items-center gap-1 text-green-300">
          <CheckCircle size={12} /> All tasks saved
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span>Ln {cursorLine}, Col {cursorCol}</span>
        <span>UTF-8</span>
        <span>Markdown</span>
        <span className="flex items-center gap-1">
          <Spellcheck size={12} /> Spell Check
        </span>
      </div>
    </div>
  );
}
```

---

## 8. Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+K` | Open search dialog |
| `Ctrl+S` | Save current document (explicit flush to IndexedDB) |
| `Ctrl+B` | Toggle sidebar |
| `Ctrl+N` | New entry (today's date) |
| `Ctrl+Shift+P` | Command palette (future) |
| `Ctrl+/` | Toggle checklist on current line |
| `/` at start of block | Open slash menu (BlockNote built-in) |

Register globally via `useEffect` in `AppShell`:

```tsx
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'k') {
      e.preventDefault();
      toggleSearch();
    }
    if (e.ctrlKey && e.key === 'b') {
      e.preventDefault();
      toggleSidebar();
    }
  };
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}, []);
```

---

## 9. Build Order (Implementation Phases)

### Phase 1 — Shell & Layout (Day 1)

1. Scaffold Vite project: `pnpm create vite zernote --template react-ts`.
2. Install Tailwind: `pnpm add -D tailwindcss @tailwindcss/vite` and add the Vite plugin to `vite.config.ts`.
3. Set up `src/index.css` with all CSS variables from Section 3. Import it in `src/main.tsx`.
4. Load fonts via `<link>` tags in `index.html` (Google Fonts for JetBrains Mono, Fontsource or CDN for Geist Sans).
5. Build `App.tsx` → renders `<AppShell />` as the sole root component.
6. Build `AppShell` with hardcoded dimensions — get the 5-panel grid rendering.
7. Build `TitleBar` (static, no interactivity yet).
8. Build `ActivityBar` with icons, highlight first icon as active.
9. Build `StatusBar` with hardcoded values.

**Deliverable:** Empty app shell that matches the screenshot layout pixel-for-pixel.

### Phase 2 — Sidebar & File Tree (Day 2)

1. Define `TreeNode` types.
2. Create `useFileStore` with hardcoded sample tree (matching the screenshot: `my-dev-journal/2023/October/` with three .md files, September folder, TODO.md, ideas.md).
3. Build `FileTreeNode` — recursive, handles expand/collapse, shows correct icons and colors.
4. Build `Sidebar` with filter input + tree.
5. Wire up active file selection — clicking a file updates `activeFileId`.

**Deliverable:** Fully interactive sidebar matching the design.

### Phase 3 — Editor Core (Day 3-4)

1. Install BlockNote: `pnpm add @blocknote/core @blocknote/react @blocknote/mantine`.
2. Build `ZernoteEditor` with default configuration.
3. Apply all CSS overrides from Section 3 — dark theme, monospace font, heading colors.
4. Build `TabBar` and `Breadcrumbs` — driven by `activeFileId` from the store.
5. Style the checklist checkbox via CSS (no custom block needed).
6. Populate the editor with sample content matching the screenshot (Oct 24 entry).

**Deliverable:** Editor renders the exact content from the design with correct styling.

### Phase 4 — Line Numbers & Polish (Day 5)

1. Build `LineNumbers` component using DOM measurement of editor blocks.
2. Implement code block with Shiki highlighting (custom BlockNote block).
3. Implement inline tag block for JIRA-style pills.
4. Add `Ctrl+K` search dialog (visual only for now).
5. Wire up cursor position tracking for the status bar.

**Deliverable:** Feature-complete editor view matching the screenshot.

### Phase 5 — Persistence & Interactions (Day 6-7)

1. Set up IndexedDB via `idb`.
2. Auto-save on editor change (debounced, 500ms).
3. Load documents when switching files.
4. Create new entry (auto-names as `YYYY-MM-DD.md`).
5. Delete file (with confirmation).
6. Keyboard shortcuts (Ctrl+K, Ctrl+B, Ctrl+S, Ctrl+N).

**Deliverable:** Fully functional local-first developer journal.

---

## 10. Dependencies (package.json)

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "@blocknote/core": "^0.22.0",
    "@blocknote/react": "^0.22.0",
    "@blocknote/mantine": "^0.22.0",
    "zustand": "^4.5.0",
    "idb": "^8.0.0",
    "lucide-react": "^0.400.0",
    "shiki": "^1.10.0"
  },
  "devDependencies": {
    "vite": "^6.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.5.0",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/vite": "^4.0.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0"
  }
}
```

---

## 11. Key Risks & Mitigations

| Risk | Mitigation |
|---|---|
| BlockNote checkbox styling doesn't respect CSS overrides | Use `::part()` selectors or replace the checklist component entirely via BlockNote's `replaceComponent` API |
| Line numbers misalign with editor content on scroll | Use a shared scroll container and sync scroll positions, or absolutely position numbers relative to block DOM elements |
| Shiki bundle size is large (~2MB) | Use `shiki/wasm` with lazy loading; only load languages the user actually uses |
| BlockNote's dark theme overrides our variables | Increase CSS specificity with `.zernote-editor .bn-editor` prefix or use `!important` on critical overrides |
| IndexedDB quota limits on large journals | Implement a storage usage indicator; compress content before storing with `lz-string` |

---

## 12. Future Considerations (Not in Scope Now)

- **Backend & sync**: Supabase or self-hosted Postgres + real-time sync.
- **Collaboration**: Yjs integration (BlockNote supports it natively).
- **Electron/Tauri**: Desktop app wrapper for native file system access. Vite works natively with both — no build config changes needed.
- **Git integration**: Actual `.md` file export and git commit from the UI.
- **AI features**: Summarize entries, auto-tag, smart search.
- **Calendar view**: Visual timeline of entries.
- **Tags/backlinks**: Wiki-style cross-referencing between entries.
