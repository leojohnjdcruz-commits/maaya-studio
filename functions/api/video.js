// POST /api/video {prompt, ratio, model} -> starts a fal.ai queue job, returns an opaque job id.
import { json, underDailyLimit, ALLOWED_VIDEO_MODELS } from '../../lib/util.js';

export async function onRequestPost({ request, env }) {
  if (!env.FAL_KEY) return json({ error: 'Video is not enabled on this site yet.' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const prompt = String(body.prompt || '').slice(0, 1500).trim();
  const model = ALLOWED_VIDEO_MODELS.includes(body.model) ? body.model : ALLOWED_VIDEO_MODELS[0];
  const ratio = ['9:16', '16:9', '1:1'].includes(body.ratio) ? body.ratio : '9:16';
  if (!prompt) return json({ error: 'Please write a prompt.' }, 400);

  const max = parseInt(env.VIDEO_DAILY_LIMIT || '3', 10);
  if (!(await underDailyLimit(request, env, 'video', max)))
    return json({ error: `Daily video limit reached (${max}). Come back tomorrow or go Pro.` }, 429);

  const r = await fetch(`https://queue.fal.run/${model}`, {
    method: 'POST',
    headers: { Authorization: `Key ${env.FAL_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, aspect_ratio: ratio }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.status_url || !d.response_url)
    return json({ error: d.detail || 'The video service rejected the request.' }, 502);

  // Hand the browser an opaque id instead of fal URLs.
  const id = btoa(JSON.stringify({ s: d.status_url, r: d.response_url }));
  return json({ id });
}
