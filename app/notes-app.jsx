"use client";

import { useCallback, useEffect, useState } from "react";

function formatDate(value) {
  if (!value) return "Just now";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function NotesApp() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");

  const loadNotes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/notes", { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Could not load notes.");

      setNotes(Array.isArray(data.notes) ? data.notes : []);
      setConnected(true);
    } catch (loadError) {
      setConnected(false);
      setError(loadError.message || "Could not connect to the app.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  async function handleSubmit(event) {
    event.preventDefault();
    const noteText = text.trim();

    if (!noteText) {
      setError("Type a note before saving.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: noteText }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Could not save note.");

      setNotes((current) => [data.note, ...current].slice(0, 50));
      setText("");
      setConnected(true);
    } catch (saveError) {
      setError(saveError.message || "Could not save the note.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen px-5 py-10 text-slate-900 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <header className="mb-9 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Next.js · Tailwind · PostgreSQL
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Notes playground
            </h1>
            <p className="mt-2 text-slate-600">
              Add a note and confirm it is saved in PostgreSQL.
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${
              connected
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600"
            }`}
            role="status"
          >
            <span
              className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-400"}`}
            />
            {connected ? "Database connected" : "Checking connection"}
          </div>
        </header>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/60 sm:p-8">
          <form onSubmit={handleSubmit}>
            <label htmlFor="note" className="mb-2 block text-sm font-semibold">
              New test note
            </label>
            <textarea
              id="note"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={240}
              rows={3}
              placeholder="Try: PostgreSQL is connected!"
              className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-100"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">{text.length}/240</span>
              <button
                type="submit"
                disabled={saving || !text.trim()}
                className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save to PostgreSQL"}
              </button>
            </div>
          </form>

          {error && (
            <div
              className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              role="alert"
            >
              {error}
            </div>
          )}

          <div className="mt-9 border-t border-slate-200 pt-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Saved notes</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Showing the latest {Math.min(notes.length, 50)} notes
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadNotes()}
                disabled={loading}
                className="rounded-lg px-3 py-2 text-sm font-medium text-teal-800 hover:bg-teal-50 disabled:opacity-50"
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                Loading notes…
              </p>
            ) : notes.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                No notes yet. Add one above to test the database connection.
              </p>
            ) : (
              <ul className="space-y-3">
                {notes.map((note) => (
                  <li
                    key={note.id}
                    className="rounded-xl border border-slate-200 px-4 py-3"
                  >
                    <p className="break-words text-sm leading-6">{note.text}</p>
                    <time
                      className="mt-2 block text-xs text-slate-500"
                      dateTime={new Date(note.createdAt).toISOString()}
                    >
                      {formatDate(note.createdAt)}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <p className="mt-5 text-center text-xs leading-5 text-slate-500">
          Local test app only. Don’t put real or sensitive data in this demo.
        </p>
      </div>
    </main>
  );
}
