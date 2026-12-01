/** Minimal typings for Bootstrap's standalone carousel module (no @types/bootstrap installed). */
declare module 'bootstrap/js/dist/carousel' {
  export interface CarouselOptions {
    interval: number | false;
    keyboard: boolean;
    pause: 'hover' | false;
    ride: boolean | 'carousel';
    touch: boolean;
    wrap: boolean;
  }

  export default class Carousel {
    constructor(element: Element, options?: Partial<CarouselOptions>);
    next(): void;
    prev(): void;
    to(index: number): void;
    dispose(): void;
  }
}
