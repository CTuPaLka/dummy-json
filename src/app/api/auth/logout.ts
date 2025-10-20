import { NextApiRequest, NextApiResponse } from "next";

import { setCookieHandler } from "./route";

export const POST = async (req: NextApiRequest, res: NextApiResponse) => {
  const access = req.cookies["access"];
  if (access) {
    // TODO: Здесь должна быть логика logout по ручке сервиса
    // await fetch(`${process.env.NEXT_PUBLIC_URL}/auth/logout`, {
    //   method: "POST",
    //   headers: {
    //     Authorization: `Bearer ${access}`,
    //   },
    // }).catch(() => null);
  }

  await setCookieHandler(["access", "refresh"], ["", ""]);
  return res.status(200).json({ message: "success" });
};
