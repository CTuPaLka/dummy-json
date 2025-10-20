"use client";

import { useUserStore } from "../store";

export const useUserStoreHook = () => {
  const store = useUserStore();

  return store;
};

