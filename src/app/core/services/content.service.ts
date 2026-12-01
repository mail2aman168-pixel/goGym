import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Article, EquipmentItem, Faq, GlossaryTerm, Playlist, Testimonial } from '../models';
import { ARTICLES, EQUIPMENT_GUIDE, FAQS, GLOSSARY, PLAYLISTS, TESTIMONIALS } from '../data/content.data';

/** Editorial content (mock). API: /api/content/* */
@Injectable({ providedIn: 'root' })
export class ContentService {
  readonly articles = signal<readonly Article[]>([...ARTICLES].sort((a, b) => b.publishedOn.localeCompare(a.publishedOn))).asReadonly();
  readonly glossary = signal<readonly GlossaryTerm[]>([...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term))).asReadonly();
  readonly faqs = signal<readonly Faq[]>(FAQS).asReadonly();
  readonly equipment = signal<readonly EquipmentItem[]>(EQUIPMENT_GUIDE).asReadonly();
  readonly playlists = signal<readonly Playlist[]>(PLAYLISTS).asReadonly();
  readonly testimonials = signal<readonly Testimonial[]>(TESTIMONIALS).asReadonly();

  /** API: GET /api/articles */
  getArticles(): Observable<readonly Article[]> {
    return of(this.articles());
  }

  /** API: GET /api/articles/:slug */
  getArticle(slug: string): Observable<Article | undefined> {
    return of(this.articles().find((a) => a.slug === slug));
  }

  findArticle(slug: string): Article | undefined {
    return this.articles().find((a) => a.slug === slug);
  }
}
