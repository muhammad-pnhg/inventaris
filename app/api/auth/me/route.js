import { fail, ok } from "../../../../lib/api-response";
import { getSessionUser } from "../../../../lib/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail("Belum login.", 401);
  return ok(user);
}
