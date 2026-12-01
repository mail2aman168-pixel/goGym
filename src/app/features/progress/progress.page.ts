import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { ProgressService } from '../../core/services/progress.service';
import { ToastService } from '../../core/services/toast.service';
import { TrackerService } from '../../core/services/tracker.service';
import { PageHeaderComponent } from '../../shared/components/ui.components';
import { MeasurementsSectionComponent } from './sections/measurements-section.component';
import { OverviewSectionComponent } from './sections/overview-section.component';
import { PhotosSectionComponent } from './sections/photos-section.component';
import { TrainingSectionComponent } from './sections/training-section.component';
import { WeightSectionComponent } from './sections/weight-section.component';

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'bi-speedometer2' },
  { id: 'weight', label: 'Body weight', icon: 'bi-graph-down' },
  { id: 'measurements', label: 'Measurements', icon: 'bi-rulers' },
  { id: 'photos', label: 'Photos', icon: 'bi-camera' },
  { id: 'training', label: 'Training', icon: 'bi-bar-chart-line' },
] as const;
type TabId = (typeof TABS)[number]['id'];

@Component({
  selector: 'gg-progress-page',
  imports: [PageHeaderComponent, OverviewSectionComponent, WeightSectionComponent, MeasurementsSectionComponent, PhotosSectionComponent, TrainingSectionComponent],
  styles: `
    .tabs { position: sticky; top: var(--gg-header-h); z-index: 10; background: var(--gg-header-bg); backdrop-filter: blur(12px); border-bottom: 1px solid var(--gg-border); }
    .tabs .gg-segment { flex-wrap: nowrap; overflow-x: auto; max-width: 100%; scrollbar-width: none; }
    .tabs .gg-segment > button { white-space: nowrap; }
    .sample-banner { border: 1px dashed var(--gg-warn); background: color-mix(in srgb, var(--gg-warn) 10%, transparent); border-radius: var(--gg-radius); }
  `,
  template: `
    <gg-page-header eyebrow="Progress" title="Your fitness journey" subtitle="Track body weight, measurements, photos and strength. Everything is saved on this device only.">
      <div class="d-flex flex-wrap gap-2">
        @if (hasSample()) {
          <button type="button" class="btn btn-ghost" (click)="clearSample()"><i class="bi bi-eraser me-1" aria-hidden="true"></i>Clear sample data</button>
        } @else {
          <button type="button" class="btn btn-ghost" (click)="loadSample()"><i class="bi bi-magic me-1" aria-hidden="true"></i>Load sample data</button>
        }
      </div>
    </gg-page-header>

    <div class="tabs py-2">
      <div class="container">
        <div class="gg-segment" role="tablist" aria-label="Progress sections">
          @for (t of tabs; track t.id) {
            <button type="button" role="tab" [id]="'tab-' + t.id" [attr.aria-selected]="active() === t.id" [attr.aria-controls]="'panel-' + t.id" (click)="select(t.id)">
              <i class="bi me-1" [class]="t.icon" aria-hidden="true"></i>{{ t.label }}
            </button>
          }
        </div>
      </div>
    </div>

    <div class="container section-sm">
      @if (hasSample()) {
        <div class="sample-banner p-3 mb-4 d-flex flex-wrap align-items-center gap-2 justify-content-between" role="note">
          <span class="small"><i class="bi bi-info-circle me-2" aria-hidden="true"></i>You're viewing <strong>sample data</strong> mixed with your own entries. It's for exploring the charts only.</span>
          <button type="button" class="btn btn-sm btn-ghost" (click)="clearSample()">Remove sample data</button>
        </div>
      }
      <div role="tabpanel" [id]="'panel-' + active()" [attr.aria-labelledby]="'tab-' + active()">
        @switch (active()) {
          @case ('weight') { <gg-weight-section /> }
          @case ('measurements') { <gg-measurements-section /> }
          @case ('photos') { <gg-photos-section /> }
          @case ('training') { <gg-training-section /> }
          @default { <gg-overview-section (navigate)="select($event)" (loadSample)="loadSample()" /> }
        }
      </div>
    </div>
  `,
})
export class ProgressPage {
  readonly tab = input<string | undefined>();
  private readonly router = inject(Router);
  private readonly progress = inject(ProgressService);
  private readonly tracker = inject(TrackerService);
  private readonly toast = inject(ToastService);

  protected readonly tabs = TABS;
  protected readonly active = computed<TabId>(() => (TABS.some((t) => t.id === this.tab()) ? (this.tab() as TabId) : 'overview'));
  protected readonly hasSample = computed(() => this.progress.hasSampleData() || this.tracker.hasSampleData());

  protected select(id: string): void {
    this.router.navigate([], { queryParams: { tab: id === 'overview' ? null : id }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected loadSample(): void {
    if (!this.tracker.hasSampleData()) this.tracker.loadSampleData();
    if (!this.progress.hasSampleData()) this.progress.loadSampleData();
    this.toast.success('Sample data loaded — clearly marked and removable');
  }

  protected clearSample(): void {
    this.tracker.clearSampleData();
    this.progress.clearSampleData();
    this.toast.info('Sample data removed');
  }
}
