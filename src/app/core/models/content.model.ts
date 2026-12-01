import { Accent, IsoDate } from './common.model';

export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'tip'; text: string };

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: 'training' | 'nutrition' | 'recovery' | 'mindset' | 'beginners';
  readMin: number;
  publishedOn: IsoDate;
  author: string;
  icon: string;
  accent: Accent;
  tags: string[];
  body: ArticleBlock[];
}

export interface GlossaryTerm {
  term: string;
  definition: string;
  category: 'training' | 'nutrition' | 'anatomy' | 'recovery';
}

export interface Faq {
  question: string;
  answer: string;
  category: 'getting-started' | 'training' | 'nutrition' | 'app';
}

export interface EquipmentItem {
  id: string;
  name: string;
  icon: string;
  category: 'free-weights' | 'machines' | 'cardio' | 'accessories' | 'bodyweight';
  description: string;
  bestFor: string[];
  tips: string[];
  beginnerFriendly: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  mood: string;
  bpm: string;
  bestFor: string;
  genres: string[];
  sampleArtists: string[];
  accent: Accent;
}

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
  result: string;
  initials: string;
  accent: Accent;
}
