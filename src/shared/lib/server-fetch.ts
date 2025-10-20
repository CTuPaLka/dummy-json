import { FetchInstance } from "./fetch-instance";

export const serverFetch = new FetchInstance({
  baseURL: process.env.NEXT_PUBLIC_API,
});
