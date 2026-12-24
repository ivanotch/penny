export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
  synced: boolean;
}

export interface NoteInput {
  title: string;
  content: string;
}

const DB_NAME = "penny-notes-db";
const DB_VERSION = 1;
const STORE_NAME = "notes";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("IndexedDB is not available in this environment.")
    );
  }

  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("updatedAt", "updatedAt", { unique: false });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onclose = () => {
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error("Failed to open IndexedDB."));
    };
  });

  return dbPromise;
}

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function getAllNotes(): Promise<Note[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const notes = (request.result as Note[]).sort(
        (a, b) => b.updatedAt - a.updatedAt
      );
      resolve(notes);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getNoteById(id: string): Promise<Note | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).get(id);

    request.onsuccess = () => resolve(request.result as Note | undefined);
    request.onerror = () => reject(request.error);
  });
}

export async function createNote(input: NoteInput): Promise<Note> {
  const db = await openDB();
  const note: Note = {
    id: generateId(),
    title: input.title.trim() || "Untitled note",
    content: input.content,
    updatedAt: Date.now(),
    synced: false,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).add(note);

    tx.oncomplete = () => resolve(note);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Create note aborted."));
  });
}

export async function updateNote(
  id: string,
  patch: Partial<NoteInput>
): Promise<Note | null> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const getRequest = store.get(id);
    let updated: Note | null = null;

    getRequest.onsuccess = () => {
      const existing = getRequest.result as Note | undefined;
      if (!existing) return;

      updated = {
        ...existing,
        title:
          patch.title !== undefined
            ? patch.title.trim() || "Untitled note"
            : existing.title,
        content: patch.content !== undefined ? patch.content : existing.content,
        updatedAt: Date.now(),
        synced: false,
      };
      store.put(updated);
    };

    tx.oncomplete = () => resolve(updated);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Update note aborted."));
  });
}

export async function deleteNote(id: string): Promise<void> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Delete note aborted."));
  });
}

export async function getUnsyncedNotes(): Promise<Note[]> {
  // Filtered in memory because IndexedDB keys do not support booleans.
  const notes = await getAllNotes();
  return notes.filter((note) => !note.synced);
}

export async function markNoteSynced(
  id: string,
  expectedUpdatedAt?: number
): Promise<void> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const getRequest = store.get(id);

    getRequest.onsuccess = () => {
      const existing = getRequest.result as Note | undefined;
      if (!existing) return;
      if (
        expectedUpdatedAt !== undefined &&
        existing.updatedAt !== expectedUpdatedAt
      ) {
        return; // Local edit happened while syncing; leave it unsynced.
      }
      store.put({ ...existing, synced: true });
    };

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Sync flag update aborted."));
  });
}
