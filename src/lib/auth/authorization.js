import { redirect } from "next/navigation";
import { AUTH_ROLES } from "./constants";
import { getAdminSession, getUserSession } from "./session";

export async function getAuthContext() {
  const [user, admin] = await Promise.all([getUserSession(), getAdminSession()]);

  return {
    user,
    admin,
    role: admin ? AUTH_ROLES.ADMIN : user ? AUTH_ROLES.USER : null
  };
}

export async function requireUser(returnTo = "/") {
  const user = await getUserSession();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  }

  return user;
}

export async function requireAdmin() {
  const admin = await getAdminSession();

  if (!admin) {
    redirect("/admin/login");
  }

  return admin;
}

export function hasRole(role, allowedRoles = []) {
  return allowedRoles.includes(role);
}
