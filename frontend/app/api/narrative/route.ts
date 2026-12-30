import { briefSchema } from "../../../lib/story";
import { post, generate } from "../../../lib/server";
export function POST(req: Request) {
  return post(req, briefSchema, generate);
}
