import { Component, DOCUMENT, HostListener, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { ProfileService } from '../core/services/profile.service';
import { ThemeService } from '../core/services/theme.service';
import { MAIN_NAV, NavItem } from './nav.config';
import { LogoComponent } from './logo.component';

@Component({
  selector: 'gg-header',
  imports: [RouterLink, RouterLinkActive, LogoComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  host: { '[class.scrolled]': 'scrolled()' },
})
export class HeaderComponent {
  protected readonly nav = MAIN_NAV;
  protected readonly theme = inject(ThemeService);
  protected readonly profile = inject(ProfileService);
  private readonly doc = inject(DOCUMENT);

  protected readonly openMenu = signal<string | null>(null);
  protected readonly drawerOpen = signal(false);
  protected readonly scrolled = signal(false);
  private readonly url = signal('/');

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => {
        this.url.set(e.urlAfterRedirects.split(/[?#]/)[0]);
        this.openMenu.set(null);
        this.setDrawer(false);
      });
  }

  @HostListener('window:scroll')
  protected onScroll(): void {
    const s = (this.doc.defaultView?.scrollY ?? 0) > 8;
    if (s !== this.scrolled()) this.scrolled.set(s);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.openMenu.set(null);
    this.setDrawer(false);
  }

  @HostListener('document:click', ['$event'])
  protected onDocClick(e: MouseEvent): void {
    if (this.openMenu() && !(e.target as HTMLElement).closest('.has-menu')) this.openMenu.set(null);
  }

  protected sectionActive(item: NavItem): boolean {
    const url = this.url();
    const paths = [item.path, ...(item.children ?? []).map((c) => c.path)].filter((p) => p !== '/' && p !== '/profile');
    return paths.some((p) => url === p || url.startsWith(p + '/'));
  }

  protected toggleMenu(item: NavItem): void {
    this.openMenu.update((cur) => (cur === item.label ? null : item.label));
  }

  protected setDrawer(open: boolean): void {
    this.drawerOpen.set(open);
    this.doc.body.style.overflow = open ? 'hidden' : '';
  }
}
