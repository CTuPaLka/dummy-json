import { z } from "zod";

export const ApiModel = z.object({
  error: z.nullable(z.string()),
  requestId: z.string(),
  status: z.enum(["success", "fail"]),
  response: z
    .object({
      headers: z.record(z.string(), z.string()).optional(),
    })
    .optional(),
});

declare global {
  type ApiInterface<T> = z.infer<typeof ApiModel> & { data: T };
}
