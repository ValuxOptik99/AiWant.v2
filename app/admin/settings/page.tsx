import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AdminSettingsForm from "@/components/admin/AdminSettingsForm";
import PageHeader from "@/components/dashboard/PageHeader";

export default async function AdminSettingsPage() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, phone: true },
  });

  if (!admin) redirect("/auth/login");

  return (
    <div className="max-w-2xl space-y-6 md:space-y-8">
      <PageHeader title="Setări cont" subtitle="Modifică datele contului de administrator" />

      <AdminSettingsForm admin={admin} />
    </div>
  );
}
