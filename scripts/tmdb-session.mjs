#!/usr/bin/env node
/**
 * Get a TMDB session id for the ratings page, on your own computer.
 *
 * 1. Run:  TMDB_READ_TOKEN=... node scripts/tmdb-session.mjs   (same read token as in Vercel)
 * 2. Open the link it prints, sign in to TMDB and press Approve.
 * 3. Come back and press Enter. Copy the session id it prints into
 *    Vercel > Project > Settings > Environment Variables > TMDB_SESSION_ID, then redeploy.
 *
 * The session lets the site read and change your TMDB ratings, so treat it like a password.
 * Nothing is saved to disk. To revoke it later, delete it with TMDB's DELETE /3/authentication/session.
 */
import readline from "node:readline/promises";

const token = process.env.TMDB_READ_TOKEN;
if (!token) {
  console.error("Set TMDB_READ_TOKEN first (the API Read Access Token from themoviedb.org > Settings > API).");
  process.exit(1);
}
const api = async (path, init = {}) => {
  const res = await fetch(`https://api.themoviedb.org/3${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json;charset=utf-8" },
  });
  const json = await res.json();
  if (!res.ok || json.success === false) throw new Error(`${path}: ${JSON.stringify(json)}`);
  return json;
};

const { request_token } = await api("/authentication/token/new");
console.log(`\nOpen this link, sign in to TMDB and press Approve:\n\n  https://www.themoviedb.org/authenticate/${request_token}\n`);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
await rl.question("Press Enter once you've approved it... ");
rl.close();

const { session_id } = await api("/authentication/session/new", { method: "POST", body: JSON.stringify({ request_token }) });
const account = await api(`/account?session_id=${session_id}`);
console.log(`\nSession for TMDB user "${account.username}":\n\n  TMDB_SESSION_ID=${session_id}\n`);
