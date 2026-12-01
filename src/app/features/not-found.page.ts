import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ExerciseDemoComponent } from '../shared/components/exercise-demo/exercise-demo.component';

@Component({
  selector: 'gg-not-found-page',
  imports: [RouterLink, ExerciseDemoComponent],
  template: `
    <section class="container section text-center">
      <div class="mx-auto mb-4 rounded-4 overflow-hidden nf-demo"><gg-exercise-demo motion="burpee" label="Figure doing burpees" compact /></div>
      <span class="eyebrow mb-2">Error 404</span>
      <h1 class="display-4 fw-black">This page skipped leg day.</h1>
      <p class="text-2 lead mx-auto measure">We couldn't find what you were looking for. Let's get you back to training.</p>
      <div class="d-flex flex-wrap gap-2 justify-content-center mt-4">
        <a routerLink="/" class="btn btn-primary btn-lg">Back to home</a>
        <a routerLink="/exercises" class="btn btn-ghost btn-lg">Browse exercises</a>
      </div>
    </section>
  `,
  styles: `.nf-demo { width: min(320px, 80vw); }`,
})
export class NotFoundPage {}
