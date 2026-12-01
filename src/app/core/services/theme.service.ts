import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { ThemeMode } from '../models';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly media = this.doc.defaultView?.matchMedia('(prefers-color-scheme: light)');
  private readonly systemLight = signal(this.media?.matches ?? false);

  readonly mode = inject(StorageService).persisted<ThemeMode>('theme', 'system');
  readonly resolved = computed<'light' | 'dark'>(() => {
    const m = this.mode();
    return m === 'system' ? (this.systemLight() ? 'light' : 'dark') : m;
  });

  constructor() {
    this.media?.addEventListener('change', (e) => this.systemLight.set(e.matches));
    effect(() => {
      const theme = this.resolved();
      this.doc.documentElement.setAttribute('data-bs-theme', theme);
      this.doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b0d10' : '#f5f6f1');
    });
  }

  toggle(): void {
    this.mode.set(this.resolved() === 'dark' ? 'light' : 'dark');
  }
}
