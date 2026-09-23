import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import Sidebar from "@/components/portal/Sidebar";
import Providers from "@/components/portal/Providers";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const metadata = { title: "Portal Client | AiWANT", robots: "noindex" };

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/auth/login");
  if (session.user.role === "PENDING") redirect("/auth/pending");

  const h = await headers();
  const pathname = h.get("x-pathname") ?? "";
  const isOnboarding = pathname.startsWith("/portal/onboarding");

  if (!isOnboarding && session.user.role === "CLIENT") {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { onboardingCompleted: true },
    });
    if (user && !user.onboardingCompleted) {
      redirect("/portal/onboarding");
    }
  }

  if (isOnboarding) {
    return <>{children}</>;
  }

  const unreadCount = await prisma.notification.count({
    where: { userId: session.user.id, read: false },
  });

  return (
    <Providers>
      <DashboardShell
        nav={
          <Sidebar
            unreadCount={unreadCount}
            userName={session.user.name ?? ""}
            userEmail={session.user.email ?? ""}
          />
        }
      >
        {children}
      </DashboardShell>
    </Providers>
  );
}
