export async function onRequestGet({ env }) {
  return Response.json({
    availableBindings: Object.keys(env),
    hasAdminPassword: !!env.ADMIN_PASSWORD,
    hasAdminSessionSecret: !!env.ADMIN_SESSION_SECRET,
    hasDatabase: !!env.DB
  });
}
