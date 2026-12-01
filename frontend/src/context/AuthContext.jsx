/**
 * Global auth state. The session is restored on refresh via GET /api/auth/me.
 */
import { createContext, useCallback, useContext, useMemo } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import api, { clearToken, setToken } from '../services/api.js';

const AuthContext = createContext(null);
const ME_KEY = '/auth/me';

async function fetchCurrentUser() {
  try {
    const { data } = await api.get(ME_KEY);
    return data.user;
  } catch (error) {
    if (error.response?.status === 401) {
      clearToken();
      return null;
    }
    throw error;
  }
}

export function AuthProvider({ children }) {
  const { mutate: globalMutate } = useSWRConfig();
  const { data: user, error, isLoading, mutate } = useSWR(ME_KEY, fetchCurrentUser, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });

  const signin = useCallback(
    async ({ email, password }) => {
      const { data } = await api.post('/auth/signin', { email, password });
      setToken(data.token);
      await mutate(data.user, { revalidate: false });
      return data.user;
    },
    [mutate]
  );

  const signup = useCallback(
    async (payload) => {
      const { data } = await api.post('/auth/signup', payload);
      setToken(data.token);
      await mutate(data.user, { revalidate: false });
      return data.user;
    },
    [mutate]
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clearing local state below is enough even if the request fails
    } finally {
      clearToken();
      // Drop every cached response that belonged to this user
      await globalMutate((key) => key !== ME_KEY, undefined, { revalidate: false });
      await mutate(null, { revalidate: false });
    }
  }, [globalMutate, mutate]);

  const setUser = useCallback((nextUser) => mutate(nextUser, { revalidate: false }), [mutate]);

  const value = useMemo(
    () => ({
      user: user ?? null,
      loading: isLoading,
      serverUnreachable: Boolean(error),
      signin,
      signup,
      logout,
      setUser,
    }),
    [user, isLoading, error, signin, signup, logout, setUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
