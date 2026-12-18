export async function onRequestGet({ env }) {
  return Response.json({
    hasAdminPassword: Boolean(env.ADMIN_PASSWORD),
    hasAdminSessionSecret: Boolean(env.ADMIN_SESSION_SECRET),
    hasDatabase: Boolean(env.DB)
  }, {
    headers: {
      "Cache-Control": "no-store"
    }
  });
}
