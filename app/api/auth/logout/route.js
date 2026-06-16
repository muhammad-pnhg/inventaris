import { ok } from "../../../../lib/api-response";
import { clearSessionCookie } from "../../../../lib/session";

export async function POST() {
  await clearSessionCookie();
  return ok({ loggedOut: true });
}
