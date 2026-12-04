// Shared helpers for the Pages Functions.
export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

// Optional per-visitor daily limit. Works only if you bind a KV namespace called LIMITS
// (Cloudflare dashboard > your Pages project > Settings > Bindings). Without it, no limit is applied.
export async function underDailyLimit(request, env, kind, max) {
  if (!env.LIMITS) return true;
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const day = new Date().toISOString().slice(0, 10);
  const key = `${kind}:${day}:${ip}`;
  const used = parseInt((await env.LIMITS.get(key)) || '0', 10);
  if (used >= max) return false;
  await env.LIMITS.put(key, String(used + 1), { expirationTtl: 60 * 60 * 26 });
  return true;
}

export const ALLOWED_VIDEO_MODELS = [
  'fal-ai/ltx-2.5/text-to-video/fast',
  'fal-ai/wan-25-preview/text-to-video',
  'fal-ai/kandinsky5/text-to-video',
];
export const ALLOWED_IMAGE_MODELS = ['fal-ai/flux/schnell', 'fal-ai/flux/dev'];
