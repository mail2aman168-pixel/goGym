import { MuscleGroup, RoutineExercise } from '../../core/models';
import { ExerciseService } from '../../core/services/exercise.service';

/** ~3 s per rep (or the hold time for timed exercises) plus rest between sets. */
export function estimateRoutineMinutes(exercises: readonly RoutineExercise[], catalog: ExerciseService): number {
  const sec = exercises.reduce((t, e) => {
    const timed = catalog.find(e.exerciseId)?.timed;
    const work = timed ? e.reps : e.reps * 3;
    return t + e.sets * work + Math.max(0, e.sets - 1) * e.restSec + 60;
  }, 0);
  return Math.max(5, Math.round(sec / 60));
}

export function routineMuscles(exercises: readonly RoutineExercise[], catalog: ExerciseService): MuscleGroup[] {
  return [...new Set(exercises.map((e) => catalog.find(e.exerciseId)?.primaryMuscle).filter((m): m is MuscleGroup => !!m))];
}

/** Display name with a readable fallback when the catalog doesn't (yet) contain the id. */
export function exerciseName(id: string, catalog: ExerciseService): string {
  return catalog.find(id)?.name ?? id.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}
