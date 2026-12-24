"use client";

import { useEffect, useState, FormEvent } from "react";
import {
  Note,
  getAllNotes,
  createNote,
  updateNote,
  deleteNote,
} from "@/lib/db";

export default function HomePage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load notes from IndexedDB on mount
  useEffect(() => {
    let active = true;

    async function loadNotes() {
      try {
        const stored = await getAllNotes();
        if (!active) return;
        setNotes(stored);
        if (stored.length > 0) {
          setSelectedId(stored[0].id);
          setTitle(stored[0].title);
          setContent(stored[0].content);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load notes.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadNotes();
    return () => {
      active = false;
    };
  }, []);

  // Track browser online/offline status safely after hydration
  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  function handleSelectNote(note: Note) {
    setSelectedId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setError(null);
  }

  function handleNewNote() {
    setSelectedId(null);
    setTitle("");
    setContent("");
    setError(null);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;

    setIsSaving(true);
    setError(null);

    try {
      let savedNote: Note | null = null;

      if (selectedId) {
        savedNote = await updateNote(selectedId, { title, content });
      } else {
        savedNote = await createNote({ title, content });
      }

      const refreshed = await getAllNotes();
      setNotes(refreshed);

      if (savedNote) {
        setSelectedId(savedNote.id);
        setTitle(savedNote.title);
        setContent(savedNote.content);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save note.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);

    try {
      await deleteNote(id);
      const refreshed = await getAllNotes();
      setNotes(refreshed);

      if (selectedId === id) {
        if (refreshed.length > 0) {
          setSelectedId(refreshed[0].id);
          setTitle(refreshed[0].title);
          setContent(refreshed[0].content);
        } else {
          handleNewNote();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete note.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Penny
          </h1>
          <span className="text-xs text-slate-400">Offline AI Notes</span>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium border ${
            isOnline
              ? "bg-emerald-950/60 text-emerald-300 border-emerald-800"
              : "bg-amber-950/60 text-amber-300 border-amber-800"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isOnline ? "bg-emerald-400" : "bg-amber-400"
            }`}
          />
          {isOnline ? "Online" : "Offline (Local Mode)"}
        </span>
      </header>

      {error && (
        <div className="bg-red-950/70 border-b border-red-800 px-6 py-2 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Main Split View */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 max-w-6xl w-full mx-auto">
        {/* Sidebar: Notes List */}
        <aside className="border-b md:border-b-0 md:border-r border-slate-800 p-4 flex flex-col gap-3">
          <button
            type="button"
            onClick={handleNewNote}
            className="w-full rounded-lg bg-cyan-600 hover:bg-cyan-500 transition-colors px-4 py-2 text-sm font-medium text-white cursor-pointer"
          >
            + New Note
          </button>

          {isLoading ? (
            <p className="text-sm text-slate-400 py-4 text-center">
              Loading notes...
            </p>
          ) : notes.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No notes yet. Create one to store it locally in IndexedDB.
            </p>
          ) : (
            <ul className="space-y-2 overflow-y-auto max-h-[65vh]">
              {notes.map((note) => {
                const isSelected = note.id === selectedId;
                return (
                  <li key={note.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectNote(note)}
                      className={`w-full text-left rounded-lg p-3 border transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-slate-800/90 border-cyan-500/70"
                          : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm truncate text-slate-100">
                          {note.title}
                        </span>
                        <span
                          className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded ${
                            note.synced
                              ? "bg-emerald-950 text-emerald-300"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {note.synced ? "Synced" : "Local"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-1">
                        {note.content || "Empty note"}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        {new Date(note.updatedAt).toLocaleString()}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Editor Pane */}
        <section className="md:col-span-2 p-6 flex flex-col">
          <form onSubmit={handleSave} className="flex-1 flex flex-col gap-4">
            <input
              type="text"
              placeholder="Note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:outline-none px-4 py-2.5 text-lg font-medium text-white placeholder:text-slate-500"
            />

            <textarea
              placeholder="Write your note here... Saved locally even when offline."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={14}
              className="w-full flex-1 rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:outline-none p-4 text-sm leading-relaxed text-slate-200 placeholder:text-slate-500 resize-none"
            />

            <div className="flex items-center justify-between pt-2">
              <div>
                {selectedId && (
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedId)}
                    className="rounded-lg border border-red-900 bg-red-950/50 hover:bg-red-900/60 transition-colors px-4 py-2 text-sm font-medium text-red-300 cursor-pointer"
                  >
                    Delete
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isSaving || (!title.trim() && !content.trim())}
                className="rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors px-5 py-2 text-sm font-medium text-white cursor-pointer"
              >
                {isSaving
                  ? "Saving..."
                  : selectedId
                  ? "Update Note"
                  : "Save Note"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
