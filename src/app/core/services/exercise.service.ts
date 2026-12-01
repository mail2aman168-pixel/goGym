import { Injectable, computed, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Difficulty, Equipment, Exercise, MuscleGroup } from '../models';
import { EXERCISES } from '../data/exercises.data';
import { DIFFICULTY_MAP } from '../data/taxonomy';

export type ExerciseSort = 'popular' | 'name' | 'difficulty-asc' | 'difficulty-desc';

export interface ExerciseQuery {
  text?: string;
  muscle?: MuscleGroup | 'all';
  equipment?: Equipment | 'all';
  difficulty?: Difficulty | 'all';
  mechanics?: Exercise['mechanics'] | 'all';
  favoritesOnly?: boolean;
  favoriteIds?: readonly string[];
  sort?: ExerciseSort;
}

/**
 * Exercise catalog. Backed by mock data today; the Observable methods mirror the future REST API
 * so components don't change when `of(...)` becomes `http.get(...)`.
 */
@Injectable({ providedIn: 'root' })
export class ExerciseService {
  /** Synchronous snapshot for computed lookups inside other services/components. */
  readonly all = signal<readonly Exercise[]>(EXERCISES).asReadonly();
  private readonly index = computed(() => new Map(this.all().map((e) => [e.id, e])));

  /** API: GET /api/exercises */
  getAll(): Observable<readonly Exercise[]> {
    return of(this.all());
  }

  /** API: GET /api/exercises/:id */
  getById(id: string): Observable<Exercise | undefined> {
    return of(this.find(id));
  }

  find(id: string): Exercise | undefined {
    return this.index().get(id);
  }

  /** Returns exercises for ids, skipping unknown ids. */
  findMany(ids: readonly string[]): Exercise[] {
    return ids.map((id) => this.find(id)).filter((e): e is Exercise => !!e);
  }

  byMuscle(muscle: MuscleGroup): Exercise[] {
    return this.all().filter((e) => e.primaryMuscle === muscle);
  }

  /** Exercises sharing the primary muscle (for "similar exercises"). */
  related(exercise: Exercise, limit = 4): Exercise[] {
    return this.all()
      .filter((e) => e.id !== exercise.id && (e.primaryMuscle === exercise.primaryMuscle || e.demo.motion === exercise.demo.motion))
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, limit);
  }

  /** API: GET /api/exercises?q=&muscle=&equipment=&difficulty=&sort= */
  query(q: ExerciseQuery): Exercise[] {
    const text = q.text?.trim().toLowerCase() ?? '';
    const list = this.all().filter((e) => {
      if (q.muscle && q.muscle !== 'all' && e.primaryMuscle !== q.muscle) return false;
      if (q.equipment && q.equipment !== 'all' && !e.equipment.includes(q.equipment)) return false;
      if (q.difficulty && q.difficulty !== 'all' && e.difficulty !== q.difficulty) return false;
      if (q.mechanics && q.mechanics !== 'all' && e.mechanics !== q.mechanics) return false;
      if (q.favoritesOnly && !q.favoriteIds?.includes(e.id)) return false;
      if (text) {
        const hay = `${e.name} ${e.primaryMuscle} ${e.secondaryMuscles.join(' ')} ${e.equipment.join(' ')} ${(e.tags ?? []).join(' ')}`.toLowerCase();
        if (!text.split(/\s+/).every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    const lvl = (e: Exercise) => DIFFICULTY_MAP[e.difficulty].level;
    switch (q.sort ?? 'popular') {
      case 'name':
        return list.sort((a, b) => a.name.localeCompare(b.name));
      case 'difficulty-asc':
        return list.sort((a, b) => lvl(a) - lvl(b) || a.name.localeCompare(b.name));
      case 'difficulty-desc':
        return list.sort((a, b) => lvl(b) - lvl(a) || a.name.localeCompare(b.name));
      default:
        return list.sort((a, b) => b.popularity - a.popularity);
    }
  }
}
