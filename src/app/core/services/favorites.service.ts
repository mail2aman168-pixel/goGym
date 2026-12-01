import { Injectable, inject } from '@angular/core';
import { StorageService } from './storage.service';

/** Favorite exercises and saved workout plans (local). API: /api/me/favorites */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly storage = inject(StorageService);

  readonly exerciseIds = this.storage.persisted<string[]>('favorites.exercises', []);
  readonly planIds = this.storage.persisted<string[]>('favorites.plans', []);

  isFavoriteExercise(id: string): boolean {
    return this.exerciseIds().includes(id);
  }

  isSavedPlan(id: string): boolean {
    return this.planIds().includes(id);
  }

  /** Returns the new state (true = now a favorite). */
  toggleExercise(id: string): boolean {
    return this.toggle(this.exerciseIds, id);
  }

  togglePlan(id: string): boolean {
    return this.toggle(this.planIds, id);
  }

  private toggle(list: typeof this.exerciseIds, id: string): boolean {
    const has = list().includes(id);
    list.update((ids) => (has ? ids.filter((x) => x !== id) : [...ids, id]));
    return !has;
  }
}
