// Auth for every /api/* request.
// Cloudflare Access sits in front of the site and adds a signed JWT (Cf-Access-Jwt-Assertion).
// We verify the signature + audience here, so the app is safe even if someone reaches it
// through a URL that Access does not cover.
//
// env: ACCESS_TEAM_DOMAIN  e.g. "myteam.cloudflareaccess.com"
//      ACCESS_AUD          the Application Audience (AUD) tag of the Access application
//      USERS               see _lib.js
//      MAKE_CLIENT_ID      (optional) Access service-token Client ID allowed read-only (for Make)
//      DEV_USER_EMAIL      (local dev only) skip JWT check and act as this email

import { getUsers, json } from "../_lib.js";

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
  const jwk = (await getKeys(env.ACCESS_TEAM_DOMAIN)).find((k) => k.kid === header.kid);
  if (!jwk) throw new Error("unknown key");
  const key = await crypto.subtle.importKey(
    "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
  );
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", key, b64urlDecode(sig), new TextEncoder().encode(`${h}.${p}`)
  );
  if (!ok) throw new Error("bad signature");
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!aud.includes(env.ACCESS_AUD)) throw new Error("bad audience");
  if (payload.exp && payload.exp * 1000 < Date.now()) throw new Error("expired");
  return payload;
}

export async function onRequest(context) {
  const { request, env } = context;
  let users;
  try {
    users = getUsers(env);
  } catch (e) {
    return json({ error: "server not configured: " + e.message }, 500);
  }

  let email = null;
  let service = false;

  if (env.DEV_USER_EMAIL) {
    email = env.DEV_USER_EMAIL.toLowerCase();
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

  if (service) {
    // Make (service token) may only read
    if (request.method !== "GET") return json({ error: "read only" }, 403);
    context.data.user = { key: "service", name: "Make" };
  } else {
    const user = users.find((u) => u.email === email);
    if (!user) return json({ error: "forbidden", email }, 403);
    context.data.user = user;
  }
  context.data.users = users;
  return context.next();
}
