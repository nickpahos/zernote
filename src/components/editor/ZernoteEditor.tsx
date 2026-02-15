import { useEffect, useRef, useCallback } from 'react';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';
import { saveDocument, loadDocument } from '@/lib/storage';

const DOC_ID = 'default';

export function ZernoteEditor() {
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editor = useCreateBlockNote();

  // Load document on mount
  useEffect(() => {
    if (!editor) return;

    const loadContent = async () => {
      const content = await loadDocument(DOC_ID);
      if (content && content.length > 0) {
        editor.replaceBlocks(editor.document, content);
      }
    };

    loadContent();
  }, [editor]);

  // Auto-save with debouncing
  const handleChange = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await saveDocument(DOC_ID, editor.document);
      } catch (error) {
        console.error('Failed to save document:', error);
      }
    }, 500);
  }, [editor]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden min-h-0">
      <div className="flex-1 overflow-y-auto">
        <BlockNoteView editor={editor} theme="dark" onChange={handleChange} />
      </div>
    </div>
  );
}
