
import { isAdmin } from "../_shared/admin.js";
import { json, readJson } from "../_shared/http.js";

export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request, env))) {
    return json({ ok: false, error: "Unauthorized." }, 401);
  }

  try {
    const body = await readJson(request);
    const type = String(body.type || "");
    const id = Number(body.id);
    const action = String(body.action || "");

    if (!Number.isSafeInteger(id) || id < 1) {
      return json({ ok: false, error: "Invalid record ID." }, 400);
    }

    if (type === "review") {
      if (!["approve", "reject"].includes(action)) {
        return json({ ok: false, error: "Invalid review action." }, 400);
      }

      const approved = action === "approve" ? 1 : 0;

      const result = await env.DB.prepare(
        "UPDATE reviews SET approved = ? WHERE id = ?"
      ).bind(approved, id).run();

      if (!result.meta.changes) {
        return json({ ok: false, error: "Review not found." }, 404);
      }

      return json({ ok: true, message: "Review updated." });
    }

    const allowed = {
      order: {
        table: "orders",
        statuses: [
          "pending_confirmation",
          "confirmed",
          "processing",
          "completed",
          "cancelled"
        ]
      },
      booking: {
        table: "bookings",
        statuses: [
          "pending",
          "confirmed",
          "completed",
          "cancelled"
        ]
      }
    };

    const config = allowed[type];

    if (!config || !config.statuses.includes(action)) {
      return json({ ok: false, error: "Invalid type or status." }, 400);
    }

    const result = await env.DB.prepare(
      `UPDATE ${config.table} SET status = ? WHERE id = ?`
    ).bind(action, id).run();

    if (!result.meta.changes) {
      return json({ ok: false, error: "Record not found." }, 404);
    }

    return json({ ok: true, message: "Status updated." });

  } catch (error) {
    return json({
      ok: false,
      error: "Could not update the record."
    }, 500);
  }
}
