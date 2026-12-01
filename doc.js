import { PATH_RE, getDoc, setDoc, deleteDoc, countDocs, merge } from '../lib/store.js';

const MAX_DOC_BYTES = 200_000; // a report with its small photo is ~40-60 KB
const MAX_DOCS = 3000;

// POST /api/doc  { op: "set" | "update" | "delete", path: "spills/S-AB12", data: {...} }
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const { op, path, data } = body;
  if (!PATH_RE.test(String(path || ''))) return res.status(400).json({ error: 'bad_path' });
  try {
    if (op === 'delete') { await deleteDoc(path); return res.status(200).json({ ok: true }); }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({ error: 'bad_data' });
    if (JSON.stringify(data).length > MAX_DOC_BYTES) return res.status(413).json({ error: 'too_large' });
    if (op === 'set') {
      const existing = await getDoc(path);
      if (!existing && (await countDocs()) >= MAX_DOCS) return res.status(507).json({ error: 'store_full' });
      await setDoc(path, data);
      return res.status(200).json({ ok: true });
    }
    if (op === 'update') {
      const existing = await getDoc(path);
      if (!existing) return res.status(404).json({ error: 'not_found' });
      await setDoc(path, merge(existing, data));
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: 'bad_op' });
  } catch (e) {
    return res.status(500).json({ error: 'storage_unavailable' });
  }
}
