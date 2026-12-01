import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { Accent } from '../../core/models';

export interface ChartPoint {
  label: string;
  value: number;
  /** Optional longer label for tooltips. */
  detail?: string;
}

const TONE: Record<Accent, string> = { lime: 'var(--gg-series-1)', sky: 'var(--gg-series-2)', ember: 'var(--gg-series-3)', violet: 'var(--gg-violet)' };

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(v));
  const n = v / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
}

/**
 * Single-series column chart (HTML/CSS — crisp at any size).
 * Hover/focus a column for its value; the series name is the chart title (no legend needed).
 */
@Component({
  selector: 'gg-bar-chart',
  styleUrl: './charts.scss',
  template: `
    <div class="bars" [style.height.px]="height()" role="list" [attr.aria-label]="ariaLabel()">
      <div class="grid" aria-hidden="true">
        <span [attr.data-v]="fmt(max())"></span><span [attr.data-v]="fmt(max() / 2)"></span><span data-v="0"></span>
      </div>
      @for (p of data(); track p.label + $index; let i = $index) {
        <div class="col" role="listitem" tabindex="0" [attr.aria-label]="p.label + ': ' + fmt(p.value) + ' ' + unit()" (mouseenter)="hover.set(i)" (mouseleave)="hover.set(null)" (focus)="hover.set(i)" (blur)="hover.set(null)">
          <div class="track">
            <div class="bar" [class.dim]="highlightIndex() != null && highlightIndex() !== i" [style.height.%]="(p.value / max()) * 100" [style.background]="color()"></div>
            @if (hover() === i) {
              <div class="tip" role="tooltip"><strong>{{ fmt(p.value) }}</strong> {{ unit() }}<span>{{ p.detail ?? p.label }}</span></div>
            }
          </div>
          <span class="x" [class.today]="highlightIndex() === i">{{ p.label }}</span>
        </div>
      }
    </div>
  `,
})
export class BarChartComponent {
  readonly data = input.required<ChartPoint[]>();
  readonly unit = input('');
  readonly height = input(180);
  readonly tone = input<Accent>('lime');
  readonly highlightIndex = input<number | null>(null);
  readonly ariaLabel = input('Bar chart');
  readonly decimals = input(0);

  protected readonly hover = signal<number | null>(null);
  protected readonly max = computed(() => niceMax(Math.max(...this.data().map((d) => d.value), 0)));
  protected readonly color = computed(() => TONE[this.tone()]);

  protected fmt(v: number): string {
    return v.toLocaleString(undefined, { maximumFractionDigits: this.decimals() });
  }
}

/**
 * Single-series line/area chart with crosshair tooltip and optional dashed target line.
 * Measures its own width so text and strokes are never distorted.
 */
@Component({
  selector: 'gg-line-chart',
  styleUrl: './charts.scss',
  template: `
    <div class="line-wrap" [style.height.px]="height()">
      @if (width() > 0 && data().length) {
        <svg [attr.width]="width()" [attr.height]="height()" role="img" [attr.aria-label]="ariaLabel()"
             (pointermove)="onMove($event)" (pointerleave)="hover.set(null)" tabindex="0" (keydown)="onKey($event)" (blur)="hover.set(null)">
          @for (t of yTicks(); track t.v) {
            <line class="gridline" [attr.x1]="pad.l" [attr.x2]="width() - pad.r" [attr.y1]="t.y" [attr.y2]="t.y" />
            <text class="axis" [attr.x]="pad.l - 8" [attr.y]="t.y + 4" text-anchor="end">{{ fmt(t.v) }}</text>
          }
          @for (x of xLabels(); track x.i) {
            <text class="axis" [attr.x]="x.x" [attr.y]="height() - 6" [attr.text-anchor]="x.anchor">{{ x.label }}</text>
          }
          @if (target() != null) {
            <line class="target" [attr.x1]="pad.l" [attr.x2]="width() - pad.r" [attr.y1]="y(target()!)" [attr.y2]="y(target()!)" />
            <text class="axis target-label" [attr.x]="width() - pad.r" [attr.y]="y(target()!) - 6" text-anchor="end">{{ targetLabel() }} {{ fmt(target()!) }}</text>
          }
          @if (area()) {
            <path class="area" [attr.d]="areaPath()" [style.fill]="color()" />
          }
          <path class="line" [attr.d]="linePath()" [style.stroke]="color()" />
          @if (points().length <= 16) {
            @for (p of points(); track $index) {
              <circle class="dot" [attr.cx]="p.x" [attr.cy]="p.y" r="3.5" [style.fill]="color()" />
            }
          }
          @if (hover() != null) {
            @let hp = points()[hover()!];
            <line class="cross" [attr.x1]="hp.x" [attr.x2]="hp.x" [attr.y1]="pad.t" [attr.y2]="height() - pad.b" />
            <circle class="dot-hover" [attr.cx]="hp.x" [attr.cy]="hp.y" r="5.5" [style.fill]="color()" />
          }
        </svg>
        @if (hover() != null) {
          @let hp = points()[hover()!];
          <div class="tip floating" role="tooltip" [style.left.px]="hp.x" [style.top.px]="hp.y">
            <strong>{{ fmt(data()[hover()!].value) }}</strong> {{ unit() }}<span>{{ data()[hover()!].detail ?? data()[hover()!].label }}</span>
          </div>
        }
      }
    </div>
  `,
})
export class LineChartComponent {
  readonly data = input.required<ChartPoint[]>();
  readonly unit = input('');
  readonly height = input(220);
  readonly tone = input<Accent>('lime');
  readonly area = input(true);
  readonly target = input<number | null>(null);
  readonly targetLabel = input('Goal');
  readonly ariaLabel = input('Line chart');
  readonly decimals = input(1);
  /** Start y-axis at zero (default: fit to data range). */
  readonly zeroBased = input(false);

