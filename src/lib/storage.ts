import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface ZernoteDB extends DBSchema {
  documents: {
    key: string;
    value: {
      id: string;
      content: any[];
      updatedAt: number;
    };
  };
}

const DB_NAME = 'zernote';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<ZernoteDB> | null = null;

async function getDB(): Promise<IDBPDatabase<ZernoteDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<ZernoteDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('documents')) {
        db.createObjectStore('documents', { keyPath: 'id' });
      }
    },
  });

  return dbInstance;
}

export async function saveDocument(id: string, content: any[]) {
  const db = await getDB();
  await db.put('documents', { id, content, updatedAt: Date.now() });
}

export async function loadDocument(id: string): Promise<any[] | null> {
  const db = await getDB();
  const doc = await db.get('documents', id);
  return doc?.content ?? null;
}
