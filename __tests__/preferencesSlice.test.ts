import preferencesReducer, {
  clearReadHistory,
  markArticleRead,
  setReaderTextSize,
} from '../src/features/preferences/preferencesSlice';

describe('preferencesSlice', () => {
  it('updates readerTextSize', () => {
    let state = preferencesReducer(undefined, { type: 'unknown' });
    expect(state.readerTextSize).toBe('default');

    state = preferencesReducer(state, setReaderTextSize('large'));
    expect(state.readerTextSize).toBe('large');

    state = preferencesReducer(state, setReaderTextSize('compact'));
    expect(state.readerTextSize).toBe('compact');
  });

  it('tracks read articles per user and clears history cleanly', () => {
    let state = preferencesReducer(undefined, { type: 'unknown' });

    state = preferencesReducer(
      state,
      markArticleRead({ userId: 1, articleId: 500, readAt: '2026-12-10T01:00:00Z' }),
    );
    state = preferencesReducer(
      state,
      markArticleRead({ userId: 1, articleId: 500, readAt: '2026-12-10T02:00:00Z' }),
    );
    expect(state.readByUserId['1']?.['500']).toBe('2026-12-10T01:00:00Z');

    state = preferencesReducer(state, markArticleRead({ userId: 2, articleId: 500 }));
    state = preferencesReducer(state, clearReadHistory({ userId: 1 }));
    expect(state.readByUserId['1']).toBeUndefined();
    expect(state.readByUserId['2']?.['500']).toBeDefined();
  });
});
