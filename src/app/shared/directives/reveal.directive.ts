import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/** Fades/slides an element in the first time it scrolls into view. Usage: `<section ggReveal>` */
@Directive({
  selector: '[ggReveal]',
  host: { class: 'gg-reveal', '[style.transition-delay.ms]': 'revealDelay()' },
})
export class RevealDirective {
  readonly revealDelay = input(0);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (!('IntersectionObserver' in window)) {
        el.classList.add('is-visible');
        return;
      }
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            el.classList.add('is-visible');
            io.disconnect();
          }
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
      );
      io.observe(el);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
