import handler from "vinext/server/fetch-handler";
export default {
  async fetch(req: any, env: any, ctx: any) {
    if (new URL(req.url).pathname != "/desk")
      return handler.fetch(req, env, ctx);
    const db = env.DB;
    if (req.method === "GET")
      return Response.json(
        (await db.prepare("SELECT * FROM desk WHERE id=1").first()) || {
          version: 0,
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    if (
      req.method !== "POST" ||
      req.headers.get("content-type") !== "application/json"
    )
      return new Response(null, { status: 400 });
    let { version, payload } = await req.json();
    let result = await db
      .prepare(
        "INSERT INTO desk VALUES (1,?,?) ON CONFLICT(id) DO UPDATE SET version=excluded.version,payload=excluded.payload WHERE desk.version=?",
      )
      .bind(version + 1, payload, version)
      .run();
    return Response.json({ ok: !!result.meta.changes });
  },
};
