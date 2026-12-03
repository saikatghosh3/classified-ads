import AdminShell from "@/components/admin/AdminShell.jsx";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }) {
  const session = await requireAdmin();
  const [pendingCount, pendingUserCount] = await Promise.all([
    prisma.listing.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { status: "PENDING" } })
  ]);

  return (
    <AdminShell
      username={session.u}
      pendingCount={pendingCount}
      pendingUserCount={pendingUserCount}
    >
      {children}
    </AdminShell>
  );
}
