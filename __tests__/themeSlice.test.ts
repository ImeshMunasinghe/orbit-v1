import themeReducer, { setThemeMode } from '../src/theme/themeSlice';

describe('themeSlice', () => {
  it('defaults to system and updates theme mode cleanly', () => {
    let state = themeReducer(undefined, { type: 'unknown' });
    expect(state.mode).toBe('system');

    state = themeReducer(state, setThemeMode('dark'));
    expect(state.mode).toBe('dark');

    state = themeReducer(state, setThemeMode('light'));
    expect(state.mode).toBe('light');

    state = themeReducer(state, setThemeMode('system'));
    expect(state.mode).toBe('system');
  });
});
