
import { readJson } from "../_shared/http.js";
import { createAdminSession } from "../_shared/admin.js";

export async function onRequestPost({ request, env }) {
  try {
    const body = await readJson(request);

    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (
      email !== "ajayydv8113@gmail.com" ||
      !env.ADMIN_PASSWORD ||
      password !== env.ADMIN_PASSWORD
    ) {
      return Response.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const cookie = await createAdminSession(env);

    return Response.json(
      { ok: true, message: "Login successful." },
      {
        headers: {
          "Set-Cookie": cookie,
          "Cache-Control": "no-store"
        }
      }
    );
  } catch {
    return Response.json(
      { ok: false, error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
