'use client';

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ReadingItem } from "@/hooks/useReadingList";
import { ListFilter, useReadingList } from "@/hooks/useReadingList";

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

const FILTERS: { value: ListFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "completed", label: "Completed" },
];

type ReadingCardProps = {
  item: ReadingItem;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onNotesCommit: (id: string, notes: string) => void;
};

function ReadingCard({ item, onToggle, onRemove, onNotesCommit }: ReadingCardProps) {
  const [noteDraft, setNoteDraft] = useState(item.notes ?? "");

  return (
    <li
      className={cn(
        "rounded-3xl bg-white/80 p-5 shadow ring-1 ring-slate-200 transition",
        item.read ? "opacity-80 ring-emerald-100" : "shadow-indigo-100/40",
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex grow flex-col gap-2">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400">
            <span>{new Date(item.createdAt).toLocaleDateString()}</span>
            {item.source ? (
              <>
                <span>•</span>
                <span className="font-medium text-slate-500">{item.source}</span>
              </>
            ) : null}
          </div>
          <h2 className="text-lg font-semibold text-slate-900">{item.title}</h2>
          {item.url ? (
            <Link
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              Open link ↗
            </Link>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-row items-center gap-2 sm:flex-col">
          <button
            type="button"
            onClick={() => onToggle(item.id)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide transition",
              item.read
                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                : "bg-indigo-600 text-white hover:bg-indigo-700",
            )}
          >
            {item.read ? "Done" : "Mark read"}
          </button>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="rounded-full border border-transparent px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400 transition hover:border-rose-200 hover:text-rose-500"
          >
            Remove
          </button>
        </div>
      </div>
      <div className="mt-4">
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Notes
        </label>
        <textarea
          value={noteDraft}
          onChange={(event) => setNoteDraft(event.target.value)}
          onBlur={() => onNotesCommit(item.id, noteDraft)}
          rows={3}
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          placeholder="Add highlights or key ideas..."
        />
      </div>
    </li>
  );
}

export default function Home() {
  const { items, stats, isReady, addItem, toggleRead, removeItem, updateNotes } =
    useReadingList();
  const [filter, setFilter] = useState<ListFilter>("all");
  const [title, setTitle] = useState("");
  const [source, setSource] = useState("");
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .catch(() => {
          /* ignore registration failures */
        });
    }
  }, []);

  const filteredItems = useMemo(() => {
    if (filter === "unread") return items.filter((item) => !item.read);
    if (filter === "completed") return items.filter((item) => item.read);
    return items;
  }, [items, filter]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) {
      setFormError("Add a title so you remember what to read.");
      return;
    }
    addItem({ title, source, url, notes });
    setTitle("");
    setSource("");
    setUrl("");
    setNotes("");
    setFormError(null);
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-6">
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Pocket Pages
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Build a personal queue, go offline, and read without losing track.
            </p>
          </div>
          <span
            className={cn(
              "inline-flex w-fit items-center gap-2 rounded-full px-4 py-1 text-sm font-medium shadow-sm ring-1 ring-slate-200",
              isOnline ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700",
            )}
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                isOnline ? "bg-emerald-500" : "bg-amber-500",
              )}
            />
            {isOnline ? "Online sync ready" : "Offline mode"}
          </span>
        </div>
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-200 backdrop-blur">
            <p className="text-xs uppercase tracking-wide text-slate-500">Total</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-200 backdrop-blur">
            <p className="text-xs uppercase tracking-wide text-slate-500">Pending</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{stats.pending}</p>
          </div>
          <div className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-200 backdrop-blur">
            <p className="text-xs uppercase tracking-wide text-slate-500">Completed</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{stats.completed}</p>
          </div>
        </section>
      </header>

      <section className="rounded-3xl bg-white/80 p-6 shadow-lg shadow-indigo-100/40 ring-1 ring-slate-200 backdrop-blur">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="title">
              What do you want to read?
            </label>
            <input
              id="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Atomic Habits summary"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              autoComplete="off"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="source">
                Source / Author
              </label>
              <input
                id="source"
                value={source}
                onChange={(event) => setSource(event.target.value)}
                placeholder="Newsletter, blog, friend…"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="url">
                Link (optional)
              </label>
              <input
                id="url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://"
                inputMode="url"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="notes">
              Quick note
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              placeholder="Why does this matter? Add a prompt for future you."
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          {formError ? <p className="text-sm text-rose-500">{formError}</p> : null}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-2">
              {FILTERS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition",
                    filter === value
                      ? "bg-indigo-600 text-white shadow"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Save to queue
            </button>
          </div>
        </form>
      </section>

      <section className="flex flex-col gap-4 pb-10">
        {!isReady ? (
          <div className="animate-pulse rounded-3xl bg-white/70 p-6 shadow ring-1 ring-slate-200">
            <div className="h-6 w-2/3 rounded bg-slate-200" />
            <div className="mt-4 h-4 w-1/2 rounded bg-slate-200" />
            <div className="mt-6 h-24 rounded-xl bg-slate-200" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-3xl bg-white/80 p-8 text-center shadow ring-1 ring-slate-200">
            <p className="text-base font-semibold text-slate-700">Your queue is wide open.</p>
            <p className="mt-2 text-sm text-slate-500">
              Add links, ideas, or quotes you want to revisit. Everything stays available offline.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-4">
            {filteredItems.map((item) => (
              <ReadingCard
                key={item.id}
                item={item}
                onToggle={toggleRead}
                onRemove={removeItem}
                onNotesCommit={updateNotes}
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
