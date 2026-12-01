import { Pipe, PipeTransform } from '@angular/core';
import { DIFFICULTY_MAP, EQUIPMENT_MAP, GOAL_MAP, MUSCLE_MAP } from '../../core/data/taxonomy';

/** Seconds → "m:ss" (clock) or "1h 05m" / "42 min" (human). */
@Pipe({ name: 'duration' })
export class DurationPipe implements PipeTransform {
  transform(totalSec: number | null | undefined, format: 'clock' | 'human' = 'human'): string {
    const s = Math.max(0, Math.round(totalSec ?? 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (format === 'clock') {
      const mm = h ? String(m).padStart(2, '0') : String(m);
      return `${h ? h + ':' : ''}${mm}:${String(sec).padStart(2, '0')}`;
    }
    if (h) return `${h}h ${String(m).padStart(2, '0')}m`;
    return `${m} min`;
  }
}

type LabelKind = 'muscle' | 'equipment' | 'goal' | 'difficulty';

/** Taxonomy id → display label, e.g. `'quads' | label:'muscle'` → "Quadriceps". */
@Pipe({ name: 'label' })
export class LabelPipe implements PipeTransform {
  transform(id: string | null | undefined, kind: LabelKind): string {
    if (!id) return '';
    const maps: Record<LabelKind, Record<string, { label: string }>> = { muscle: MUSCLE_MAP, equipment: EQUIPMENT_MAP, goal: GOAL_MAP, difficulty: DIFFICULTY_MAP };
    return maps[kind][id]?.label ?? id;
  }
}

/** Taxonomy id → Bootstrap icon class. */
@Pipe({ name: 'icon' })
export class IconPipe implements PipeTransform {
  transform(id: string | null | undefined, kind: LabelKind): string {
    if (!id) return 'bi-circle';
    const maps: Record<LabelKind, Record<string, { icon?: string }>> = { muscle: MUSCLE_MAP, equipment: EQUIPMENT_MAP, goal: GOAL_MAP, difficulty: DIFFICULTY_MAP };
    return maps[kind][id]?.icon ?? 'bi-circle';
  }
}
