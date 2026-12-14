import { isAdmin } from "../_shared/admin.js";
import { json } from "../_shared/http.js";

export async function onRequestGet({ request, env }) {
  if (!(await isAdmin(request, env))) {
    return json({ ok: false, error: "Unauthorized." }, 401);
  }

  try {
    const [orders, bookings, contacts, reviews] = await Promise.all([
      env.DB.prepare(
        "SELECT * FROM orders ORDER BY created_at DESC LIMIT 200"
      ).all(),

      env.DB.prepare(
        "SELECT * FROM bookings ORDER BY created_at DESC LIMIT 200"
      ).all(),

      env.DB.prepare(
        "SELECT * FROM contacts ORDER BY created_at DESC LIMIT 200"
      ).all(),

      env.DB.prepare(
        "SELECT * FROM reviews ORDER BY created_at DESC LIMIT 200"
      ).all()
    ]);

    return json({
      ok: true,
      orders: orders.results || [],
      bookings: bookings.results || [],
      contacts: contacts.results || [],
      reviews: reviews.results || []
    });
  } catch (error) {
    return json({
      ok: false,
      error: "Could not load admin data."
    }, 500);
  }
}
