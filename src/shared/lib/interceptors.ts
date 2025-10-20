import AuthorizationApi from "../api/Authorization";

export const DEFAULT_SECURE_REQUEST_INTERCEPTOR = async (config: RequestInit) => {
  const { access } = await AuthorizationApi.checkSession();
  if (!access) {
    return null;
  }
  return {
    ...config,
    headers: {
      ...config.headers,
      Authorization: `Bearer ${access}`,
    },
  };
};
