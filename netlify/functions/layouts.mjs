import { getStore } from "@netlify/blobs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const cleanName = (n) => String(n || "").trim().slice(0, 80);

export default async (req) => {
  const store = getStore({ name: "layouts", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "GET") {
    const name = cleanName(url.searchParams.get("name"));
    if (!name) {
      const { blobs } = await store.list();
      const items = await Promise.all(
        blobs.map(async (b) => {
          const m = await store.getMetadata(b.key);
          return { name: m?.metadata?.name || b.key, savedAt: m?.metadata?.savedAt || "", count: m?.metadata?.count ?? null };
        })
      );
      items.sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
      return json({ layouts: items });
    }
    const data = await store.get(encodeURIComponent(name), { type: "json" });
    if (!data) return json({ error: "Layout não encontrado" }, 404);
    return json({ name, data });
  }

  if (req.method === "POST" || req.method === "DELETE") {
    let body;
    try { body = await req.json(); } catch { return json({ error: "Pedido inválido" }, 400); }
    const expected = process.env.SAVE_CODE;
    if (!expected) return json({ error: "O código de salvamento ainda não foi configurado no Netlify (variável SAVE_CODE)." }, 503);
    if (String(body.code || "") !== expected) return json({ error: "Código incorreto" }, 401);
    const name = cleanName(body.name);
    if (!name) return json({ error: "Dê um nome ao layout" }, 400);
    const key = encodeURIComponent(name);
    if (req.method === "DELETE") { await store.delete(key); return json({ ok: true }); }
    const data = body.data;
    if (!data || !Array.isArray(data.itens)) return json({ error: "Layout sem itens" }, 400);
    const raw = JSON.stringify(data);
    if (raw.length > 2_000_000) return json({ error: "Layout grande demais" }, 413);
    const savedAt = new Date().toISOString();
    await store.set(key, raw, { metadata: { name, savedAt, count: data.itens.length } });
    return json({ ok: true, name, savedAt });
  }

  return json({ error: "Método não suportado" }, 405);
};

export const config = { path: "/api/layouts" };
