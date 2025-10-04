import { FetchInstance } from "./fetch-instance";
import { DEFAULT_SECURE_REQUEST_INTERCEPTOR } from "./interceptors";

const clientFetch = new FetchInstance({
  baseURL: process.env.NEXT_PUBLIC_URL,
  requestInterceptor: DEFAULT_SECURE_REQUEST_INTERCEPTOR,
});

export default clientFetch;
