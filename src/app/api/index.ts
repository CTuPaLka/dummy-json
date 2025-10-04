import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Обработчик маршрута API для получения и возврата содержимого указанного URL.
 *
 * Этот обработчик поддерживает CORS с любым источником и позволяет методы GET и OPTIONS.
 *
 * @param req - Входящий объект запроса API Next.js.
 * @param res - Исходящий объект ответа API Next.js.
 *
 * @remarks
 * - Если метод запроса OPTIONS, он отвечает статусом 200 и завершает запрос.
 * - Если параметр запроса `url` отсутствует или не является строкой, он отвечает статусом 400 и сообщением об ошибке.
 * - Если параметр запроса `url` предоставлен, он получает содержимое с URL и возвращает его в виде буфера.
 * - Если возникает ошибка во время операции получения, он отвечает статусом 500 и сообщением об ошибке.
 *
 * @description Нужен этот обработчик для того, чтобы скачивать файлы с s3 для которого невозможно настроить политики CORS.
 * @returns void
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { url } = req.query;
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Missing URL" });
  }

  try {
    const result = await fetch(url);
    const data = await result.arrayBuffer();
    res.status(200).send(Buffer.from(data));
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}
