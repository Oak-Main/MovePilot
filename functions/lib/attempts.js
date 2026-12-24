// functions/lib/attempts.js
// Limits how often one caller can try to sign in or create an account. Counts live in D1
// (auth_attempts) because KV answers from a cache for up to a minute, which would let a fast
// script through. Keys are HMACs, so the table holds no IP address or email.

import { hashToken } from './auth.js';
import { getDb } from './db.js';
import { HttpError } from './respond.js';

const DAY = 86400;

/** Attempts allowed per window, by kind of request. */
export const ATTEMPT_LIMITS = Object.freeze({
  login: { max: 10, windowSeconds: 15 * 60 }, // one caller, one email
  login_caller: { max: 50, windowSeconds: 15 * 60 }, // one caller, any email
  register: { max: 10, windowSeconds: 60 * 60 }, // one caller
});

/**
 * Count one attempt and refuse it when the caller is over the limit.
 * @param {Request} request @param {object} env
 * @param {keyof ATTEMPT_LIMITS} kind
 * @param {string} [subject] what is being tried, such as the email
 * @throws {HttpError} 429 RATE_LIMITED
 */
export async function countAttempt(request, env, kind, subject = '') {
  const { max, windowSeconds } = ATTEMPT_LIMITS[kind];
  const caller = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = await hashToken(`${kind}|${caller}|${subject}`, env);
  const seconds = Math.floor(Date.now() / 1000);
  const windowStart = seconds - (seconds % windowSeconds);
  const db = getDb(env);

  const row = await db
    .prepare(
      `INSERT INTO auth_attempts (key, window_start, attempts) VALUES (?, ?, 1)
       ON CONFLICT(key) DO UPDATE SET
         attempts = CASE WHEN window_start = excluded.window_start THEN attempts + 1 ELSE 1 END,
         window_start = excluded.window_start
       RETURNING attempts`
    )
    .bind(key, windowStart)
    .first();

  if (row.attempts === 1) {
    await db.prepare(`DELETE FROM auth_attempts WHERE window_start < ?`).bind(seconds - DAY).run();
  }
  if (row.attempts > max) {
    const minutes = Math.ceil((windowStart + windowSeconds - seconds) / 60);
    throw new HttpError(
      'RATE_LIMITED',
      `Too many tries. Please wait ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} and try again.`
    );
  }
}
