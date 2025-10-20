import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import jwtDecoderHelper from "@/shared/utils/jwt.utils";

// Обновленная функция setCookieHandler для ручной установки заголовков
export async function setCookieHandler(
  name: string | string[],
  value: string | string[],
  exp?: string | string[]
): Promise<void> {
  const cookieStore = await cookies();
  if (Array.isArray(name) && Array.isArray(value)) {
    const expiresArray = Array.isArray(exp)
      ? exp.map((e) => (e ? new Date(e) : new Date("Thu, 01 Jan 1970 00:00:00 GMT")))
      : [exp ? new Date(exp) : new Date("Thu, 01 Jan 1970 00:00:00 GMT")];
    for (const [i, n] of name.entries()) {
      cookieStore.set(n, value[i], {
        httpOnly: true,
        sameSite: "lax" as const,
        secure: true,
        expires: expiresArray[i],
        path: "/",
      });
    }
  } else {
    cookieStore.set(name as string, value as string, {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: true,
      expires: exp ? new Date(exp) : new Date("Thu, 01 Jan 1970 00:00:00 GMT"),
      path: "/",
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    console.log("[Session][POST] Headers:", req.headers);

    // Читаем тело один раз и сохраняем результат
    let body;
    const text = await req.text();
    try {
      body = text ? JSON.parse(text) : {};
      console.log("[Session][POST] Parsed Body:", body);
    } catch (e) {
      console.error("[Session][POST] Invalid JSON body:", e);
      return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
    }

    const { refresh, access } = body;
    if (!body || !refresh || !access) {
      console.log("[Session][POST] Missing required fields:", { refresh, access });
      return NextResponse.json({ message: "Not valid body" }, { status: 400 });
    }

    // Проверка токенов (опционально)
    const refreshJWT = jwtDecoderHelper.decodedJWT(refresh);
    const accessJWT = jwtDecoderHelper.decodedJWT(access);
    if (refreshJWT.isExpired || accessJWT.isExpired) {
      console.log("[Session][POST] Tokens expired:", { refreshJWT, accessJWT });
      return NextResponse.json({ message: "Tokens expired" }, { status: 401 });
    }

    const { accessExp, refreshExp } = jwtDecoderHelper.getExpiredTime();

    await setCookieHandler(
      ["access", "refresh"],
      [access, refresh],
      [accessExp.toUTCString(), refreshExp.toUTCString()]
    );
    return NextResponse.json({ message: "success" }, { status: 200 });
  } catch (error) {
    console.error("[Session][POST] Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    console.log("[Session][DELETE] Headers:", req.headers);
    await setCookieHandler(["access", "refresh"], ["", ""]);
    return NextResponse.json({ message: "success" }, { status: 200 });
  } catch (error) {
    console.error("[Session][DELETE] Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
