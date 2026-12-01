import { getAll, hasRedis } from '../lib/store.js';

// GET /api/state -> every shared document, plus whether the AI photo check is set up.
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  try {
    const docs = await getAll();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ docs, ai: Boolean(process.env.ANTHROPIC_API_KEY), shared: hasRedis });
  } catch (e) {
    return res.status(500).json({ error: 'storage_unavailable' });
  }
}
