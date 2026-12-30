import { z } from "zod";
import { answersSchema, seedSchema } from "../../../lib/engine";
import { post, inference } from "../../../lib/server";
export function POST(req: Request) {
  return post(
    req,
    z.strictObject({ answers: answersSchema, seed: seedSchema }),
    async ({ answers, seed }) => ({
      result: await inference(answers, seed),
      ai: Boolean(process.env.GEMINI_API_KEY),
    }),
  );
}
