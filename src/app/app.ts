import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ReminderService } from './core/services/reminder.service';
import { ThemeService } from './core/services/theme.service';
import { FooterComponent } from './layout/footer.component';
import { HeaderComponent } from './layout/header.component';
import { TabBarComponent } from './layout/tab-bar.component';
import { ToastContainerComponent } from './shared/components/toast-container.component';

@Component({
  selector: 'gg-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent, TabBarComponent, ToastContainerComponent],
  template: `
    @if (!immersive()) {
      <gg-header />
    }
    <main id="main" tabindex="-1" class="outline-0">
      <router-outlet />
    </main>
    @if (!immersive()) {
      <gg-footer />
      <gg-tab-bar />
    }
    <gg-toast-container />
  `,
})
export class App {
  protected readonly immersive = signal(false);

  constructor() {
    inject(ThemeService); // applies the persisted theme
    inject(ReminderService).start();
    const router = inject(Router);
    const route = inject(ActivatedRoute);
    router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        let r = route.snapshot;
        while (r.firstChild) r = r.firstChild;
        this.immersive.set(!!r.data['immersive']);
      });
  }
}
