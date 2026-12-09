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
}

export interface SpaceArticlesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: SpaceArticle[];
}
