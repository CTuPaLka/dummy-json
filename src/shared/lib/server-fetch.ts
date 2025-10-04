import { FetchInstance } from "~/lib/fetch-instance";

export const serverInstance = new FetchInstance({
  baseURL: process.env.NEXT_PUBLIC_URL,
});
