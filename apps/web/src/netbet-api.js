// Shared state for the NetBet timeline page (netbet.stakeholders.cc/api/*).
// No login: anyone with the address can read and change it. Every change is
// written to a history table so it can be undone from the page.
//
// D1 tables (database "netbet-timeline", binding NETBET_DB):
//   state(k TEXT PRIMARY KEY, v TEXT NOT NULL, updated_at INTEGER NOT NULL)
//   history(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, k TEXT NOT NULL, old TEXT, new TEXT, who TEXT)

const HOST = "netbet.stakeholders.cc";
const PARTIES = ["Digitain", "Netbet"];
const WHO = ["Digitain", "Netbet", "Both"]; // responsible on sub-items; "" means not set
const KEY = /^(a|s|t):[A-Za-z0-9_-]{1,64}$/;
const ROW = /^[a-z0-9]{1,20}$/;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const MAX_ADDED = 2000;
const KEEP_HISTORY = 5000;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
const fail = (status, error) => json({ error }, status);

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Only known fields, with limits. Returns null when the value is not acceptable.
const STATUSES = ["Not started", "In progress", "Pending", "Done"]; // sub-item work status
const PRIORITIES = ["Critical", "High", "Medium", "Low"]; // sub-item priority; "" means not set
const TYPES = ["Action", "Requirement", "Decision"]; // sub-item type; "" means not set

function clean(key, v) {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const out = {};
  if (v.party !== undefined) { if (!(key.startsWith("s:") ? [...WHO, ""] : PARTIES).includes(v.party)) return null; out.party = v.party; }
  if (v.name !== undefined) out.name = str(v.name, 60);
  if (v.done !== undefined) out.done = v.done === true;
  // a: keys are edits on plan items; label keeps the item's text so an edit stays readable
  // if a later version of the page drops the item.
  if (key.startsWith("a:")) { if (v.label !== undefined) out.label = str(v.label, 300); return out; }
  // t: keys are team members: party, name, role
  if (key.startsWith("t:")) {
    if (!out.party || !out.name) return null;
    return { party: out.party, name: out.name, role: str(v.role, 120), deleted: v.deleted === true, at: Number.isFinite(v.at) ? Math.floor(v.at) : Date.now() };
  }
  // added item
  if (!ROW.test(v.row || "")) return null;
  out.row = v.row;
  out.parent = v.parent == null || v.parent === "" ? null : String(v.parent);
  if (out.parent !== null && !/^[A-Za-z0-9_-]{1,64}$/.test(out.parent)) return null;
  out.text = str(v.text, 300);
  if (!out.text) return null;
  out.due = typeof v.due === "string" && ISO.test(v.due) ? v.due : "";
  out.deleted = v.deleted === true;
  out.pri = PRIORITIES.includes(v.pri) ? v.pri : "";
  out.ty = TYPES.includes(v.ty) ? v.ty : "";
  // work status; "Done" always matches the done tick
  out.st = out.done ? "Done" : (STATUSES.includes(v.st) && v.st !== "Done" ? v.st : "Not started");
  // ids of other sub-items this one depends on
  out.dep = Array.isArray(v.dep) ? [...new Set(v.dep.filter((x) => typeof x === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(x)))].slice(0, 50) : [];
  // related tasks: links (or short notes) to tasks kept elsewhere, such as Jira
  out.rel = Array.isArray(v.rel) ? [...new Set(v.rel.filter((x) => typeof x === "string").map((x) => x.trim().slice(0, 500)).filter(Boolean))].slice(0, 20) : [];
  out.at = Number.isFinite(v.at) ? Math.floor(v.at) : Date.now();
  if (out.party === undefined) out.party = "Digitain";
  return out;
}

async function put(db, key, value, who) {
  const old = await db.prepare("SELECT v FROM state WHERE k = ?").bind(key).first();
  const now = Date.now();
  const next = value === null ? null : JSON.stringify(value);
  const stmts = [];
  if (next === null) stmts.push(db.prepare("DELETE FROM state WHERE k = ?").bind(key));
  else stmts.push(db.prepare("INSERT INTO state (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at").bind(key, next, now));
  stmts.push(db.prepare("INSERT INTO history (at, k, old, new, who) VALUES (?, ?, ?, ?, ?)").bind(now, key, old ? old.v : null, next, str(who, 40) || null));
  await db.batch(stmts);
  return { k: key, v: value, u: now };
}

export async function handleNetbetApi(request, env) {
  const url = new URL(request.url);
  const db = env.NETBET_DB;
  if (!db) return fail(503, "storage is not connected");
  const path = url.pathname.replace(/^\/api/, "");

  if (request.method !== "GET") {
    // Cross-site forms and scripts can't write here; this is not a login.
    const origin = request.headers.get("Origin");
    let originHost = null;
    try { originHost = origin ? new URL(origin).host : null; } catch { originHost = "invalid"; }
    if (origin && originHost !== HOST) return fail(403, "wrong origin");
    if (!(request.headers.get("Content-Type") || "").includes("application/json")) return fail(415, "send JSON");
    if (Number(request.headers.get("Content-Length") || 0) > 4096) return fail(413, "too large");
  }

  try {
    if (request.method === "GET" && path === "/state") {
      const { results } = await db.prepare("SELECT k, v, updated_at AS u FROM state").all();
      return json({ items: results.map((r) => ({ k: r.k, v: JSON.parse(r.v), u: r.u })), now: Date.now() });
    }

    if (request.method === "GET" && path === "/history") {
      const limit = Math.min(200, Math.max(1, parseInt(url.searchParams.get("limit") || "40", 10) || 40));
      const { results } = await db.prepare("SELECT id, at, k, old, new, who FROM history ORDER BY id DESC LIMIT ?").bind(limit).all();
      return json({ items: results });
    }

    if (request.method === "PUT" && path.startsWith("/state/")) {
      const key = decodeURIComponent(path.slice(7));
      if (!KEY.test(key)) return fail(400, "bad key");
      const body = await request.json().catch(() => null);
      const value = clean(key, body && body.v);
      if (!value) return fail(400, "bad value");
      if (key.startsWith("s:")) {
        const exists = await db.prepare("SELECT 1 FROM state WHERE k = ?").bind(key).first();
        if (!exists) {
          const n = await db.prepare("SELECT COUNT(*) AS n FROM state WHERE k LIKE 's:%'").first();
          if (n && n.n >= MAX_ADDED) return fail(429, "too many added items");
        }
      }
      const saved = await put(db, key, value, body.by);
      if (saved.u % 50 === 0) await db.prepare("DELETE FROM history WHERE id <= (SELECT MAX(id) FROM history) - ?").bind(KEEP_HISTORY).run();
      return json(saved);
    }

    if (request.method === "POST" && path === "/undo") {
      const body = await request.json().catch(() => null);
      const id = body && Number.isInteger(body.id) ? body.id : null;
      if (id === null) return fail(400, "bad id");
      const h = await db.prepare("SELECT k, old FROM history WHERE id = ?").bind(id).first();
      if (!h) return fail(404, "change not found");
      const saved = await put(db, h.k, h.old === null ? null : JSON.parse(h.old), body.by);
      return json(saved);
    }

    return fail(404, "not found");
  } catch (e) {
    return fail(500, "server error");
  }
}
