import type { AppDispatch } from '../../app/store';
import { authApi, type LoginResponse } from './authApi';
import { clearSession, setAuthStatus, setSession } from './authSlice';
import { clearStoredSession, loadSession, saveSession } from './tokenStorage';
import type { AuthUser, StoredSession } from './types';

const DUMMYJSON_BASE = 'https://dummyjson.com';

export function toStoredSession(response: LoginResponse): StoredSession {
  return {
    accessToken: response.accessToken,
    refreshToken: response.refreshToken,
    user: {
      id: response.id,
      username: response.username,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      image: response.image,
    },
  };
}

export const completeLogin =
  (response: LoginResponse) =>
  async (dispatch: AppDispatch): Promise<void> => {
    const session = toStoredSession(response);
    await saveSession(session);
    dispatch(setSession(session));
  };

export const logoutUser =
  () =>
  async (dispatch: AppDispatch): Promise<void> => {
    await clearStoredSession();
    dispatch(clearSession());
    dispatch(authApi.util.resetApiState());
  };

export const restoreSession =
  () =>
  async (dispatch: AppDispatch): Promise<void> => {
    dispatch(setAuthStatus('loading'));

    const stored = await loadSession();
    if (!stored) {
      dispatch(clearSession());
      return;
    }

    try {
      const meRes = await fetch(`${DUMMYJSON_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${stored.accessToken}` },
      });

      if (meRes.ok) {
        const user = (await meRes.json()) as AuthUser;
        const updated: StoredSession = { ...stored, user };
        await saveSession(updated);
        dispatch(setSession(updated));
        return;
      }

      if (meRes.status === 401) {
        const refreshRes = await fetch(`${DUMMYJSON_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            refreshToken: stored.refreshToken,
            expiresInMins: 60,
          }),
        });

        if (refreshRes.ok) {
          const tokens = (await refreshRes.json()) as {
            accessToken: string;
            refreshToken: string;
          };
          const refreshed: StoredSession = {
            ...stored,
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
          };
          await saveSession(refreshed);
          dispatch(setSession(refreshed));
          return;
        }

        await clearStoredSession();
        dispatch(clearSession());
        return;
      }

      // Non-401 server error: preserve existing session
      dispatch(setSession(stored));
    } catch {
      // Network unreachable (offline): preserve stored session
      dispatch(setSession(stored));
    }
  };
