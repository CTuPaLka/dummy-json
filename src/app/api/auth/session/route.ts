import { setCookieHandler } from "../route";

import { NextRequest, NextResponse } from "next/server";

import { ReturnedTokensI } from "@/shared/model/interfaces/token.interface";
import jwtDecoderHelper from "@/shared/utils/jwt.utils";

const API_URL = process.env.NEXT_PUBLIC_API;

// Проверка валидности access токена
const checkAccess = async (access: string): Promise<boolean> => {
  const response = await fetch(`${API_URL}/auth/tokens/access`, {
    headers: { Authorization: `Bearer ${access}` },
  });
  return response.ok;
};

// Проверка валидности refresh токена
const checkRefresh = async (refresh: string): Promise<boolean> => {
  const response = await fetch(`${API_URL}/auth/tokens/refresh`, {
    method: "GET",
    headers: { Authorization: `Bearer ${refresh}` },
  });
  return response.ok;
};

// Проверка обоих токенов
const checkTokens = async (access: string, refresh: string) => {
  const [refreshCheck, accessCheck] = await Promise.allSettled([
    checkRefresh(refresh),
    checkAccess(access),
  ]);
  console.log("[Session][checkTokens] checkRefresh:", refreshCheck.status);
  console.log("[Session][checkTokens] checkAccess:", accessCheck.status);
  return {
    access: accessCheck.status === "fulfilled" && accessCheck.value ? access : null,
    refresh: refreshCheck.status === "fulfilled" && refreshCheck.value ? refresh : null,
  };
};

// Обновление токенов
const refreshTokenHandler = async (refresh: string): Promise<ReturnedTokensI> => {
  try {
    const response = await fetch(`${API_URL}/auth/tokens/access`, {
      method: "POST",
      headers: { Authorization: `Bearer ${refresh}` },
      body: JSON.stringify({}),
    });
    if (!response.ok) {
      throw new Error("Refresh failed");
    }
    const data = await response.json();
    return data.data as ReturnedTokensI;
  } catch (error) {
    console.error("[Session][refreshTokenHandler] Error:", error);
    return { accessToken: "", refreshToken: "" };
  }
};

// Обработка POST-запроса
export async function POST(req: NextRequest, res: NextResponse) {
  try {
    console.log("[Session][POST] Headers:", req.headers);
    console.log("[Session][POST] Cookies:", req.cookies);

    // Безопасное чтение тела
    let body;
    try {
      body = await req.json();
    } catch (e) {
      console.log("[Session][POST] Invalid JSON body, treating as empty:", e);
      body = {}; // Устанавливаем пустой объект при ошибке
    }
    console.log("[Session][POST] Body:", body);

    const access = req.cookies.get("access")?.value ?? "";
    const refresh = req.cookies.get("refresh")?.value ?? "";
    const { type } = body;

    console.log("[Session][POST] Access:", access, "Refresh:", refresh, "Type:", type);

    if (!refresh) {
      console.log("[Session][POST] No refresh token");
      return NextResponse.json(
        { message: "Unauthorized: No refresh token" },
        { status: 401 }
      );
    }

    const refreshJWT = jwtDecoderHelper.decodedJWT(refresh);
    console.log("[Session][POST] Refresh JWT:", refreshJWT);

    if (refreshJWT.isExpired) {
      console.log("[Session][POST] Refresh token expired");
      return NextResponse.json(
        { message: "Unauthorized: Refresh token expired" },
        { status: 401 }
      );
    }

    const accessJWT = jwtDecoderHelper.decodedJWT(access);
    console.log("[Session][POST] Access JWT:", accessJWT);

    const shouldRefresh =
      !access || type === "update" || (accessJWT.isExpired && !refreshJWT.isExpired);
    console.log("[Session][POST] Should refresh:", shouldRefresh);

    if (shouldRefresh) {
      console.log("[Session][POST] Refreshing tokens");
      const tokens = await refreshTokenHandler(refresh);
      console.log("tokensUnauthorized: Token refresh failed", tokens);
      if (!tokens.accessToken || !tokens.refreshToken) {
        console.log("[Session][POST] Token refresh failed");
        return NextResponse.json(
          { message: "Unauthorized: Token refresh failed" },
          { status: 401 }
        );
      }
      const { accessExp, refreshExp } = jwtDecoderHelper.getExpiredTime();
      await setCookieHandler(
        ["access", "refresh"],
        [tokens.accessToken, tokens.refreshToken],
        [accessExp.toUTCString(), refreshExp.toUTCString()]
      );
      return NextResponse.json(
        { access: tokens.accessToken, refresh: tokens.refreshToken },
        { status: 200 }
      );
    }

    const { accessExp, refreshExp } = jwtDecoderHelper.getExpiredTime();
    await setCookieHandler(
      ["access", "refresh"],
      [access, refresh],
      [accessExp.toUTCString(), refreshExp.toUTCString()]
    );
    return NextResponse.json({ access, refresh }, { status: 200 });
  } catch (error) {
    console.error("[Session][POST] Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

// Обработка GET-запроса
export async function GET(req: NextRequest, res: NextResponse) {
  try {
    console.log("[Session][GET] Headers:", req.headers);
    console.log("[Session][GET] Cookies:", req.cookies);

    const access = req.cookies.get("access")?.value;
    const refresh = req.cookies.get("refresh")?.value;

    console.log("[Session][GET] Access:", access, "Refresh:", refresh);

    if (!access || !refresh) {
      console.log("[Session][GET] No access or refresh token");
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const tokens = await checkTokens(access, refresh);
    if (!tokens.access && !tokens.refresh) {
      console.log("[Session][GET] No valid tokens");
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { access: tokens.access, refresh: tokens.refresh },
      { status: 200 }
    );
  } catch (error) {
    console.error("[Session][GET] Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
