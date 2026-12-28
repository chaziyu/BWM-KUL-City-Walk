export type SiteCategory = 'must_visit' | 'recommended';
export type Coordinates = [number, number];
export interface SiteQuiz {
  q?: string;
  a?: string;
  question?: string;
  answer?: string;
  options: string[];
  explanation: string;
}
export interface HeritageSite {
  id: string;
  name: string;
  category: SiteCategory;
  coordinates: { marker: Coordinates; polygon?: Coordinates[] };
  image: string;
  info: string;
  built?: string;
  architects?: string;
  estimatedVisitMinutes?: number;
  visitor: { summary: string; lookFor: string; tip: string };
  info_more?: string;
  flyer_image?: string;
  flyer_text?: string;
  source?: string;
  aliases?: string[];
  search_terms?: string[];
  accessibilityNotes?: string;
  quiz?: SiteQuiz;
  faq?: { opening_hours?: string; ticket_fee?: string; tips?: string };
}
export interface TrailStop {
  siteId: string;
  chapter: string;
  visitMinutes: number;
  walkMinutesFromPrevious: number;
}
export interface Trail {
  id: string;
  title: string;
  theme: string;
  summary: string;
  stops: TrailStop[];
}
export interface TrailPlanStop extends Omit<TrailStop, 'siteId'> {
  site: HeritageSite;
}
export interface TrailPlan extends Omit<Trail, 'stops'> {
  requestedMinutes: number;
  estimatedMinutes: number;
  stops: TrailPlanStop[];
  isFullThread: boolean;
}
