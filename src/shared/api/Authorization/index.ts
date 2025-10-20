import { clientFetch } from "@/shared/lib/client-fetch";
import { ErrorInstance } from "@/shared/lib/error-instance";
import { serverFetch } from "@/shared/lib/server-fetch";

export interface LoginCredentials {
  username: string;
  password: string;
  expiresInMins?: number;
}

export interface AuthResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export const AuthorizationApi = {
  /**
   * Устанавливает токены аутентификации
   * @param {string} access - Access токен
   * @param {string} refresh - Refresh токен
   * @returns {Promise<boolean>} Успешность операции
   * @inherit
   * @file pages/api/auth/index.ts
   * @file pages/api/auth/README.md
   */
  setTokens: async (access: string, refresh: string): Promise<boolean> => {
    try {
      return await fetch(`${location.origin}/api/auth`, {
        method: "POST",
        body: JSON.stringify({ refresh, access }),
        headers: {
          "Content-Type": "application/json",
        },
      }).then((res) => {
        if (!res.ok) return false;
        return true;
      });
    } catch (error) {
      return false;
    }
  },

  /**
   * Авторизация пользователя
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await serverFetch.post<AuthResponse, LoginCredentials>(
      "/auth/login",
      { ...credentials, expiresInMins: 10 }
    );

    if (response instanceof ErrorInstance) {
      throw new TypeError(response.text);
    }
    const status = await AuthorizationApi.setTokens(
      response.data.accessToken,
      response.data.refreshToken
    );

    if (!status) {
      throw new ErrorInstance(undefined, 400, "Неверный логин или пароль");
    }

    return response.data;
  },

  /**
   * Обновление токенов
   */
  async refresh(refreshToken?: string, expiresInMins?: number): Promise<RefreshResponse> {
    const body: any = {};
    if (refreshToken) {
      body.refreshToken = refreshToken;
    }
    if (expiresInMins) {
      body.expiresInMins = expiresInMins;
    }

    const response = await clientFetch.post<RefreshResponse>("/auth/refresh", body);
    if (response instanceof ErrorInstance) {
      throw new TypeError(response.text);
    }
    return response.data;
  },

  /**
   * Проверка сессии (для серверной стороны)
   */
  async checkSession(): Promise<{ access: string | null; refresh: string | null }> {
    try {
      const response = await fetch(`${location.origin}/api/auth/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }, // Добавлен заголовок
        body: JSON.stringify({}), // Убедитесь, что тело отправляется
      });
      // const response = await serverFetch.get<{ access: string; refresh: string }>(
      //   "/api/auth/session"
      // );
      if (response instanceof ErrorInstance) {
        throw new TypeError(response.text);
      }
      const data = await response.json();
      return {
        access: data.access,
        refresh: data.refresh,
      };
    } catch {
      return { access: null, refresh: null };
    }
  },

  /**
   * Выход из системы
   */
  async logout(): Promise<void> {
    await clientFetch.post("/api/auth/logout", {});
  },
};

export default AuthorizationApi;
