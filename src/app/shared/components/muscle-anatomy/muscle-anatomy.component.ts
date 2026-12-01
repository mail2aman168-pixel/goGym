import { Component, computed, input, signal } from '@angular/core';
import { MuscleGroup } from '../../../core/models';
import { MUSCLE_MAP } from '../../../core/data/taxonomy';

export type BodyViewMode = 'both' | 'front' | 'back';

interface MuscleTargetInfo {
  id: MuscleGroup;
  label: string;
  icon: string;
  status: 'primary' | 'secondary' | 'none';
}

@Component({
  selector: 'gg-muscle-anatomy',
  standalone: true,
  templateUrl: './muscle-anatomy.component.html',
  styleUrl: './muscle-anatomy.component.scss',
})
export class MuscleAnatomyComponent {
  /** Primary muscle(s). Supports a single MuscleGroup or an array. */
  readonly primary = input.required<MuscleGroup | readonly MuscleGroup[]>();
  /** Secondary muscle(s). */
  readonly secondary = input<readonly MuscleGroup[]>([]);
  /** Name of the exercise for accessibility and context. */
  readonly exerciseName = input<string>('Exercise');
  /** Compact mode (e.g. for cards or previews). */
  readonly compact = input<boolean>(false);
  /** Whether interactive tooltips/hover states are enabled. */
  readonly interactive = input<boolean>(true);

  /** Active view mode. Defaults to 'both' to display full 360-degree targeted muscles. */
  readonly viewMode = signal<BodyViewMode>('both');
  /** Currently hovered muscle for interactive tooltip. */
  readonly activeHover = signal<MuscleGroup | null>(null);

  /** Normalized primary muscles array. */
  readonly primaryList = computed<MuscleGroup[]>(() => {
    const p = this.primary();
    if (Array.isArray(p)) return [...p];
    return p ? [p as MuscleGroup] : [];
  });

  /** Normalized secondary muscles array. */
  readonly secondaryList = computed<MuscleGroup[]>(() => {
    const s = this.secondary();
    return s ? [...s] : [];
  });

  /** Whether the exercise targets muscles on the front body. */
  readonly hasFrontTargets = computed(() => {
    const frontMuscles: MuscleGroup[] = ['chest', 'shoulders', 'biceps', 'forearms', 'core', 'quads', 'calves', 'full-body'];
    const targets = [...this.primaryList(), ...this.secondaryList()];
    return targets.some((m) => frontMuscles.includes(m));
  });

  /** Whether the exercise targets muscles on the back body. */
  readonly hasBackTargets = computed(() => {
    const backMuscles: MuscleGroup[] = ['back', 'shoulders', 'triceps', 'forearms', 'glutes', 'hamstrings', 'calves', 'full-body'];
    const targets = [...this.primaryList(), ...this.secondaryList()];
    return targets.some((m) => backMuscles.includes(m));
  });

  /** Primary target detailed information. */
  readonly primaryDetails = computed<MuscleTargetInfo[]>(() => {
    return this.primaryList().map((id) => ({
      id,
      label: MUSCLE_MAP[id]?.label ?? id,
      icon: MUSCLE_MAP[id]?.icon ?? 'bi-circle',
      status: 'primary',
    }));
  });

  /** Secondary target detailed information. */
  readonly secondaryDetails = computed<MuscleTargetInfo[]>(() => {
    return this.secondaryList().map((id) => ({
      id,
      label: MUSCLE_MAP[id]?.label ?? id,
      icon: MUSCLE_MAP[id]?.icon ?? 'bi-circle',
      status: 'secondary',
    }));
  });

  /** Check targeting status for a muscle group. */
  getStatus(m: MuscleGroup): 'primary' | 'secondary' | 'none' {
    if (this.primaryList().includes('full-body')) return 'primary';
    if (this.primaryList().includes(m)) return 'primary';
    if (this.secondaryList().includes('full-body') || this.secondaryList().includes(m)) return 'secondary';
    return 'none';
  }

  /** CSS class list for an SVG muscle group path. */
  muscleClass(m: MuscleGroup): string {
    const status = this.getStatus(m);
    const isHovered = this.activeHover() === m;
    return `muscle-part ${status} ${isHovered ? 'hovered' : ''}`;
  }

  hover(m: MuscleGroup | null): void {
    if (!this.interactive()) return;
    this.activeHover.set(m);
  }

  getHoverLabel(): string {
    const h = this.activeHover();
    if (!h) return '';
    const name = MUSCLE_MAP[h]?.label ?? h;
    const status = this.getStatus(h);
    if (status === 'primary') return `${name} · Primary Target`;
    if (status === 'secondary') return `${name} · Secondary Target`;
    return `${name} · Inactive`;
  }
}
