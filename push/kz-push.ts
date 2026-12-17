// Supabase Edge Function "kz-push": sends due task notifications to the phone (works with the app closed).
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const PUBLIC_KEY = 'BALVvX7rfkX5ij1x_h3xSf1dtfDFIZzz8-mbPCcJWnKFaDwQSUUZyHfD3oIFffapTH1uihfzUys9bH3YI_ammfo';

Deno.serve(async () => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  webpush.setVapidDetails('https://sakshamvohra012.github.io/KHATRIZONE/', PUBLIC_KEY, Deno.env.get('VAPID_PRIVATE')!);
  const now = new Date().toISOString();
  const from = new Date(Date.now() - 20 * 60000).toISOString();
  const { data: jobs } = await sb.from('kz_push_jobs').select('*').eq('sent', false).lte('fire_at', now).gte('fire_at', from);
  let sentN = 0;
  for (const j of jobs || []) {
    // mark first, so a slow run can never send the same task twice
    const { data: got } = await sb.from('kz_push_jobs').update({ sent: true }).eq('ns', j.ns).eq('task_id', j.task_id).eq('sent', false).select();
    if (!got || !got.length) continue;
    const { data: subs } = await sb.from('kz_push_subs').select('*').eq('ns', j.ns);
    for (const s of subs || []) {
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ title: j.title, body: j.body, tag: j.task_id }));
        sentN++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await sb.from('kz_push_subs').delete().eq('ns', s.ns).eq('endpoint', s.endpoint);
      }
    }
  }
  return new Response(JSON.stringify({ ok: true, sent: sentN }), { headers: { 'Content-Type': 'application/json' } });
});
