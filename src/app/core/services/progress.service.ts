import { Injectable, computed, inject } from '@angular/core';
import { BodyGoal, MeasurementEntry, ProgressPhoto, WeightEntry } from '../models';
import { addDays, toIsoDate } from '../utils/date.utils';
import { round, uid } from '../utils/id.utils';
import { PhotoStoreService } from './photo-store.service';
import { ProfileService } from './profile.service';
import { StorageService } from './storage.service';

/**
 * Body-weight log, measurements, goal and progress photos.
 * Numbers live in localStorage; photo blobs live in IndexedDB (PhotoStoreService).
 * API: /api/me/progress/*
 */
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly storage = inject(StorageService);
  private readonly photos = inject(PhotoStoreService);
  private readonly profile = inject(ProfileService);

  /** Sorted oldest → newest. */
  readonly weights = this.storage.persisted<WeightEntry[]>('progress.weights', []);
  readonly measurements = this.storage.persisted<MeasurementEntry[]>('progress.measurements', []);
  readonly goal = this.storage.persisted<BodyGoal>('progress.goal', { startWeightKg: null, targetWeightKg: null, targetDate: null });
  readonly photoMeta = this.storage.persisted<ProgressPhoto[]>('progress.photos', []);

  readonly latestWeight = computed(() => this.weights().at(-1) ?? null);
  readonly hasSampleData = computed(() => this.weights().some((w) => w.sample) || this.measurements().some((m) => m.sample));

  /** Change vs. the entry closest to 30 days ago. */
  readonly monthlyChange = computed(() => {
    const list = this.weights();
    if (list.length < 2) return null;
    const cutoff = toIsoDate(addDays(new Date(), -30));
    const base = [...list].reverse().find((w) => w.date <= cutoff) ?? list[0];
    return round(list.at(-1)!.kg - base.kg, 1);
  });

  /** 0–100 progress toward the weight goal, or null when no goal is set. */
  readonly goalProgress = computed(() => {
    const g = this.goal();
    const current = this.latestWeight()?.kg;
    if (g.startWeightKg == null || g.targetWeightKg == null || current == null) return null;
    const total = g.targetWeightKg - g.startWeightKg;
    if (total === 0) return 100;
    return Math.max(0, Math.min(100, Math.round(((current - g.startWeightKg) / total) * 100)));
  });

  // ---------- Weight ----------
  logWeight(kg: number, date: string = toIsoDate()): void {
    this.weights.update((list) => [...list.filter((w) => w.date !== date), { date, kg: round(kg, 1) }].sort((a, b) => a.date.localeCompare(b.date)));
    this.profile.update({ weightKg: this.latestWeight()?.kg ?? kg });
    const g = this.goal();
    if (g.startWeightKg == null) this.goal.set({ ...g, startWeightKg: round(kg, 1) });
  }

  deleteWeight(date: string): void {
    this.weights.update((list) => list.filter((w) => w.date !== date));
  }

  // ---------- Measurements ----------
  logMeasurement(entry: MeasurementEntry): void {
    this.measurements.update((list) => [...list.filter((m) => m.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date)));
  }

  deleteMeasurement(date: string): void {
    this.measurements.update((list) => list.filter((m) => m.date !== date));
  }

  setGoal(goal: BodyGoal): void {
    this.goal.set(goal);
  }

  // ---------- Photos ----------
  async addPhoto(file: File, pose: ProgressPhoto['pose'], date: string, note?: string): Promise<ProgressPhoto> {
    const id = uid('p');
    await this.photos.save(id, file);
    const meta: ProgressPhoto = { id, pose, date, note: note?.trim() || undefined, createdAt: new Date().toISOString() };
    this.photoMeta.update((list) => [...list, meta].sort((a, b) => a.date.localeCompare(b.date)));
    return meta;
  }

  photoUrl(id: string): Promise<string | null> {
    return this.photos.objectUrl(id);
  }

  async deletePhoto(id: string): Promise<void> {
    await this.photos.delete(id);
    this.photoMeta.update((list) => list.filter((p) => p.id !== id));
  }

  // ---------- Sample data ----------
  /** Adds clearly-flagged sample weights/measurements for exploring the charts. */
  loadSampleData(): void {
    const start = 82.4;
    const weights: WeightEntry[] = Array.from({ length: 13 }, (_, i) => {
      const date = toIsoDate(addDays(new Date(), -(12 - i) * 5));
      const kg = round(start - i * 0.32 + Math.sin(i * 1.7) * 0.35, 1);
      return { date, kg, sample: true };
    });
    const measurements: MeasurementEntry[] = Array.from({ length: 4 }, (_, i) => ({
      date: toIsoDate(addDays(new Date(), -(3 - i) * 20)),
      chest: round(102 - i * 0.4, 1),
      waist: round(88 - i * 1.3, 1),
      hips: round(99 - i * 0.6, 1),
      arms: round(35 + i * 0.3, 1),
      thighs: round(58 - i * 0.2, 1),
      bodyFatPct: round(21 - i * 0.9, 1),
      sample: true,
    }));
    this.weights.update((list) => [...list, ...weights.filter((w) => !list.some((x) => x.date === w.date))].sort((a, b) => a.date.localeCompare(b.date)));
    this.measurements.update((list) => [...list, ...measurements.filter((m) => !list.some((x) => x.date === m.date))].sort((a, b) => a.date.localeCompare(b.date)));
    if (this.goal().targetWeightKg == null) this.goal.set({ startWeightKg: start, targetWeightKg: 76, targetDate: toIsoDate(addDays(new Date(), 60)) });
  }

  clearSampleData(): void {
    this.weights.update((list) => list.filter((w) => !w.sample));
    this.measurements.update((list) => list.filter((m) => !m.sample));
  }

  async clearAll(): Promise<void> {
    await Promise.all(this.photoMeta().map((p) => this.photos.delete(p.id)));
    this.weights.set([]);
    this.measurements.set([]);
    this.photoMeta.set([]);
    this.goal.set({ startWeightKg: null, targetWeightKg: null, targetDate: null });
  }
}
