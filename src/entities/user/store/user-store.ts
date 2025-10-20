import { UserApi } from "../api";
import { UserI } from "../types";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface UserState {
  user: UserI | null;
  isLoading: boolean;
  error: string | null;
}

interface UserActions {
  setUser: (user: UserI | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  fetchUser: () => Promise<void>;
  clearUser: () => void;
}

type UserStore = UserState & UserActions;

export const useUserStore = create<UserStore>()(
  devtools(
    (set, get) => ({
      // State
      user: null,
      isLoading: false,
      error: null,

      // Actions
      setUser: (user) => set({ user }, false, "setUser"),

      setLoading: (isLoading) => set({ isLoading }, false, "setLoading"),

      setError: (error) => set({ error }, false, "setError"),

      fetchUser: async () => {
        const { setLoading, setUser, setError } = get();

        setLoading(true);
        setError(null);

        try {
          const user = await UserApi.getUser();
          setUser(user);
        } catch (error) {
          setError(error instanceof Error ? error.message : "Failed to fetch user");
        } finally {
          setLoading(false);
        }
      },

      clearUser: () => set({ user: null, error: null }, false, "clearUser"),
    }),
    {
      name: "user-store",
    }
  )
);
