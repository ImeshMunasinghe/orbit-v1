import notesReducer, {
  clearArticleNotes,
  deleteNotePhoto,
  deleteNoteText,
  saveNotePhoto,
  saveNoteText,
} from '../src/features/notes/notesSlice';

describe('notesSlice', () => {
  it('saves and deletes text while preserving attached photoFilename', () => {
    let state = notesReducer(undefined, { type: 'unknown' });

    state = notesReducer(
      state,
      saveNoteText({ userId: 1, articleId: 42, text: '  Launch window at 06:30 UTC  ' }),
    );
    expect(state.byUserId['1']?.['42']?.text).toBe('Launch window at 06:30 UTC');

    state = notesReducer(
      state,
      saveNotePhoto({ userId: 1, articleId: 42, photoFilename: 'note-42-1.jpg' }),
    );
    expect(state.byUserId['1']?.['42']?.photoFilename).toBe('note-42-1.jpg');

    state = notesReducer(state, deleteNoteText({ userId: 1, articleId: 42 }));
    expect(state.byUserId['1']?.['42']?.text).toBeUndefined();
    expect(state.byUserId['1']?.['42']?.photoFilename).toBe('note-42-1.jpg');

    state = notesReducer(state, deleteNotePhoto({ userId: 1, articleId: 42 }));
    expect(state.byUserId['1']?.['42']).toBeUndefined();
  });

  it('clears both note and photo on clearArticleNotes without touching other users', () => {
    let state = notesReducer(undefined, { type: 'unknown' });
    state = notesReducer(state, saveNoteText({ userId: 1, articleId: 10, text: 'User 1 note' }));
    state = notesReducer(state, saveNoteText({ userId: 2, articleId: 10, text: 'User 2 note' }));

    state = notesReducer(state, clearArticleNotes({ userId: 1, articleId: 10 }));
    expect(state.byUserId['1']?.['10']).toBeUndefined();
    expect(state.byUserId['2']?.['10']?.text).toBe('User 2 note');
  });
});
