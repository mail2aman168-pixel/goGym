import { Injectable, WritableSignal, effect, signal } from '@angular/core';

const PREFIX = 'gogym.';

/**
 * Local persistence (localStorage). Every user-owned record in GoGym goes through here,
 * so swapping to a remote API later means replacing this layer and the services built on it.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly available = this.probe();

  get<T>(key: string, fallback: T): T {
    if (!this.available) return fallback;
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw == null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  }

  set<T>(key: string, value: T): void {
    if (!this.available) return;
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (err) {
      console.warn('[GoGym] Could not persist', key, err);
    }
  }

  remove(key: string): void {
    if (this.available) localStorage.removeItem(PREFIX + key);
  }

  /** Removes every GoGym key (used by "Reset all data"). */
  clearAll(): void {
    if (!this.available) return;
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  }

  /**
   * A writable signal hydrated from storage and automatically saved on change.
   * Must be called in an injection context (e.g. a service field initializer).
   */
  persisted<T>(key: string, initial: T): WritableSignal<T> {
    const s = signal<T>(this.get(key, initial));
    effect(() => this.set(key, s()));
    return s;
  }

  private probe(): boolean {
    try {
      const k = PREFIX + '__probe';
      localStorage.setItem(k, '1');
      localStorage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  }
}
