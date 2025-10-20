import { FetchInstance } from "./fetch-instance";
import { DEFAULT_SECURE_REQUEST_INTERCEPTOR } from "./interceptors";

export const clientFetch = new FetchInstance({
  baseURL: process.env.NEXT_PUBLIC_API,
  requestInterceptor: DEFAULT_SECURE_REQUEST_INTERCEPTOR,
});
