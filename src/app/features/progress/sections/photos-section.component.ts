import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProgressPhoto } from '../../../core/models';
import { ProgressService } from '../../../core/services/progress.service';
import { ToastService } from '../../../core/services/toast.service';
import { formatShortDate, toIsoDate } from '../../../core/utils/date.utils';
import { EmptyStateComponent, ModalComponent } from '../../../shared/components/ui.components';
import { notFuture } from './weight-section.component';

const MAX_MB = 15;
const POSES = ['all', 'front', 'side', 'back'] as const;
type PoseFilter = (typeof POSES)[number];

@Component({
  selector: 'gg-photos-section',
  imports: [ReactiveFormsModule, EmptyStateComponent, ModalComponent],
  styles: `
    .drop { border: 2px dashed var(--gg-border); border-radius: var(--gg-radius-lg); padding: 1.25rem; text-align: center; background: var(--gg-surface-2); cursor: pointer; transition: border-color 0.2s; }
    .drop:hover, .drop:focus-within { border-color: var(--gg-accent); }
    .drop img { max-height: 160px; border-radius: 0.75rem; object-fit: cover; }
    .gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr)); gap: 1rem; }
    .photo { position: relative; border-radius: var(--gg-radius-lg); overflow: hidden; background: var(--gg-surface-2); aspect-ratio: 3 / 4; border: 2px solid transparent; }
    .photo.selected { border-color: var(--gg-accent); }
    .photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .photo .meta { position: absolute; inset: auto 0 0 0; padding: 0.6rem; background: linear-gradient(transparent, rgba(0, 0, 0, 0.75)); color: #fff; font-size: 0.75rem; }
    .photo .actions { position: absolute; top: 0.5rem; right: 0.5rem; display: flex; gap: 0.35rem; }
    .compare { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    .compare img { width: 100%; aspect-ratio: 3 / 4; object-fit: cover; border-radius: 1rem; }
  `,
  template: `
    <div class="row g-4">
      <div class="col-lg-4">
        <form class="gg-card" [formGroup]="form" (ngSubmit)="upload()" novalidate>
          <h2 class="h5 fw-bold mb-1">Add progress photo</h2>
          <p class="small text-3 mb-3"><i class="bi bi-shield-lock me-1" aria-hidden="true"></i>Photos are resized and stored in this browser. They never leave your device.</p>
          <label class="drop d-block mb-3" for="p-file">
            @if (preview()) {
              <img [src]="preview()" alt="Selected photo preview" />
              <span class="d-block small text-2 mt-2">{{ fileName() }} · change</span>
            } @else {
              <i class="bi bi-cloud-arrow-up fs-2 text-accent" aria-hidden="true"></i>
              <span class="d-block fw-semibold">Choose an image</span>
              <span class="small text-3">JPG, PNG or HEIC · up to {{ maxMb }} MB</span>
            }
            <input id="p-file" type="file" accept="image/*" class="visually-hidden" (change)="onFile($event)" />
          </label>
          @if (fileError()) { <div class="small text-ember mb-2" role="alert">{{ fileError() }}</div> }
          <div class="row g-2 mb-3">
            <div class="col-6">
              <label class="form-label" for="p-pose">Pose</label>
              <select id="p-pose" class="form-select" formControlName="pose">
                <option value="front">Front</option><option value="side">Side</option><option value="back">Back</option>
              </select>
            </div>
            <div class="col-6">
              <label class="form-label" for="p-date">Date</label>
              <input id="p-date" type="date" class="form-control" formControlName="date" [max]="today" [class.is-invalid]="form.controls.date.invalid && form.controls.date.touched" />
            </div>
            <div class="col-12">
              <label class="form-label" for="p-note">Note (optional)</label>
              <input id="p-note" type="text" class="form-control" formControlName="note" maxlength="120" placeholder="e.g. Week 8, morning" />
            </div>
          </div>
          <button type="submit" class="btn btn-primary w-100" [disabled]="busy()">
            @if (busy()) { <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Saving… } @else { <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Save photo }
          </button>
        </form>
      </div>
      <div class="col-lg-8">
        <div class="gg-card">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h2 class="h5 fw-bold mb-0">Gallery</h2>
              <p class="small text-3 mb-0">Select two photos to compare side by side.</p>
            </div>
            <div class="d-flex gap-2 flex-wrap">
              <div class="gg-chip-row-scroll" role="group" aria-label="Filter by pose">
                @for (p of poses; track p) {
                  <button type="button" class="gg-chip gg-chip-sm text-capitalize" [attr.aria-pressed]="poseFilter() === p" (click)="poseFilter.set(p)">{{ p }}</button>
                }
              </div>
              <button type="button" class="btn btn-sm btn-primary" [disabled]="selected().length !== 2" (click)="compareOpen.set(true)"><i class="bi bi-layout-split me-1" aria-hidden="true"></i>Compare</button>
            </div>
          </div>
          @if (photos().length) {
            <div class="gallery">
              @for (p of photos(); track p.id) {
                <figure class="photo m-0" [class.selected]="isSelected(p.id)">
                  @if (urls()[p.id]) {
                    <img [src]="urls()[p.id]" [alt]="p.pose + ' progress photo from ' + shortDate(p.date)" loading="lazy" />
                  } @else {
                    <div class="gg-skeleton w-100 h-100"></div>
                  }
                  <figcaption class="meta"><strong class="text-capitalize">{{ p.pose }}</strong> · {{ shortDate(p.date) }}@if (p.note) { <span class="d-block text-truncate">{{ p.note }}</span> }</figcaption>
                  <div class="actions">
                    <button type="button" class="btn btn-icon btn-sm" [class.btn-primary]="isSelected(p.id)" [class.btn-ghost]="!isSelected(p.id)" (click)="toggleSelect(p.id)"
                            [attr.aria-pressed]="isSelected(p.id)" [attr.aria-label]="'Select photo from ' + shortDate(p.date) + ' for comparison'">
                      <i class="bi bi-check2" aria-hidden="true"></i>
                    </button>
                    <button type="button" class="btn btn-ghost btn-icon btn-sm" (click)="toDelete.set(p)" [attr.aria-label]="'Delete photo from ' + shortDate(p.date)"><i class="bi bi-trash" aria-hidden="true"></i></button>
                  </div>
                </figure>
              }
            </div>
          } @else {
            <gg-empty-state icon="bi-camera" title="No photos yet" message="Take front, side and back photos every 2–4 weeks in the same light for the clearest comparison." />
          }
        </div>
      </div>
    </div>

    <gg-modal title="Compare photos" wide [open]="compareOpen()" (openChange)="compareOpen.set($event)">
      @if (comparePair(); as pair) {
        <div class="compare">
          @for (p of pair; track p.id) {
            <figure class="m-0 text-center">
              <img [src]="urls()[p.id]" [alt]="p.pose + ' photo from ' + shortDate(p.date)" />
              <figcaption class="small mt-2"><strong>{{ shortDate(p.date) }}</strong> · <span class="text-capitalize">{{ p.pose }}</span></figcaption>
            </figure>
          }
        </div>
        <p class="small text-3 text-center mt-3 mb-0">{{ daysApart() }} days apart</p>
      }
    </gg-modal>

    <gg-modal title="Delete this photo?" [open]="!!toDelete()" (openChange)="!$event && toDelete.set(null)">
      <p class="text-2">The photo will be permanently removed from this device.</p>
      <div class="d-flex justify-content-end gap-2">
        <button type="button" class="btn btn-ghost" (click)="toDelete.set(null)">Cancel</button>
        <button type="button" class="btn btn-danger-soft" (click)="confirmDelete()">Delete</button>
      </div>
    </gg-modal>
  `,
})
export class PhotosSectionComponent {
  private readonly progress = inject(ProgressService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly today = toIsoDate();
  protected readonly maxMb = MAX_MB;
  protected readonly shortDate = formatShortDate;
  protected readonly poses = POSES;
  protected readonly poseFilter = signal<PoseFilter>('all');

  protected readonly form = this.fb.group({
    pose: this.fb.control<ProgressPhoto['pose']>('front'),
    date: this.fb.control(toIsoDate(), [Validators.required, notFuture]),
    note: this.fb.control(''),
  });

  private file: File | null = null;
  protected readonly preview = signal<string | null>(null);
  protected readonly fileName = signal('');
  protected readonly fileError = signal('');
  protected readonly busy = signal(false);
  protected readonly urls = signal<Record<string, string>>({});
  protected readonly selected = signal<string[]>([]);
  protected readonly compareOpen = signal(false);
  protected readonly toDelete = signal<ProgressPhoto | null>(null);

  protected readonly photos = computed(() => {
    const f = this.poseFilter();
    return [...this.progress.photoMeta()].reverse().filter((p) => f === 'all' || p.pose === f);
  });

  protected readonly comparePair = computed(() => {
    const ids = this.selected();
    if (ids.length !== 2) return null;
    return this.progress
      .photoMeta()
      .filter((p) => ids.includes(p.id))
      .sort((a, b) => a.date.localeCompare(b.date));
  });

  protected readonly daysApart = computed(() => {
    const p = this.comparePair();
    return p ? Math.round((new Date(p[1].date).getTime() - new Date(p[0].date).getTime()) / 86_400_000) : 0;
  });

  constructor() {
    effect(() => {
      for (const p of this.progress.photoMeta()) {
        if (this.urls()[p.id]) continue;
        this.progress.photoUrl(p.id).then((url) => {
          if (url) this.urls.update((m) => ({ ...m, [p.id]: url }));
        });
      }
    });
  }

  protected onFile(e: Event): void {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0];
    this.fileError.set('');
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      this.fileError.set('Please choose an image file.');
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      this.fileError.set(`That image is larger than ${MAX_MB} MB.`);
      return;
    }
    if (this.preview()) URL.revokeObjectURL(this.preview()!);
    this.file = f;
    this.fileName.set(f.name);
    this.preview.set(URL.createObjectURL(f));
  }

  protected async upload(): Promise<void> {
    if (!this.file) {
      this.fileError.set('Choose a photo first.');
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    try {
      const v = this.form.getRawValue();
      await this.progress.addPhoto(this.file, v.pose, v.date, v.note);
      this.toast.success('Photo saved on this device');
      if (this.preview()) URL.revokeObjectURL(this.preview()!);
      this.preview.set(null);
      this.file = null;
      this.form.reset({ pose: v.pose, date: toIsoDate(), note: '' });
    } catch {
      this.toast.error('Could not save the photo — your browser may be out of storage.');
    } finally {
      this.busy.set(false);
    }
  }

  protected isSelected(id: string): boolean {
    return this.selected().includes(id);
  }

  protected toggleSelect(id: string): void {
    this.selected.update((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id].slice(-2)));
  }

  protected async confirmDelete(): Promise<void> {
    const p = this.toDelete();
    if (!p) return;
    await this.progress.deletePhoto(p.id);
    this.selected.update((s) => s.filter((x) => x !== p.id));
    this.urls.update((m) => {
      const { [p.id]: _, ...rest } = m;
      return rest;
    });
    this.toDelete.set(null);
    this.toast.info('Photo deleted');
  }
}
