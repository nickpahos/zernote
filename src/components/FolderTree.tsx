import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  FileText,
  Plus,
  MoreHorizontal,
  Trash2,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FolderType {
  _id: Id<"folders">;
  name: string;
  parentId?: Id<"folders">;
  category: "personal" | "business";
}

interface NoteType {
  _id: Id<"notes">;
  title: string;
  folderId?: Id<"folders">;
}

interface FolderTreeProps {
  category: "personal" | "business";
  selectedNoteId: Id<"notes"> | null;
  onSelectNote: (noteId: Id<"notes">) => void;
  onCreateNote: (folderId?: Id<"folders">) => void;
}

function FolderItem({
  folder,
  folders,
  notes,
  selectedNoteId,
  onSelectNote,
  onCreateNote,
  level = 0,
}: {
  folder: FolderType;
  folders: FolderType[];
  notes: NoteType[];
  selectedNoteId: Id<"notes"> | null;
  onSelectNote: (noteId: Id<"notes">) => void;
  onCreateNote: (folderId?: Id<"folders">) => void;
  level?: number;
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(folder.name);

  const renameFolder = useMutation(api.folders.rename);
  const removeFolder = useMutation(api.folders.remove);
  const createFolder = useMutation(api.folders.create);

  const childFolders = folders.filter((f) => f.parentId === folder._id);
  const childNotes = notes.filter((n) => n.folderId === folder._id);

  const handleRename = () => {
    if (editName.trim() && editName !== folder.name) {
      renameFolder({ id: folder._id, name: editName.trim() });
    }
    setIsEditing(false);
  };

  return (
    <div>
      <div
        className="group flex items-center gap-1 py-1.5 px-2 mx-1 rounded-md hover:bg-sidebar-accent cursor-pointer transition-colors"
        style={{ paddingLeft: `${level * 12 + 8}px` }}
      >
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-0.5 hover:bg-muted-foreground/20 rounded"
        >
          {isOpen ? (
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
          )}
        </button>
        {isOpen ? (
          <FolderOpen className="h-4 w-4 text-muted-foreground" />
        ) : (
          <Folder className="h-4 w-4 text-muted-foreground" />
        )}
        {isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRename();
              if (e.key === "Escape") setIsEditing(false);
            }}
            className="flex-1 bg-transparent text-sm outline-none border-b border-primary"
            autoFocus
          />
        ) : (
          <span className="flex-1 text-sm truncate">{folder.name}</span>
        )}
        <div className="opacity-0 group-hover:opacity-100 flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-5 w-5 p-0">
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => onCreateNote(folder._id)}>
                <FileText className="h-4 w-4 mr-2" />
                New Note
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  createFolder({
                    name: "New Folder",
                    category: folder.category,
                    parentId: folder._id,
                  })
                }
              >
                <Folder className="h-4 w-4 mr-2" />
                New Subfolder
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsEditing(true)}>
                <Pencil className="h-4 w-4 mr-2" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => removeFolder({ id: folder._id })}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {isOpen && (
        <div>
          {childFolders.map((childFolder) => (
            <FolderItem
              key={childFolder._id}
              folder={childFolder}
              folders={folders}
              notes={notes}
              selectedNoteId={selectedNoteId}
              onSelectNote={onSelectNote}
              onCreateNote={onCreateNote}
              level={level + 1}
            />
          ))}
          {childNotes.map((note) => (
            <NoteItem
              key={note._id}
              note={note}
              isSelected={selectedNoteId === note._id}
              onSelect={() => onSelectNote(note._id)}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function NoteItem({
  note,
  isSelected,
  onSelect,
  level,
}: {
  note: NoteType;
  isSelected: boolean;
  onSelect: () => void;
  level: number;
}) {
  const removeNote = useMutation(api.notes.remove);

  return (
    <div
      className={`group flex items-center gap-2 py-1.5 px-2 mx-1 rounded-md cursor-pointer transition-colors ${
        isSelected
          ? "bg-primary/15 text-primary"
          : "hover:bg-sidebar-accent"
      }`}
      style={{ paddingLeft: `${level * 12 + 24}px` }}
      onClick={onSelect}
    >
      <FileText className="h-4 w-4 text-muted-foreground" />
      <span className="flex-1 text-sm truncate">{note.title || "Untitled"}</span>
      <Button
        variant="ghost"
        size="sm"
        className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100"
        onClick={(e) => {
          e.stopPropagation();
          removeNote({ id: note._id });
        }}
      >
        <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
      </Button>
    </div>
  );
}

export function FolderTree({
  category,
  selectedNoteId,
  onSelectNote,
  onCreateNote,
}: FolderTreeProps) {
  const folders = useQuery(api.folders.list, { category }) as FolderType[] | undefined;
  const notes = useQuery(api.notes.list, { category }) as NoteType[] | undefined;
  const createFolder = useMutation(api.folders.create);

  if (!folders || !notes) {
    return <div className="p-4 text-muted-foreground text-sm">Loading...</div>;
  }

  const rootFolders = folders.filter((f) => !f.parentId);
  const rootNotes = notes.filter((n) => !n.folderId);

  return (
    <div className="h-full flex flex-col text-sidebar-foreground">
      <div className="flex items-center justify-between p-3 border-b border-sidebar-border">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {category}
        </span>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 hover:bg-sidebar-accent"
            onClick={() => onCreateNote()}
            title="New Note"
          >
            <FileText className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 hover:bg-sidebar-accent"
            onClick={() =>
              createFolder({ name: "New Folder", category })
            }
            title="New Folder"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto py-1">
        {rootFolders.map((folder) => (
          <FolderItem
            key={folder._id}
            folder={folder}
            folders={folders}
            notes={notes}
            selectedNoteId={selectedNoteId}
            onSelectNote={onSelectNote}
            onCreateNote={onCreateNote}
          />
        ))}
        {rootNotes.map((note) => (
          <NoteItem
            key={note._id}
            note={note}
            isSelected={selectedNoteId === note._id}
            onSelect={() => onSelectNote(note._id)}
            level={0}
          />
        ))}
        {rootFolders.length === 0 && rootNotes.length === 0 && (
          <div className="p-4 text-center text-muted-foreground text-sm">
            No notes yet. Create your first note!
          </div>
        )}
      </div>
    </div>
  );
}
