import fs from "node:fs";
import path from "node:path";

/**
 * Stockage des cartes cadeaux.
 *  - Production : Redis par API REST (Upstash, ou Vercel KV). Variables UPSTASH_REDIS_REST_URL et UPSTASH_REDIS_REST_TOKEN
 *    (ou KV_REST_API_URL et KV_REST_API_TOKEN).
 *  - Développement : simple fichier .data/store.json, activé automatiquement hors production.
 */
export interface Store {
  get(k: string): Promise<string | null>;
  set(k: string, v: string, o?: { nx?: boolean }): Promise<boolean>;
  incrby(k: string, n: number): Promise<number>;
  zadd(k: string, score: number, member: string): Promise<void>;
  zrangebyscore(k: string, max: number): Promise<string[]>;
  zrem(k: string, member: string): Promise<void>;
  rpush(k: string, v: string): Promise<void>;
  lrange(k: string): Promise<string[]>;
}

const url = () => process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = () => process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

export function storeKind(): "redis" | "fichier" | null {
  if (url() && token()) return "redis";
  if (process.env.GIFT_STORE === "fichier" || process.env.NODE_ENV !== "production") return "fichier";
  return null;
}

function redis(): Store {
  async function cmd(args: (string | number)[]): Promise<any> {
    const r = await fetch(url()!, { method: "POST", headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" }, body: JSON.stringify(args), cache: "no-store" });
    const j: { result?: unknown; error?: string } = await r.json();
    if (!r.ok || j.error) throw new Error(`Redis : ${j.error ?? r.status}`);
    return j.result;
  }
  return {
    get: async (k) => ((await cmd(["GET", k])) as string | null) ?? null,
    set: async (k, v, o) => (await cmd(["SET", k, v, ...(o?.nx ? ["NX"] : [])])) === "OK",
    incrby: async (k, n) => Number(await cmd(["INCRBY", k, n])),
    zadd: async (k, s, m) => void (await cmd(["ZADD", k, s, m])),
    zrangebyscore: async (k, max) => ((await cmd(["ZRANGEBYSCORE", k, "-inf", max])) as string[]) ?? [],
    zrem: async (k, m) => void (await cmd(["ZREM", k, m])),
    rpush: async (k, v) => void (await cmd(["RPUSH", k, v])),
    lrange: async (k) => ((await cmd(["LRANGE", k, 0, -1])) as string[]) ?? [],
  };
}

type Data = { kv: Record<string, string>; z: Record<string, { m: string; s: number }[]>; l: Record<string, string[]> };
function fichier(): Store {
  const FILE = path.join(process.cwd(), ".data", "store.json");
  const load = (): Data => {
    try {
      return JSON.parse(fs.readFileSync(FILE, "utf8"));
    } catch {
      return { kv: {}, z: {}, l: {} };
    }
  };
  const save = (d: Data) => {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(d));
  };
  return {
    get: async (k) => load().kv[k] ?? null,
    set: async (k, v, o) => {
      const d = load();
      if (o?.nx && k in d.kv) return false;
      d.kv[k] = v;
      save(d);
      return true;
    },
    incrby: async (k, n) => {
      const d = load();
      const nv = Number(d.kv[k] ?? 0) + n;
      d.kv[k] = String(nv);
      save(d);
      return nv;
    },
    zadd: async (k, s, m) => {
      const d = load();
      d.z[k] = [...(d.z[k] ?? []).filter((x) => x.m !== m), { m, s }];
      save(d);
    },
    zrangebyscore: async (k, max) => (load().z[k] ?? []).filter((x) => x.s <= max).sort((a, b) => a.s - b.s).map((x) => x.m),
    zrem: async (k, m) => {
      const d = load();
      d.z[k] = (d.z[k] ?? []).filter((x) => x.m !== m);
      save(d);
    },
    rpush: async (k, v) => {
      const d = load();
      d.l[k] = [...(d.l[k] ?? []), v];
      save(d);
    },
    lrange: async (k) => load().l[k] ?? [],
  };
}

export function getStore(): Store {
  const kind = storeKind();
  if (!kind) throw new Error("Stockage non configuré (UPSTASH_REDIS_REST_URL et UPSTASH_REDIS_REST_TOKEN)");
  return kind === "redis" ? redis() : fichier();
}
