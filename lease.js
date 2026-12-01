import { PATH_RE, acquire } from '../lib/store.js';

// POST /api/lease { path: "robots/R4", holder: "S-AB12", ttlMs: 4000 } -> { acquired }
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (!PATH_RE.test(String(body.path || ''))) return res.status(400).json({ error: 'bad_path' });
  try {
    const acquired = await acquire(body.path, String(body.holder || 'anon').slice(0, 64), body.ttlMs);
    return res.status(200).json({ acquired });
  } catch (e) {
    return res.status(500).json({ error: 'storage_unavailable' });
  }
}
