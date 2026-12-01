import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MotionPattern, MuscleGroup } from '../../../core/models';
import { ExerciseService } from '../../../core/services/exercise.service';
import { TrackerService } from '../../../core/services/tracker.service';
import { WorkoutPlanService } from '../../../core/services/workout-plan.service';
import { ExerciseDemoComponent } from '../../../shared/components/exercise-demo/exercise-demo.component';
import { ProgressRingComponent } from '../../../shared/components/ui.components';
import { CALCULATOR_LINKS } from '../../../layout/nav.config';

interface Showcase {
  name: string;
  motion: MotionPattern;
  muscles: MuscleGroup[];
  muscleLabel: string;
  sets: string;
}

const SHOWCASE: Showcase[] = [
  { name: 'Back Squat', motion: 'squat', muscles: ['quads', 'glutes'], muscleLabel: 'Quads · Glutes', sets: '4 × 6' },
  { name: 'Push-Up', motion: 'push-up', muscles: ['chest', 'triceps'], muscleLabel: 'Chest · Triceps', sets: '3 × 12' },
  { name: 'Kettlebell Swing', motion: 'swing', muscles: ['hamstrings', 'glutes'], muscleLabel: 'Hamstrings · Glutes', sets: '4 × 15' },
  { name: 'Pull-Up', motion: 'pull-up', muscles: ['back', 'biceps'], muscleLabel: 'Lats · Biceps', sets: '4 × 8' },
  { name: 'Overhead Press', motion: 'overhead-press', muscles: ['shoulders', 'triceps'], muscleLabel: 'Shoulders · Triceps', sets: '4 × 8' },
  { name: 'Burpee', motion: 'burpee', muscles: ['full-body'], muscleLabel: 'Full body', sets: '5 × 10' },
];

@Component({
  selector: 'gg-home-hero',
  imports: [RouterLink, ExerciseDemoComponent, ProgressRingComponent],
  templateUrl: './hero.section.html',
  styleUrl: './hero.section.scss',
})
export class HeroSection {
  protected readonly tracker = inject(TrackerService);
  private readonly exercises = inject(ExerciseService);
  private readonly plans = inject(WorkoutPlanService);

  protected readonly index = signal(0);
  protected readonly current = computed(() => SHOWCASE[this.index()]);
  protected readonly showcase = SHOWCASE;

  protected readonly stats = computed(() => [
    { value: this.exercises.all().length || '80+', label: 'Animated exercises' },
    { value: this.plans.all().length || 24, label: 'Structured plans' },
    { value: CALCULATOR_LINKS.length, label: 'Fitness calculators' },
  ]);

  protected readonly startLink = computed(() => (this.tracker.active() ? '/workout' : '/dashboard'));

  protected readonly ticker = ['Squat', 'Deadlift', 'Bench', 'Pull-up', 'Overhead press', 'Lunge', 'Hip thrust', 'Plank', 'Row', 'Burpee', 'Swing', 'Curl'];

  constructor() {
    const id = setInterval(() => this.next(), 5200);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  protected select(i: number): void {
    this.index.set(i);
  }

  private next(): void {
    this.index.update((i) => (i + 1) % SHOWCASE.length);
  }
}
