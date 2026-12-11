
const COOKIE_NAME = "aj_admin_session";
const SESSION_DURATION = 8 * 60 * 60 * 1000;

function toBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
}

async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value)
  );

  return { key, signature };
}

export async function createAdminSession(env) {
  if (!env.ADMIN_SESSION_SECRET) {
    throw new Error("Admin session secret is missing.");
  }

  const payload = toBase64Url(
    new TextEncoder().encode(JSON.stringify({
      expires: Date.now() + SESSION_DURATION
    }))
  );

  const { signature } = await sign(payload, env.ADMIN_SESSION_SECRET);
  const token = payload + "." + toBase64Url(new Uint8Array(signature));

  return `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`;
}

export async function isAdmin(request, env) {
  try {
    if (!env.ADMIN_SESSION_SECRET) return false;

    const cookie = request.headers.get("Cookie") || "";
    const match = cookie.match(
      new RegExp("(?:^|;\\s*)" + COOKIE_NAME + "=([^;]+)")
    );

    if (!match) return false;

    const parts = match[1].split(".");
    if (parts.length !== 2) return false;

    const [payload, signature] = parts;
    const { key } = await sign(payload, env.ADMIN_SESSION_SECRET);

    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      fromBase64Url(signature),
      new TextEncoder().encode(payload)
    );

    if (!valid) return false;

    const data = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payload))
    );

    return Number.isFinite(data.expires) && data.expires > Date.now();
  } catch {
    return false;
  }
}

export function clearAdminSession() {
  return `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;
}
  
