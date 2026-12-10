export function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store", "x-content-type-options": "nosniff"
  }});
}
export async function readJson(request) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 20000) throw new Error("Request is too large.");
  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json"))
    throw new Error("Please send JSON data.");
  return request.json();
}
export function cleanText(v, max=500) {
  return typeof v === "string" ? v.trim().replace(/\s+/g," ").slice(0,max) : "";
}
export function validPhone(v) {
  const n=String(v||"").replace(/\D/g,""); return n.length>=10 && n.length<=13;
}
export function serverError() {
  return json({ok:false,error:"Something went wrong. Please try again."},500);
}
