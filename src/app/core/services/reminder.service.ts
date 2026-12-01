import { Injectable, inject, signal } from '@angular/core';
import { Reminder } from '../models';
import { weekdayIndex } from '../utils/date.utils';
import { uid } from '../utils/id.utils';
import { StorageService } from './storage.service';
import { ToastService } from './toast.service';

/**
 * Local reminders. They fire only while GoGym is open in a browser tab (there is no push server),
 * using the Notifications API when permitted and an in-app toast otherwise.
 */
@Injectable({ providedIn: 'root' })
export class ReminderService {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);

  readonly reminders = this.storage.persisted<Reminder[]>('reminders', []);
  readonly permission = signal<NotificationPermission | 'unsupported'>(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
  private lastFired = new Set<string>();

  /** Starts the minute ticker. Called once from the app shell. */
  start(): void {
    setInterval(() => this.check(), 20_000);
  }

  async requestPermission(): Promise<void> {
    if (typeof Notification === 'undefined') return;
    this.permission.set(await Notification.requestPermission());
  }

  add(reminder: Omit<Reminder, 'id'>): void {
    this.reminders.update((list) => [...list, { ...reminder, id: uid('rm') }].sort((a, b) => a.time.localeCompare(b.time)));
  }

  update(id: string, patch: Partial<Reminder>): void {
    this.reminders.update((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  remove(id: string): void {
    this.reminders.update((list) => list.filter((r) => r.id !== id));
  }

  /** Next upcoming occurrence for display. */
  nextOccurrence(r: Reminder): Date | null {
    if (!r.enabled || !r.days.length) return null;
    const [h, m] = r.time.split(':').map(Number);
    const now = new Date();
    for (let i = 0; i < 8; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m);
      if (r.days.includes(weekdayIndex(d)) && d > now) return d;
    }
    return null;
  }

  test(r: Reminder): void {
    this.fire(r);
  }

  private check(): void {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const key = `${now.toDateString()} ${hhmm}`;
    for (const r of this.reminders()) {
      if (!r.enabled || r.time !== hhmm || !r.days.includes(weekdayIndex(now))) continue;
      const fireKey = `${r.id}@${key}`;
      if (this.lastFired.has(fireKey)) continue;
      this.lastFired.add(fireKey);
      this.fire(r);
    }
  }

  private fire(r: Reminder): void {
    if (this.permission() === 'granted') {
      new Notification('GoGym reminder', { body: r.label, icon: '/favicon.svg', tag: r.id });
    }
    this.toast.show(`⏰ ${r.label}`, 'info');
  }
}
