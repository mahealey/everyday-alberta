"use client";

import { useEffect, useRef, useState } from "react";
import { Panel, Segmented } from "@/components/ui";

/**
 * Move-in / move-out photo log. Photos are shrunk in the browser and kept in
 * IndexedDB on this device only. Nothing is uploaded.
 */

type Phase = "move-in" | "move-out";
type Photo = { id: string; phase: Phase; room: string; note: string; takenAt: string; data: string };

const ROOMS = ["Entry", "Living room", "Kitchen", "Bathroom", "Bedroom 1", "Bedroom 2", "Laundry", "Balcony or yard", "Other"];

const DB = "ea-photo-log";
const STORE = "photos";

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const r = fn(d.transaction(STORE, mode).objectStore(STORE));
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function shrink(file: File, max = 1280): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

const stamp = (s: string) =>
  new Date(s).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" });

export function PhotoLog() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [phase, setPhase] = useState<Phase>("move-in");
  const [room, setRoom] = useState(ROOMS[0]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => setPhotos(((await tx("readonly", (s) => s.getAll())) as Photo[]).sort((a, b) => a.takenAt.localeCompare(b.takenAt)));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load saved photos once on mount
    load().catch(() => {});
  }, []);

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        const photo: Photo = {
          id: crypto.randomUUID(),
          phase,
          room,
          note,
          takenAt: new Date(f.lastModified || Date.now()).toISOString(),
          data: await shrink(f),
        };
        await tx("readwrite", (s) => s.put(photo));
      }
      setNote("");
      await load();
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const remove = async (id: string) => {
    await tx("readwrite", (s) => s.delete(id));
    await load();
  };

  const shown = photos.filter((p) => p.phase === phase);
  const byRoom = ROOMS.map((r) => [r, shown.filter((p) => p.room === r)] as const).filter(([, list]) => list.length);

  return (
    <div className="space-y-6">
      <Panel title="Document the condition of your rental" className="print:hidden">
        <p className="-mt-2 mb-5 text-ink-soft">
          Take photos of every room when you move in and again when you move out. Note any damage that&apos;s already
          there. It backs up your inspection report if there&apos;s a dispute over your deposit.
        </p>
        <div className="grid gap-5 md:grid-cols-2">
          <Segmented
            label="Which inspection?"
            value={phase}
            onChange={setPhase}
            options={[
              ["move-in", "Move-in"],
              ["move-out", "Move-out"],
            ]}
          />
          <label className="block">
            <span className="text-sm font-medium">Room</span>
            <select value={room} onChange={(e) => setRoom(e.target.value)} className="mt-1.5 block w-full rounded-xl border border-line bg-white px-4 py-2.5">
              {ROOMS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label className="block md:col-span-2">
            <span className="text-sm font-medium">Note (optional)</span>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Scratch on floor by window, about 10 cm"
              className="mt-1.5 block w-full rounded-xl border border-line px-4 py-2.5"
            />
          </label>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="cursor-pointer rounded-full bg-sky-700 px-5 py-2.5 font-semibold text-white hover:bg-sky-800 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-rose-500">
            {busy ? "Saving…" : "📷 Add photos"}
            <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple className="sr-only" onChange={(e) => add(e.target.files)} />
          </label>
          {shown.length > 0 && (
            <button onClick={() => window.print()} className="rounded-full px-5 py-2.5 font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50">
              Print or save as PDF
            </button>
          )}
          <span className="text-sm text-ink-soft">Photos stay on this device. Nothing is uploaded.</span>
        </div>
      </Panel>

      <section aria-label={`${phase} photos`}>
        <h2 className="hidden font-display text-2xl font-bold print:block">
          {phase === "move-in" ? "Move-in" : "Move-out"} condition report · printed {stamp(new Date().toISOString())}
        </h2>
        {byRoom.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-line bg-white p-10 text-center text-ink-soft">
            No {phase} photos yet. Pick a room and add your first photo.
          </p>
        ) : (
          <div className="space-y-6">
            {byRoom.map(([r, list]) => (
              <div key={r} className="break-inside-avoid">
                <h3 className="mb-3 font-semibold">
                  {r} <span className="font-normal text-ink-soft">({list.length})</span>
                </h3>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {list.map((p) => (
                    <li key={p.id} className="overflow-hidden rounded-2xl border border-line bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local data URL */}
                      <img src={p.data} alt={`${r}${p.note ? `: ${p.note}` : ""}`} className="aspect-[4/3] w-full object-cover" />
                      <div className="p-3 text-xs">
                        <p className="text-ink-soft">{stamp(p.takenAt)}</p>
                        {p.note && <p className="mt-1 text-ink">{p.note}</p>}
                        <button onClick={() => remove(p.id)} className="mt-2 font-semibold text-rose-600 hover:underline print:hidden">
                          Delete<span className="sr-only"> photo from {r}</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
