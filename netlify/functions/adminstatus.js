// adminStatus — whether the admin gate has been set up (admin_config row exists).
import { getDb } from "../shared/db.js";
import { withJson } from "../shared/http.js";

export const handler = withJson(async () => {
  const db = getDb();
  const res = await db.execute("SELECT COUNT(*) AS n FROM admin_config");
  return { configured: Number(res.rows[0]?.n ?? 0) > 0 };
});
