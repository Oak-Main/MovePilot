// functions/api/vault/alerts/[id].js  →  DELETE /api/vault/alerts/:id
// Removes one saved reminder, phone number included. Needs a signed-in account but not the
// Project Pass: removing your own data is never locked. Scoped to the caller's user id, so
// another user's reminder resolves to 404 (not 403) and ownership is never disclosed.

import { ok, HttpError } from '../../../lib/respond.js';
import { requireUser } from '../../../lib/auth.js';
import { getDb } from '../../../lib/db.js';

export async function onRequestDelete({ request, env, params }) {
  const { user } = await requireUser(request, env); // 401 gate
  const result = await getDb(env)
    .prepare(`DELETE FROM alerts WHERE id = ? AND user_id = ?`)
    .bind(params.id, user.id)
    .run();
  if (!result.meta.changes) throw new HttpError('NOT_FOUND', 'Reminder not found.');
  return ok({ deleted: true }, 200);
}
