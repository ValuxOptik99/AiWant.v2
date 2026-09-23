import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const metadata = { title: "Admin Panel | AiWANT", robots: "noindex, nofollow" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/portal");

  return (
    <DashboardShell nav={<AdminSidebar />}>
      {children}
    </DashboardShell>
  );
}
