import favouritesReducer, {
  addFavourite,
  removeFavourite,
  toggleFavourite,
} from '../src/features/favourites/favouritesSlice';
import type { SpaceArticle } from '../src/features/articles/types';

const sampleArticle: SpaceArticle = {
  id: 101,
  title: 'Artemis II Launch Readiness',
  url: 'https://example.com/artemis',
  image_url: 'https://example.com/artemis.jpg',
  news_site: 'SpaceNews',
  summary: 'Crewed lunar flyby preparations continue.',
  published_at: '2026-12-01T10:00:00Z',
};

describe('favouritesSlice', () => {
  it('adds and removes favourites scoped by userId', () => {
    let state = favouritesReducer(undefined, { type: 'unknown' });

    state = favouritesReducer(
      state,
      addFavourite({ userId: 1, article: sampleArticle, savedAt: '2026-12-01T12:00:00Z' }),
    );
    expect(state.byUserId['1']?.['101']?.article.title).toBe('Artemis II Launch Readiness');
    expect(state.byUserId['2']).toBeUndefined();

    state = favouritesReducer(state, removeFavourite({ userId: 1, articleId: 101 }));
    expect(state.byUserId['1']?.['101']).toBeUndefined();
  });

  it('toggles a favourite on and off without affecting other users', () => {
    let state = favouritesReducer(undefined, { type: 'unknown' });

    state = favouritesReducer(state, toggleFavourite({ userId: 1, article: sampleArticle }));
    state = favouritesReducer(state, toggleFavourite({ userId: 2, article: sampleArticle }));
    expect(state.byUserId['1']?.['101']).toBeDefined();
    expect(state.byUserId['2']?.['101']).toBeDefined();

    state = favouritesReducer(state, toggleFavourite({ userId: 1, article: sampleArticle }));
    expect(state.byUserId['1']?.['101']).toBeUndefined();
    expect(state.byUserId['2']?.['101']).toBeDefined();
  });
});
