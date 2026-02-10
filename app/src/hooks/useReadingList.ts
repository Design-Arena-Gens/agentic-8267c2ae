import { useEffect, useMemo, useState } from "react";

export type ReadingItem = {
  id: string;
  title: string;
  source?: string;
  url?: string;
  notes?: string;
  read: boolean;
  createdAt: number;
  updatedAt: number;
};

const STORAGE_KEY = "pocket-pages:v1";

function sanitize(items: ReadingItem[]): ReadingItem[] {
  return items
    .filter((item) => item && typeof item.id === "string" && item.title?.trim())
    .map((item) => ({
      ...item,
      title: item.title.trim(),
      source: item.source?.trim() || undefined,
      url: item.url?.trim() || undefined,
      notes: item.notes?.trim() || undefined,
      read: Boolean(item.read),
      createdAt: item.createdAt || Date.now(),
      updatedAt: item.updatedAt || item.createdAt || Date.now(),
    }));
}

export type ListFilter = "all" | "unread" | "completed";

export function useReadingList() {
  const [items, setItems] = useState<ReadingItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setItems([]);
        return;
      }
      const parsed = JSON.parse(raw) as ReadingItem[];
      setItems(sanitize(parsed));
    } catch {
      setItems([]);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isReady || typeof window === "undefined") return;
    const payload = JSON.stringify(items);
    window.localStorage.setItem(STORAGE_KEY, payload);
  }, [items, isReady]);

  const stats = useMemo(() => {
    const completed = items.filter((item) => item.read).length;
    return {
      total: items.length,
      completed,
      pending: items.length - completed,
    };
  }, [items]);

  const addItem = (data: Pick<ReadingItem, "title" | "source" | "url" | "notes">) => {
    setItems((prev) => [
      {
        id: crypto.randomUUID(),
        title: data.title.trim(),
        source: data.source?.trim() || undefined,
        url: data.url?.trim() || undefined,
        notes: data.notes?.trim() || undefined,
        read: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      ...prev,
    ]);
  };

  const toggleRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              read: !item.read,
              updatedAt: Date.now(),
            }
          : item,
      ),
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateNotes = (id: string, notes: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              notes: notes.trim() ? notes : undefined,
              updatedAt: Date.now(),
            }
          : item,
      ),
    );
  };

  return {
    items,
    stats,
    isReady,
    addItem,
    toggleRead,
    removeItem,
    updateNotes,
  };
}
