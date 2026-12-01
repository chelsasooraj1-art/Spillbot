// Shared storage for SpillBot.
// Uses Upstash Redis over its REST API when configured (free tier is plenty),
// otherwise falls back to process memory (fine for local testing only).

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const HASH = 'spillbot:docs';

export const hasRedis = Boolean(URL_ && TOKEN);

async function redis(cmd) {
  const res = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const j = await res.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

const mem = globalThis.__spillbotMem || (globalThis.__spillbotMem = { docs: {}, leases: {} });

export const PATH_RE = /^(spills|robots|control|rejects)\/[A-Za-z0-9_\-.]{1,64}$/;

export async function getAll() {
  if (!hasRedis) return { ...mem.docs };
  const flat = (await redis(['HGETALL', HASH])) || [];
  const out = {};
  for (let i = 0; i < flat.length; i += 2) {
    try { out[flat[i]] = JSON.parse(flat[i + 1]); } catch { /* skip bad row */ }
  }
  return out;
}

export async function getDoc(path) {
  if (!hasRedis) return mem.docs[path];
  const v = await redis(['HGET', HASH, path]);
  return v ? JSON.parse(v) : undefined;
}

export async function setDoc(path, data) {
  if (!hasRedis) { mem.docs[path] = data; return; }
  await redis(['HSET', HASH, path, JSON.stringify(data)]);
}

export async function deleteDoc(path) {
  if (!hasRedis) { delete mem.docs[path]; return; }
  await redis(['HDEL', HASH, path]);
}

export async function countDocs() {
  if (!hasRedis) return Object.keys(mem.docs).length;
  return Number(await redis(['HLEN', HASH])) || 0;
}

// Short lease so two employees can't send the same robot at once.
export async function acquire(path, holder, ttlMs) {
  const ttl = Math.min(Math.max(Number(ttlMs) || 4000, 1000), 30000);
  if (!hasRedis) {
    const l = mem.leases[path];
    if (l && l.until > Date.now() && l.holder !== holder) return false;
    mem.leases[path] = { holder, until: Date.now() + ttl };
    return true;
  }
  const r = await redis(['SET', `spillbot:lease:${path}`, String(holder), 'NX', 'PX', String(ttl)]);
  return r === 'OK';
}

export function merge(a, b) {
  for (const k of Object.keys(b)) {
    if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') merge(a[k], b[k]);
    else a[k] = b[k];
  }
  return a;
}
