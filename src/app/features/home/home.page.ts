import { Component } from '@angular/core';
import { HeroSection } from './sections/hero.section';
import { PersonalizeSection } from './sections/personalize.section';
import { TodaySection } from './sections/today.section';
import { ExercisesSection, ProgramsSection } from './sections/library.sections';
import { ChallengesSection, ProgressPreviewSection, ToolsSection } from './sections/engage.sections';
import { NewsletterSection, NutritionSection, StoriesSection } from './sections/content.sections';

/** Homepage — composed of independent, lazily-rendered sections. */
@Component({
  selector: 'gg-home-page',
  imports: [
    HeroSection,
    TodaySection,
    PersonalizeSection,
    ProgramsSection,
    ExercisesSection,
    ChallengesSection,
    ToolsSection,
    ProgressPreviewSection,
    NutritionSection,
    StoriesSection,
    NewsletterSection,
  ],
  template: `
    <gg-home-hero />
    <gg-home-today />
    <gg-home-personalize />
    @defer (on viewport) {
      <gg-home-programs />
    } @placeholder {
      <div class="section"><div class="container"><div class="gg-skeleton home-ph"></div></div></div>
    }
    @defer (on viewport) {
      <gg-home-exercises />
    } @placeholder {
      <div class="section"><div class="container"><div class="gg-skeleton home-ph"></div></div></div>
    }
    @defer (on viewport) {
      <gg-home-challenges />
      <gg-home-tools />
      <gg-home-progress />
    } @placeholder {
      <div class="section"><div class="container"><div class="gg-skeleton home-ph"></div></div></div>
    }
    @defer (on viewport) {
      <gg-home-nutrition />
      <gg-home-stories />
      <gg-home-newsletter />
    } @placeholder {
      <div class="section"><div class="container"><div class="gg-skeleton home-ph"></div></div></div>
    }
  `,
  styles: `.home-ph { height: 420px; }`,
})
export class HomePage {}
