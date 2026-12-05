// adminVerify — checks the admin Gmail + code against the stored hash.
import { isAdmin } from "../shared/db.js";
import { withJson, reqStr } from "../shared/http.js";

export const handler = withJson(async (args) => {
  const email = reqStr(args.email, 200, "email");
  const code = reqStr(args.code, 100, "code");
  return { ok: await isAdmin(email, code) };
});
