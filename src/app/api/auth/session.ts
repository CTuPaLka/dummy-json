import { setCookieHandler } from ".";

import { NextApiRequest, NextApiResponse } from "next";

import jwtDecoderHelper from "~/shared/lib/utils/jwt.utils";
import { ApiInterface } from "~/shared/model/interfaces/api.interface";
import { ReturnedTokensI } from "~/shared/model/interfaces/token.interface";

const API_URL = process.env.NEXT_PUBLIC_API;

const checkAccess = async (access: string) => {
  return await fetch(`${API_URL}/auth/tokens/access`, {
    headers: {
      Authorization: `Bearer ${access}`,
    },
  }).then((res) => {
    if (res.ok) return true;
    return false;
  });
};

const checkRefresh = async (refresh: string) => {
  return await fetch(`${API_URL}/auth/tokens/refresh`, {
    headers: {
      method: "GET",
      Authorization: `Bearer ${refresh}`,
    },
  }).then((res) => {
    if (res.ok) return true;
    return false;
  });
};

const checkTokens = async (access: string, refresh: string) => {
  return await Promise.allSettled([checkRefresh(refresh), checkAccess(access)]).then(
    ([refreshCheckStatus, accessCheckStatus]) => {
      console.log("[Session][checkTokens] checkRefresh: ", refreshCheckStatus);
      console.log("[Session][checkTokens] checkAccess: ", accessCheckStatus);
      return {
        access:
          accessCheckStatus.status === "fulfilled" && accessCheckStatus.value
            ? access
            : null,
        refresh:
          refreshCheckStatus.status === "fulfilled" && refreshCheckStatus.value
            ? refresh
            : null,
      };
    }
  );
};
const refreshTokenHandler = async (refresh: string) => {
  try {
    return await fetch(`${API_URL}/auth/tokens/access`, {
      method: "POST",
      body: JSON.stringify({}),
      headers: {
        Authorization: `Bearer ${refresh}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw res;
        }
        return res.json();
      })
      .then((res) => (res as ApiInterface<ReturnedTokensI>).data);
  } catch (error) {
    return { access_token: null, refresh_token: null };
  }
};

const post = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    const cookieAccess = req.cookies["access"] ?? "";
    const cookieRefresh = req.cookies["refresh"] ?? "";
    const body = req.body ? JSON.parse(req.body) : null;
    const type = body && "type" in body ? body.type : null;

    const { access, refresh } = await checkTokens(cookieAccess, cookieRefresh);

    console.log("[Session][POST] access: ", access);
    console.log("[Session][POST] refresh: ", refresh);

    const { accessExp, refreshExp } = jwtDecoderHelper.getExpiredTime();

    if (!refresh || (!refresh && !access)) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!refresh) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!access) {
      const tokens = await refreshTokenHandler(refresh);
      if (tokens.access_token && tokens.access_token !== "" && refresh !== "") {
        setCookieHandler(
          res,
          ["access", "refresh"],
          [tokens.access_token, refresh],
          [accessExp.toUTCString(), refreshExp.toUTCString()]
        );
        return res.status(200).json({ access: tokens.access_token, refresh: refresh });
      }
      return res.status(401).json({ message: "Unauthorized" });
    }

    setCookieHandler(
      res,
      ["access", "refresh"],
      [access, refresh],
      [accessExp.toUTCString(), refreshExp.toUTCString()]
    );
    return res.status(200).json({ access, refresh });
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
};

/**
 * Проверяет токены на валидность
 */
const get = async (req: NextApiRequest, res: NextApiResponse) => {
  const access = req.cookies["access"];
  const refresh = req.cookies["refresh"];

  if (!access || !refresh) {
    console.log("[Session][GET] No access or refresh token");
    return res.status(401).json({ message: "Unauthorized" });
  }

  const tokens = await checkTokens(access, refresh);

  if (!tokens.access && !tokens.refresh) {
    console.log("[Session][GET] No tokens");
    return res.status(401).json({ message: "Unauthorized" });
  }

  return res.status(200).json({ access: tokens.access, refresh: tokens.refresh });
};

const router = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === "POST") {
    return post(req, res);
  }
  if (req.method === "GET") {
    return get(req, res);
  }

  res.status(405).send("Method not allowed");
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  return await router(req, res);
}
