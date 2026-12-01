import { Component, DestroyRef, ElementRef, booleanAttribute, afterNextRender, afterRenderEffect, computed, inject, input, signal, viewChild } from '@angular/core';
import { DemoProp, DemoScenery, ExerciseMedia, MotionPattern, MuscleGroup } from '../../../core/models';
import { CABLE_ANCHOR, MOTIONS, MUSCLE_SEGMENT, Pose, SCENERY, Segment } from './motion-poses';
import { figureAttrs, poseAt, solvePose } from './figure-geometry';

/**
 * Animated, lightweight exercise demonstration.
 * Renders real media (GIF/video) when provided, otherwise an IK-driven SVG figure.
 * Animation runs only while on screen, and is paused by default for reduced-motion users.
 */
@Component({
  selector: 'gg-exercise-demo',
  templateUrl: './exercise-demo.component.html',
  styleUrl: './exercise-demo.component.scss',
  host: { '[class.compact]': 'compact()' },
})
export class ExerciseDemoComponent {
  readonly motion = input.required<MotionPattern>();
  readonly prop = input<DemoProp | undefined>();
  readonly scenery = input<DemoScenery | undefined>();
  /** Primary target muscle(s). */
  readonly highlight = input<MuscleGroup | readonly MuscleGroup[] | undefined>();
  /** Secondary target muscles - highlighted in the same red as primaries. */
  readonly secondary = input<readonly MuscleGroup[] | undefined>();
  readonly media = input<ExerciseMedia | undefined>();
  readonly label = input('Exercise demonstration');
  /** Hides controls (for small cards). */
  readonly compact = input(false, { transform: booleanAttribute });
  /** Playback speed multiplier. */
  readonly speed = input(1);
  readonly videoStatus = input<'verified' | 'flagged' | 'review' | undefined>('verified');
  readonly reviewNote = input<string | undefined>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly svg = viewChild<ElementRef<SVGSVGElement>>('svg');

  protected readonly mediaError = signal(false);
  protected readonly def = computed(() => MOTIONS[this.motion()] ?? MOTIONS['bodyweight-squat']);
  protected readonly propKind = computed(() => this.prop() ?? this.def().prop);
  protected readonly sceneryKind = computed(() => this.scenery() ?? this.def().scenery);
  /** Every body segment containing a targeted (primary or secondary) muscle. */
  protected readonly segments = computed<Segment[]>(() => {
    const h = this.highlight();
    const muscles = [...(Array.isArray(h) ? h : h ? [h] : []), ...(this.secondary() ?? [])] as MuscleGroup[];
    return [...new Set(muscles.map((m) => MUSCLE_SEGMENT[m]).filter(Boolean))];
  });
  protected readonly allHl = computed(() => this.segments().includes('all'));
  protected readonly limbSegments = computed(() => (this.allHl() ? [] : this.segments()));
  protected readonly front = computed(() => !!this.def().front);
  protected readonly sceneShapes = computed(() => SCENERY[this.sceneryKind()] ?? []);
  protected readonly hasCable = computed(() => !!CABLE_ANCHOR[this.sceneryKind()]);
  protected readonly hasWrist = computed(() => this.def().poses.some((p) => p.wrist !== undefined));

  protected readonly visible = signal(false);
  protected readonly reducedMotion = signal(false);
  protected readonly userPaused = signal<boolean | null>(null);
  protected readonly playing = computed(() => this.visible() && !(this.userPaused() ?? this.reducedMotion()));

  private raf = 0;
  private startTs = 0;
  private els = new Map<string, SVGElement>();

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.reducedMotion.set(matchMedia('(prefers-reduced-motion: reduce)').matches);
      const io = new IntersectionObserver(([entry]) => this.visible.set(entry.isIntersecting), { rootMargin: '120px' });
      io.observe(this.host.nativeElement);
      destroyRef.onDestroy(() => io.disconnect());
    });

    // Re-index parts and draw a static frame whenever the figure definition changes.
    afterRenderEffect(() => {
      const svg = this.svg()?.nativeElement;
      this.def();
      this.propKind();
      this.sceneryKind();
      this.limbSegments();
      if (!svg) return;
      this.els = new Map([...svg.querySelectorAll<SVGElement>('[data-p]')].map((el) => [el.dataset['p']!, el]));
      this.draw(this.poseAt(this.def().poses.length > 2 ? 0 : 0.5));
    });

    // Start/stop the rAF loop.
    afterRenderEffect(() => {
      const play = this.playing() && !!this.svg();
      this.speed();
      cancelAnimationFrame(this.raf);
      if (!play) return;
      this.startTs = performance.now();
      const loop = (ts: number) => {
        this.draw(this.poseAt(((ts - this.startTs) * this.speed()) / this.def().tempo));
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    });

    destroyRef.onDestroy(() => cancelAnimationFrame(this.raf));
  }

  protected togglePlay(): void {
    this.userPaused.set(this.playing());
  }

  private poseAt(phase: number): Pose {
    return poseAt(this.def(), phase);
  }

  private draw(pose: Pose): void {
    const parts = figureAttrs(solvePose(pose), {
      def: this.def(),
      prop: this.propKind(),
      scenery: this.sceneryKind(),
      segments: this.limbSegments(),
    });
    for (const name in parts) {
      const el = this.els.get(name);
      if (!el) continue;
      const attrs = parts[name];
      for (const k in attrs) el.setAttribute(k, attrs[k]);
    }
  }
}
