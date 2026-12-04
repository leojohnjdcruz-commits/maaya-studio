// POST /api/image {prompt, ratio, model} -> premium image via fal.ai (synchronous endpoint).
import { json, underDailyLimit, ALLOWED_IMAGE_MODELS } from '../../lib/util.js';

const SIZES = { '9:16': 'portrait_16_9', '16:9': 'landscape_16_9', '1:1': 'square_hd', '4:5': 'portrait_4_3' };

export async function onRequestPost({ request, env }) {
  if (!env.FAL_KEY) return json({ error: 'Pro images are not enabled on this site yet.' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const prompt = String(body.prompt || '').slice(0, 1500).trim();
  const model = ALLOWED_IMAGE_MODELS.includes(body.model) ? body.model : ALLOWED_IMAGE_MODELS[0];
  if (!prompt) return json({ error: 'Please write a prompt.' }, 400);

  const max = parseInt(env.PRO_IMAGE_DAILY_LIMIT || '20', 10);
  if (!(await underDailyLimit(request, env, 'img', max)))
    return json({ error: `Daily Pro image limit reached (${max}).` }, 429);

  const r = await fetch(`https://fal.run/${model}`, {
    method: 'POST',
    headers: { Authorization: `Key ${env.FAL_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, image_size: SIZES[body.ratio] || 'square_hd', num_images: 1 }),
  });
  const d = await r.json().catch(() => ({}));
  const url = d?.images?.[0]?.url;
  if (!r.ok || !url) return json({ error: d.detail || 'Image failed. Try another prompt.' }, 502);
  return json({ url });
}
