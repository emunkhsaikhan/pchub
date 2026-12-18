"use client";

import { useEffect, useState } from "react";

/*
 * Photos picked in the admin. Each is shrunk and re-encoded in the browser
 * before it is kept, so a 4 MB phone photo becomes a file of a few hundred
 * KB. Until the backend exists they are kept in this browser (IndexedDB);
 * later the same shrunken file is what gets uploaded to storage.
 */

const DB_NAME = "pchub-admin";
const STORE = "images";

let opening: Promise<IDBDatabase> | undefined;

function database(): Promise<IDBDatabase> {
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return opening;
}

async function run<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await database();
  return new Promise<T>((resolve, reject) => {
    const request = work(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Keeps a picture and returns the key to find it by. */
export async function storeImage(blob: Blob): Promise<string> {
  const key = `img-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  await run("readwrite", (store) => store.put(blob, key));
  urls.set(key, URL.createObjectURL(blob));
  return key;
}

// One object URL per picture, kept for as long as the tab is open.
const urls = new Map<string, string>();

async function urlFor(key: string): Promise<string | undefined> {
  const known = urls.get(key);
  if (known) return known;
  const blob = await run<Blob | undefined>("readonly", (store) => store.get(key));
  if (!blob) return undefined;
  const url = URL.createObjectURL(blob);
  urls.set(key, url);
  return url;
}

/** A URL to show a kept picture with, once it has been read. */
export function useStoredImage(key: string | undefined): string | undefined {
  const [loaded, setLoaded] = useState<{ key: string; url: string }>();

  useEffect(() => {
    if (!key || urls.has(key)) return;
    let live = true;
    urlFor(key)
      .then((url) => {
        if (live && url) setLoaded({ key, url });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [key]);

  if (!key) return undefined;
  return urls.get(key) ?? (loaded?.key === key ? loaded.url : undefined);
}

export type Shrunk = { blob: Blob; width: number; height: number };

/**
 * Shrinks a picture so its longer side is at most `maxSide` and re-encodes it
 * as WebP (JPEG where the browser cannot write WebP).
 */
export async function shrinkImage(file: Blob, maxSide = 1600): Promise<Shrunk> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");

  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));

  context.drawImage(bitmap, 0, 0, width, height);
  let blob = await encode("image/webp");
  if (!blob || blob.type !== "image/webp") {
    // JPEG has no transparency: put the picture on white first.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    blob = await encode("image/jpeg");
  }
  bitmap.close();
  if (!blob) throw new Error("The picture could not be encoded");
  return { blob, width, height };
}

/** 3_400_000 → "3.2 MB", 180_000 → "176 KB" */
export function formatBytes(bytes: number): string {
  return bytes >= 1_048_576
    ? `${(bytes / 1_048_576).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
