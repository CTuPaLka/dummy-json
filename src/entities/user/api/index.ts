import { UserI } from "../types";

import { clientFetch } from "@/shared/lib/client-fetch";
import { ErrorInstance } from "@/shared/lib/error-instance";

export const UserApi = {
  async getUser(): Promise<UserI | null> {
    try {
      const res = await clientFetch.get<UserI>("/auth/me");

      if (res instanceof ErrorInstance) {
        throw new TypeError(res.text);
      }
      return res.data;
    } catch {
      return null;
    }
  },
};
