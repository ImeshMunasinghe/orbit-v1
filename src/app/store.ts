import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';
import { spaceApi } from '../features/articles/spaceApi';
import { authApi } from '../features/auth/authApi';
import authReducer from '../features/auth/authSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
import notesReducer from '../features/notes/notesSlice';
import preferencesReducer from '../features/preferences/preferencesSlice';
import themeReducer from '../theme/themeSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  notes: notesReducer,
  preferences: preferencesReducer,
  theme: themeReducer,
  [authApi.reducerPath]: authApi.reducer,
  [spaceApi.reducerPath]: spaceApi.reducer,
});

const persistConfig = {
  key: 'orbit-root',
  storage: AsyncStorage,
  blacklist: ['auth', authApi.reducerPath, spaceApi.reducerPath],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(authApi.middleware, spaceApi.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
