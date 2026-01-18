import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { FolderTree } from "@/components/FolderTree";
import { NoteEditor } from "@/components/NoteEditor";
import { SettingsDialog } from "@/components/SettingsDialog";
import { useTheme } from "@/lib/ThemeContext";
import { Settings, BookOpen } from "lucide-react";
import type { Id } from "../convex/_generated/dataModel";

type Category = "personal" | "business";

function App() {
  const [activeTab, setActiveTab] = useState<Category>("personal");
  const [selectedNoteId, setSelectedNoteId] = useState<Id<"notes"> | null>(null);
  const [pendingFolderId, setPendingFolderId] = useState<Id<"folders"> | undefined>();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const { theme } = useTheme();
  const createNote = useMutation(api.notes.create);

  const handleTabChange = (value: string) => {
    setActiveTab(value as Category);
    setSelectedNoteId(null);
    setPendingFolderId(undefined);
  };

  const handleCreateNote = async (folderId?: Id<"folders">) => {
    const noteId = await createNote({
      title: "",
      content: "",
      category: activeTab,
      folderId,
    });
    setSelectedNoteId(noteId);
    setPendingFolderId(folderId);
  };

  const handleNoteCreated = (noteId: Id<"notes">) => {
    setSelectedNoteId(noteId);
  };

  return (
    <div className="h-screen flex flex-col bg-background text-foreground">
      {/* Header */}
      <header className="h-12 border-b border-border bg-card flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-primary" />
            </div>
            <span className="font-semibold text-lg">Zernote</span>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="h-8">
            <TabsTrigger value="personal" className="text-xs px-4">
              Personal
            </TabsTrigger>
            <TabsTrigger value="business" className="text-xs px-4">
              Business
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground hidden sm:inline">
            {theme.name}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="w-8 h-8 p-0"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-60 border-r border-border bg-sidebar shrink-0 overflow-hidden">
          <FolderTree
            category={activeTab}
            selectedNoteId={selectedNoteId}
            onSelectNote={setSelectedNoteId}
            onCreateNote={handleCreateNote}
          />
        </aside>

        {/* Editor */}
        <main className="flex-1 overflow-hidden bg-background">
          {selectedNoteId || pendingFolderId !== undefined ? (
            <NoteEditor
              key={selectedNoteId ?? "new"}
              noteId={selectedNoteId}
              category={activeTab}
              folderId={pendingFolderId}
              onNoteCreated={handleNoteCreated}
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-md mx-auto p-8">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-6">
                  <BookOpen className="w-8 h-8 text-muted-foreground" />
                </div>
                <h2 className="text-xl font-semibold mb-2">No note selected</h2>
                <p className="text-muted-foreground text-sm mb-6">
                  Select a note from the sidebar or create a new one to get started.
                  Your notes are automatically saved as you type.
                </p>
                <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">
                      Right-click
                    </kbd>
                    <span>Format text</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Settings Dialog */}
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}

export default App;
