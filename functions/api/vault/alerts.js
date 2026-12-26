// functions/api/vault/alerts.js  →  GET/POST /api/vault/alerts
// SPEC §3 feature 16, §5 (Vault). New reminders are switched off because the site sends no
// text messages: POST refuses before the body is read, so no phone number is taken. Reminders
// saved earlier stay in the `alerts` table until their owner deletes them (./alerts/[id].js).
// The companion Worker's 15-minute cron still reads that table and sends nothing unless
// SMS_PROVIDER_KEY is set.

import { ok, HttpError } from '../../lib/respond.js';
import { requireUser } from '../../lib/auth.js';
import { getDb } from '../../lib/db.js';

export async function onRequestPost() {
  throw new HttpError('FORBIDDEN', 'New reminders are turned off. MovePilot does not send text messages.');
}

// Lists the signed-in user's own saved reminders. No Project Pass needed, so anyone with a
// saved reminder can reach it to delete it. The phone number is never returned.
export async function onRequestGet({ request, env }) {
  const { user } = await requireUser(request, env); // 401 gate
  const rows = await getDb(env)
    .prepare(
      `SELECT id, timeline_id, task_title, send_at, status, created_at
         FROM alerts WHERE user_id = ? ORDER BY send_at ASC`
    )
    .bind(user.id)
    .all();
  return ok({ alerts: rows.results || [] });
}
