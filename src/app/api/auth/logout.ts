import { setCookieHandler } from ".";

import { NextApiRequest, NextApiResponse } from "next";

const post = async (req: NextApiRequest, res: NextApiResponse) => {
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

  setCookieHandler(res, ["access", "refresh"], ["", ""]);
  return res.status(200).json({ message: "success" });
};

const router = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === "POST") {
    return post(req, res);
  }

  res.status(405).send("Method not allowed");
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  return await router(req, res);
}
