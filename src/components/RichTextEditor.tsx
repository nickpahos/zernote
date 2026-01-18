import { useEffect, useRef, useState, useCallback } from "react";
import { useEditor, EditorContent, NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";

const lowlight = createLowlight(common);

const CodeBlockComponent = () => {
  return (
    <NodeViewWrapper className="code-block relative group w-fit max-w-full">
      <pre className="p-4 border rounded">
        <NodeViewContent as="code" />
      </pre>
    </NodeViewWrapper>
  );
};

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

interface MenuPosition {
  x: number;
  y: number;
}

export function RichTextEditor({
  content,
  onChange,
  placeholder = "Start writing...",
}: RichTextEditorProps) {
  const isInternalChange = useRef(false);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      Placeholder.configure({
        placeholder,
      }),
      CodeBlockLowlight.extend({
        addNodeView() {
          return ReactNodeViewRenderer(CodeBlockComponent);
        },
      }).configure({
        lowlight,
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      isInternalChange.current = true;
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base dark:prose-invert max-w-none min-h-[calc(100vh-200px)] p-6 focus:outline-none",
      },
    },
  });

  // Sync content from props when it changes externally
  useEffect(() => {
    if (editor && !isInternalChange.current) {
      const currentContent = editor.getHTML();
      if (content !== currentContent) {
        editor.commands.setContent(content);
      }
    }
    isInternalChange.current = false;
  }, [content, editor]);

  // Handle right-click context menu
  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      if (!editor) return;

      const { from, to } = editor.state.selection;
      const hasSelection = from !== to;

      if (hasSelection) {
        e.preventDefault();
        setMenuPosition({ x: e.clientX, y: e.clientY });
      }
    },
    [editor]
  );

  // Close menu when clicking outside
  useEffect(() => {
    const handleClick = () => {
      if (menuPosition) {
        setMenuPosition(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuPosition(null);
      }
    };

    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuPosition]);

  if (!editor) {
    return null;
  }

  const menuItems = [
    {
      label: "Bold",
      shortcut: "Ctrl+B",
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: editor.isActive("bold"),
    },
    {
      label: "Italic",
      shortcut: "Ctrl+I",
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: editor.isActive("italic"),
    },
    {
      label: "Strikethrough",
      shortcut: "Ctrl+Shift+S",
      action: () => editor.chain().focus().toggleStrike().run(),
      isActive: editor.isActive("strike"),
    },
    { type: "separator" as const },
    {
      label: "Heading 1",
      shortcut: "Ctrl+Alt+1",
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      isActive: editor.isActive("heading", { level: 1 }),
    },
    {
      label: "Heading 2",
      shortcut: "Ctrl+Alt+2",
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: editor.isActive("heading", { level: 2 }),
    },
    {
      label: "Heading 3",
      shortcut: "Ctrl+Alt+3",
      action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      isActive: editor.isActive("heading", { level: 3 }),
    },
    { type: "separator" as const },
    {
      label: "Bullet List",
      shortcut: "Ctrl+Shift+8",
      action: () => editor.chain().focus().toggleBulletList().run(),
      isActive: editor.isActive("bulletList"),
    },
    {
      label: "Numbered List",
      shortcut: "Ctrl+Shift+7",
      action: () => editor.chain().focus().toggleOrderedList().run(),
      isActive: editor.isActive("orderedList"),
    },
    {
      label: "Blockquote",
      shortcut: "Ctrl+Shift+B",
      action: () => editor.chain().focus().toggleBlockquote().run(),
      isActive: editor.isActive("blockquote"),
    },
    {
      label: "Code",
      shortcut: "Ctrl+E",
      action: () => editor.chain().focus().toggleCode().run(),
      isActive: editor.isActive("code"),
    },
    {
      label: "Code Block",
      shortcut: "Ctrl+Alt+C",
      action: () => {
        if (editor.isActive("codeBlock")) {
          return editor.chain().focus().toggleCodeBlock().run();
        }
        const { from, to } = editor.state.selection;
        if (from === to) {
          return editor.chain().focus().toggleCodeBlock().run();
        }
        const text = editor.state.doc.textBetween(from, to, "\n");
        return editor.chain().focus().deleteSelection().setCodeBlock().insertContent(text).run();
      },
      isActive: editor.isActive("codeBlock"),
    },
  ];

  return (
    <div ref={editorContainerRef} className="relative" onContextMenu={handleContextMenu}>
      <EditorContent editor={editor} />

      {/* Context Menu */}
      {menuPosition && (
        <div
          className="fixed z-50 min-w-[200px] overflow-hidden rounded-lg border bg-popover p-1 shadow-lg animate-in fade-in-0 zoom-in-95"
          style={{
            left: menuPosition.x,
            top: menuPosition.y,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {menuItems.map((item, index) =>
            "type" in item && item.type === "separator" ? (
              <div
                key={index}
                className="my-1 h-px bg-border"
              />
            ) : (
              <button
                key={index}
                onClick={() => {
                  if ("action" in item) {
                    item.action();
                  }
                  setMenuPosition(null);
                }}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground ${
                  "isActive" in item && item.isActive
                    ? "bg-accent/50 text-accent-foreground"
                    : ""
                }`}
              >
                <span>{"label" in item ? item.label : ""}</span>
                <span className="ml-4 text-xs text-muted-foreground">
                  {"shortcut" in item ? item.shortcut : ""}
                </span>
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
