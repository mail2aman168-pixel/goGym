import { Injectable } from '@angular/core';

const DB_NAME = 'gogym';
const STORE = 'photos';
const MAX_EDGE = 900;

/**
 * Stores progress photos in IndexedDB (localStorage is too small for images).
 * Images are downscaled to ≤900px JPEG before saving. Photos never leave the device.
 */
@Injectable({ providedIn: 'root' })
export class PhotoStoreService {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private readonly urls = new Map<string, string>();

  private db(): Promise<IDBDatabase> {
    this.dbPromise ??= new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return this.dbPromise;
  }

  private async tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await this.db();
    return new Promise<T>((resolve, reject) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async save(id: string, file: File): Promise<void> {
    const blob = await this.downscale(file);
    await this.tx('readwrite', (s) => s.put(blob, id));
  }

  async objectUrl(id: string): Promise<string | null> {
    const cached = this.urls.get(id);
    if (cached) return cached;
    const blob = await this.tx<Blob | undefined>('readonly', (s) => s.get(id));
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    this.urls.set(id, url);
    return url;
  }

  async delete(id: string): Promise<void> {
    const url = this.urls.get(id);
    if (url) URL.revokeObjectURL(url);
    this.urls.delete(id);
    await this.tx('readwrite', (s) => s.delete(id));
  }

  private async downscale(file: File): Promise<Blob> {
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      return await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b ?? file), 'image/jpeg', 0.82));
    } catch {
      return file;
    }
  }
}