  protected readonly pad = { l: 44, r: 14, t: 16, b: 28 };
  protected readonly width = signal(0);
  protected readonly hover = signal<number | null>(null);
  protected readonly color = computed(() => TONE[this.tone()]);

  private readonly range = computed(() => {
    const vals = this.data().map((d) => d.value);
    if (this.target() != null) vals.push(this.target()!);
    let lo = Math.min(...vals);
    let hi = Math.max(...vals);
    if (this.zeroBased()) lo = Math.min(0, lo);
    if (hi === lo) {
      hi += 1;
      lo -= 1;
    }
    const padding = (hi - lo) * 0.12;
    return { lo: this.zeroBased() ? lo : lo - padding, hi: hi + padding };
  });

  protected y(v: number): number {
    const { lo, hi } = this.range();
    const h = this.height() - this.pad.t - this.pad.b;
    return this.pad.t + h - ((v - lo) / (hi - lo)) * h;
  }

  protected readonly points = computed(() => {
    const n = this.data().length;
    const w = this.width() - this.pad.l - this.pad.r;
    return this.data().map((d, i) => ({ x: this.pad.l + (n === 1 ? w / 2 : (i / (n - 1)) * w), y: this.y(d.value) }));
  });

  protected readonly linePath = computed(() => this.points().map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
  protected readonly areaPath = computed(() => {
    const p = this.points();
    if (!p.length) return '';
    const base = this.height() - this.pad.b;
    return `${this.linePath()} L${p.at(-1)!.x.toFixed(1)},${base} L${p[0].x.toFixed(1)},${base} Z`;
  });

  protected readonly yTicks = computed(() => {
    const { lo, hi } = this.range();
    return [0, 0.5, 1].map((f) => {
      const v = lo + (hi - lo) * f;
      return { v, y: this.y(v) };
    });
  });

  protected readonly xLabels = computed(() => {
    const p = this.points();
    const d = this.data();
    if (!p.length) return [];
    const idx = p.length <= 7 ? p.map((_, i) => i) : [0, Math.floor((p.length - 1) / 2), p.length - 1];
    return idx.map((i) => ({ i, x: p[i].x, label: d[i].label, anchor: p.length > 1 && i === 0 ? 'start' : i === p.length - 1 && p.length > 1 ? 'end' : 'middle' }));
  });

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const ro = new ResizeObserver(([e]) => this.width.set(Math.floor(e.contentRect.width)));
      ro.observe(el);
      destroyRef.onDestroy(() => ro.disconnect());
    });
  }

  protected fmt(v: number): string {
    return v.toLocaleString(undefined, { maximumFractionDigits: this.decimals() });
  }

  protected onMove(e: PointerEvent): void {
    const x = e.offsetX;
    let best = 0;
    this.points().forEach((p, i) => {
      if (Math.abs(p.x - x) < Math.abs(this.points()[best].x - x)) best = i;
    });
    this.hover.set(best);
  }

  protected onKey(e: KeyboardEvent): void {
    const n = this.data().length;
    if (!n) return;
    const cur = this.hover() ?? -1;
    if (e.key === 'ArrowRight') this.hover.set(Math.min(n - 1, cur + 1));
    else if (e.key === 'ArrowLeft') this.hover.set(Math.max(0, cur < 0 ? n - 1 : cur - 1));
    else return;
    e.preventDefault();
  }
}
