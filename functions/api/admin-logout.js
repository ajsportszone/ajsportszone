
import { clearAdminSession } from "../_shared/admin.js";
import { json } from "../_shared/http.js";

export async function onRequestPost() {
  return new Response(
    JSON.stringify({ ok: true, message: "Logged out successfully." }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "Set-Cookie": clearAdminSession()
      }
    }
  );
}
