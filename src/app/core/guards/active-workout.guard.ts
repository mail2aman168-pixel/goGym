import { inject } from '@angular/core';
import { CanActivateFn, CanDeactivateFn, Router } from '@angular/router';
import { TrackerService } from '../services/tracker.service';

/** Workout mode is only reachable while a session is in progress. */
export const activeWorkoutGuard: CanActivateFn = () => {
  return inject(TrackerService).active() ? true : inject(Router).createUrlTree(['/dashboard']);
};

/** Components with unsaved edits implement this to prompt before leaving. */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) =>
  !component.hasUnsavedChanges() || confirm('You have unsaved changes. Leave without saving?');
