import AuthorizationApi from "~/helpers/api/authorization";

export const DEFAULT_SECURE_REQUEST_INTERCEPTOR = async (url: string, config: RequestInit) => {
  const { access } = await AuthorizationApi.checkSession();
  if (!access) return null;
  return {
    ...config,
    headers: {
      ...config.headers,
      Authorization: `Bearer ${access}`,
    },
  };
};
