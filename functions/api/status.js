// GET /api/status?id=... -> {status, url?}
import { json } from '../../lib/util.js';

const isFal = (u) => { try { return new URL(u).hostname === 'queue.fal.run'; } catch { return false; } };

export async function onRequestGet({ request, env }) {
  if (!env.FAL_KEY) return json({ error: 'Video is not enabled.' }, 503);
  let job;
  try { job = JSON.parse(atob(new URL(request.url).searchParams.get('id') || '')); }
  catch { return json({ error: 'Unknown job' }, 400); }
  if (!isFal(job.s) || !isFal(job.r)) return json({ error: 'Unknown job' }, 400); // never proxy other hosts

  const auth = { Authorization: `Key ${env.FAL_KEY}` };
  const st = await (await fetch(job.s, { headers: auth })).json().catch(() => ({}));
  if (st.status !== 'COMPLETED') return json({ status: st.status || 'IN_PROGRESS' });

  // fal reports failures as COMPLETED too, so read the result to see whether it worked.
  const res = await fetch(job.r, { headers: auth });
  const out = await res.json().catch(() => ({}));
  const url = out?.video?.url || out?.videos?.[0]?.url;
  if (!res.ok || !url) return json({ status: 'COMPLETED', error: out?.detail?.[0]?.msg || out?.detail || 'Video failed. Try another prompt.' });
  return json({ status: 'COMPLETED', url });
}
