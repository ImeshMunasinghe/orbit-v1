export type FeedKind = 'articles' | 'blogs' | 'reports';

export interface ArticleLaunchRef {
  launch_id: string;
  provider: string;
}

export interface ArticleEventRef {
  event_id: number;
  provider: string;
}

export interface SpaceArticle {
  id: number;
  title: string;
  url: string;
  image_url: string | null;
  news_site: string;
  summary: string;
  published_at: string;
  updated_at?: string;
  featured?: boolean;
  launches?: ArticleLaunchRef[];
  events?: ArticleEventRef[];
}

export interface SpaceArticlesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: SpaceArticle[];
}
