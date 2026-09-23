import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NewProjectForm from "@/components/admin/NewProjectForm";

export default async function AdminNewProjectPage() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  const clients = await prisma.user.findMany({
    where: { role: { not: "ADMIN" } },
    select: { id: true, name: true, company: true, email: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="max-w-2xl space-y-6 md:space-y-8">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/projects"
          className="flex-shrink-0 flex items-center justify-center rounded-lg transition-colors"
          style={{ width: 44, height: 44, color: "var(--color-text-secondary)" }}
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl md:text-2xl font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>Proiect nou</h1>
      </div>

      <NewProjectForm clients={clients} />
    </div>
  );
}
