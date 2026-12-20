#!/usr/bin/env node
/**
 * Get a new Spotify refresh token for the site, on your own computer.
 *
 * 1. In the Spotify Developer Dashboard, open your app > Settings and add this
 *    Redirect URI: http://127.0.0.1:8888/callback  (Spotify no longer accepts "localhost").
 * 2. Run:  SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... node scripts/spotify-refresh-token.mjs
 * 3. Open the link it prints, approve, and copy the refresh token it prints into
 *    Vercel > Project > Settings > Environment Variables > SPOTIFY_REFRESH_TOKEN, then redeploy.
 *
 * Nothing is saved to disk. The token is printed once in your terminal only.
 */
import http from "node:http";
import crypto from "node:crypto";

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET first (same values as in Vercel).");
  process.exit(1);
}

const redirectUri = "http://127.0.0.1:8888/callback";
const scopes = ["user-top-read", "user-read-currently-playing", "user-read-recently-played"].join(" ");
const state = crypto.randomBytes(12).toString("hex");
const authUrl =
  "https://accounts.spotify.com/authorize?" +
  new URLSearchParams({ client_id: clientId, response_type: "code", redirect_uri: redirectUri, scope: scopes, state, show_dialog: "true" });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", redirectUri);
  if (url.pathname !== "/callback") return res.writeHead(404).end();
  if (url.searchParams.get("state") !== state) return res.writeHead(400).end("State mismatch, try again.");
  const code = url.searchParams.get("code");
  if (!code) return res.writeHead(400).end(`Spotify said: ${url.searchParams.get("error") ?? "no code"}`);

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri }),
  });
  const data = await tokenRes.json();
  if (!tokenRes.ok || !data.refresh_token) {
    res.writeHead(500).end("Token exchange failed, see the terminal.");
    console.error("Token exchange failed:", tokenRes.status, data.error_description ?? data.error ?? "");
  } else {
    res.writeHead(200, { "Content-Type": "text/plain" }).end("Done. Copy the refresh token from your terminal. You can close this tab.");
    console.log("\nSPOTIFY_REFRESH_TOKEN (paste into Vercel, all environments):\n");
    console.log(data.refresh_token + "\n");
  }
  server.close();
});

server.listen(8888, "127.0.0.1", () => {
  console.log("Open this link, sign in to Spotify and approve:\n");
  console.log(authUrl + "\n");
});
