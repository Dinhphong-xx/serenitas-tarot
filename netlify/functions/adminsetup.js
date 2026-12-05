// adminSetup — first-time admin setup (owner Gmail + code).
// Stores only the SHA-256 hash of the code, never the code itself.
// Fails with {ok:false, error:'already-configured'} when a row already exists.
import { getDb, hashCode } from "../shared/db.js";
import { withJson, reqStr } from "../shared/http.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const handler = withJson(async (args) => {
  const email = reqStr(args.email, 200, "email").toLowerCase();
  if (!EMAIL_RE.test(email)) throw new Error("invalid-email");
  const code = reqStr(args.code, 100, "code");
  if (code.length < 6) throw new Error("invalid-code");

  const db = getDb();
  const existing = await db.execute("SELECT COUNT(*) AS n FROM admin_config");
  if (Number(existing.rows[0]?.n ?? 0) > 0)
    return { ok: false, error: "already-configured" };
  await db.execute({
    sql: "INSERT INTO admin_config (id, owner_email, code_hash, created_at) VALUES (1, ?, ?, ?)",
    args: [email, hashCode(code), Date.now()],
  });
  return { ok: true };
});
