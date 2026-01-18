import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { RichTextEditor } from "./RichTextEditor";

interface Note {
  _id: Id<"notes">;
  title: string;
  content: string;
  folderId?: Id<"folders">;
}

interface NoteEditorFormProps {
  initialTitle: string;
  initialContent: string;
  noteId: Id<"notes"> | null;
  category: "personal" | "business";
  folderId?: Id<"folders">;
  onNoteCreated: (noteId: Id<"notes">) => void;
}

// Debounce delay in ms
const DEBOUNCE_DELAY = 500;

function NoteEditorForm({
  initialTitle,
  initialContent,
  noteId,
  category,
  folderId,
  onNoteCreated,
}: NoteEditorFormProps) {
  const createNote = useMutation(api.notes.create);
  const updateNote = useMutation(api.notes.update);

  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasCreatedNoteRef = useRef(false);
  const noteIdRef = useRef(noteId);

  // Keep noteId ref in sync for cleanup
  useEffect(() => {
    noteIdRef.current = noteId;
  }, [noteId]);

  // Debounced save function
  const debouncedSave = useCallback(
    async (newTitle: string, newContent: string, currentNoteId: Id<"notes"> | null) => {
      if (currentNoteId) {
        // Update existing note
        setIsSaving(true);
        await updateNote({
          id: currentNoteId,
          title: newTitle,
          content: newContent,
        });
        setIsSaving(false);
        setLastSaved(new Date());
      } else if (
        !hasCreatedNoteRef.current &&
        (newTitle.trim() || newContent.trim())
      ) {
        // Create new note only if there's content
        hasCreatedNoteRef.current = true;
        setIsSaving(true);
        const newNoteId = await createNote({
          title: newTitle,
          content: newContent,
          category,
          folderId,
        });
        setIsSaving(false);
        setLastSaved(new Date());
        noteIdRef.current = newNoteId;
        onNoteCreated(newNoteId);
      }
    },
    [category, folderId, createNote, updateNote, onNoteCreated]
  );

  // Schedule save on content change
  const scheduleAutoSave = useCallback(
    (newTitle: string, newContent: string) => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        debouncedSave(newTitle, newContent, noteIdRef.current);
      }, DEBOUNCE_DELAY);
    },
    [debouncedSave]
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    scheduleAutoSave(newTitle, content);
  };

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    scheduleAutoSave(title, newContent);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="border-b px-6 py-4">
        <input
          type="text"
          placeholder="Untitled"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          className="w-full text-3xl font-bold bg-transparent border-none outline-none placeholder:text-muted-foreground/50"
        />
        <div className="mt-2 text-xs text-muted-foreground">
          {isSaving ? (
            <span>Saving...</span>
          ) : lastSaved ? (
            <span>Saved at {lastSaved.toLocaleTimeString()}</span>
          ) : (
            <span>Auto-save enabled</span>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <RichTextEditor
          content={content}
          onChange={handleContentChange}
          placeholder="Start writing..."
        />
      </div>
    </div>
  );
}

interface NoteEditorProps {
  noteId: Id<"notes"> | null;
  category: "personal" | "business";
  folderId?: Id<"folders">;
  onNoteCreated: (noteId: Id<"notes">) => void;
}

export function NoteEditor({
  noteId,
  category,
  folderId,
  onNoteCreated,
}: NoteEditorProps) {
  const note = useQuery(api.notes.get, noteId ? { id: noteId } : "skip") as
    | Note
    | null
    | undefined;

  if (noteId && note === undefined) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Loading...
      </div>
    );
  }

  return (
    <NoteEditorForm
      key={noteId ?? "new"}
      initialTitle={note?.title ?? ""}
      initialContent={note?.content ?? ""}
      noteId={noteId}
      category={category}
      folderId={folderId}
      onNoteCreated={onNoteCreated}
    />
  );
}
