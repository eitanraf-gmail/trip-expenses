// Authentication for every /api/* request: WHO is calling (a verified email).
// Authorization (which pot they may see) is done per pot in pots/[pot]/_middleware.js.
//
// Cloudflare Access sits in front of the site and lets in anyone who verifies their email
// (one-time PIN). It adds a signed JWT (Cf-Access-Jwt-Assertion); we verify signature + audience
// here, so the app is safe even if reached through a URL that Access does not cover.
//
// env: ACCESS_TEAM_DOMAIN  e.g. "myteam.cloudflareaccess.com"
//      ACCESS_AUD          the Application Audience (AUD) tag of the Access application
//      ADMIN_EMAIL         who may create pots (comma-separated for several)
//      MAKE_CLIENT_ID      (optional) Access service-token Client ID, read-only (for Make)
//      DEV_USER_EMAIL      (local dev only) skip JWT check and act as this email

import { json } from "../_lib.js";

let jwksCache = { at: 0, keys: [] };

async function getKeys(team) {
  if (Date.now() - jwksCache.at < 3600_000 && jwksCache.keys.length) return jwksCache.keys;
  const res = await fetch(`https://${team}/cdn-cgi/access/certs`);
  const { keys } = await res.json();
  jwksCache = { at: Date.now(), keys };
  return keys;
}

function b64urlDecode(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}

async function verifyJwt(token, env) {
  const [h, p, sig] = token.split(".");
  if (!h || !p || !sig) throw new Error("bad token");
  const header = JSON.parse(new TextDecoder().decode(b64urlDecode(h)));
  const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(p)));
  const jwk = (await getKeys(String(env.ACCESS_TEAM_DOMAIN).trim().replace(/^https?:\/\//, "").replace(/\/.*$/, ""))).find((k) => k.kid === header.kid);
  if (!jwk) throw new Error("unknown key");
  const key = await crypto.subtle.importKey(
    "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
  );
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", key, b64urlDecode(sig), new TextEncoder().encode(`${h}.${p}`)
  );
  if (!ok) throw new Error("bad signature");
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!aud.includes(String(env.ACCESS_AUD).trim())) throw new Error("bad audience");
  if (payload.exp && payload.exp * 1000 < Date.now()) throw new Error("expired");
  return payload;
}

export async function onRequest(context) {
  const { request, env } = context;
  let email = null;
  let service = false;

  const url = new URL(request.url);
  // Changes must come from this app's own pages (blocks cross-site form posts riding on the login cookie).
  if (request.method !== "GET" && request.method !== "HEAD") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return json({ error: "forbidden origin" }, 403);
  }

  // DEV_USER_EMAIL skips login — honoured only on a local machine, never on the real site.
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (env.DEV_USER_EMAIL && !local && !url.hostname.endsWith(".localhost")) return json({ error: "DEV_USER_EMAIL must not be set in production" }, 500);
  if (env.DEV_USER_EMAIL) {
    // local dev: allow switching user with ?as=<email> to test the invite flow
    const as = url.searchParams.get("as") || request.headers.get("x-dev-as");
    email = (as || env.DEV_USER_EMAIL).toLowerCase();
  } else {
    const token = request.headers.get("Cf-Access-Jwt-Assertion");
    if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return json({ error: "unauthorized" }, 401);
    try {
      const payload = await verifyJwt(token, env);
      if (payload.email) email = String(payload.email).toLowerCase();
      else if (env.MAKE_CLIENT_ID && payload.common_name === env.MAKE_CLIENT_ID) service = true;
    } catch (e) {
      return json({ error: "unauthorized: " + e.message }, 401);
    }
  }
  if (!email && !service) return json({ error: "unauthorized" }, 401);
  if (service && request.method !== "GET") return json({ error: "read only" }, 403);

  const admins = String(env.ADMIN_EMAIL || "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
  context.data.service = service;
  context.data.email = email;
  context.data.isAdmin = !!email && admins.includes(email);
  context.data.me = email
    ? await env.DB.prepare("SELECT id, email, name FROM users WHERE email = ?").bind(email).first()
    : null;
  return context.next();
}
