"use client";

import { useUserStore } from "../store";

import { useEffect } from "react";

export const useGetUser = () => {
  const { user, isLoading, error, fetchUser } = useUserStore();

  useEffect(() => {
    void fetchUser();
  }, [fetchUser]);

  return {
    user,
    isLoading,
    error,
  };
};
