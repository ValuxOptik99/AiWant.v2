import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MilestonesManager from "@/components/admin/MilestonesManager";

type Props = { params: Promise<{ id: string }> };

export default async function AdminProjectMilestonesPage({ params }: Props) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!project) notFound();

  const milestones = await prisma.milestone.findMany({
    where: { projectId: id },
    orderBy: { order: "asc" },
  });

  return (
    <div className="max-w-3xl space-y-6 md:space-y-8">
      <div className="flex items-center gap-3">
        <Link
          href={`/admin/projects/${id}`}
          className="flex-shrink-0 flex items-center justify-center rounded-lg transition-colors"
          style={{ width: 44, height: 44, color: "var(--color-text-secondary)" }}
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl md:text-2xl font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>Milestone-uri</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--color-text-secondary)" }}>{project.name}</p>
        </div>
      </div>

      <MilestonesManager projectId={id} initialMilestones={milestones} />
    </div>
  );
}
