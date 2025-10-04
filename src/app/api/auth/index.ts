import type { NextApiRequest, NextApiResponse } from "next";

import jwtDecoderHelper from "@/shared/utils/jwt.utils";

export function setCookieHandler(
  res: NextApiResponse,
  name: string | string[],
  value: string | string[],
  exp?: string | string[]
): void {
  if (Array.isArray(name) && Array.isArray(value)) {
    res.setHeader(
      "Set-Cookie",
      name.map(
        (n, i) =>
          `${n}=${value[i]}; HttpOnly; SameSite=Lax; Secure; expires=${exp ? (Array.isArray(exp) ? exp[i] : exp) : "Thu, 01 Jan 1970 00:00:00 GMT"}; path=/`
      )
    );
    return;
  }

  res.setHeader(
    "Set-Cookie",
    `${name}=${value}; HttpOnly; SameSite=Lax; Secure; expires=${exp ?? "Thu, 01 Jan 1970 00:00:00 GMT"}; path=/`
  );
}

const setTokens = (req: NextApiRequest, res: NextApiResponse) => {
  const { body } = req;
  const { refresh, access } = body;
  if (
    !body ||
    // !refresh ||
    !access
  ) {
    res.status(400).json({ message: "Not valid body" });
    return;
  }

  const { accessExp, refreshExp } = jwtDecoderHelper.getExpiredTime();

  setCookieHandler(
    res,
    ["access", "refresh"],
    [access, refresh],
    [accessExp.toUTCString(), refreshExp.toUTCString()]
  );
  return res.status(200).json({ message: "success" });
};

const deleteToken = (req: NextApiRequest, res: NextApiResponse) => {
  setCookieHandler(res, ["access", "refresh"], ["", ""]);
  return res.status(200).json({ message: "success" });
};

const router = (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === "POST") {
    return setTokens(req, res);
  }

  if (req.method === "DELETE") {
    return deleteToken(req, res);
  }

  res.status(405).send("Method not allowed");
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  return router(req, res);
}
