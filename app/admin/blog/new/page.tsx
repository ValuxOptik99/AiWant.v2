import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BlogPostForm from "@/components/admin/BlogPostForm";

export default async function AdminBlogNewPage() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  return (
    <div className="max-w-4xl space-y-6 md:space-y-8">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/blog"
          className="flex-shrink-0 flex items-center justify-center rounded-lg transition-colors"
          style={{ width: 44, height: 44, color: "var(--color-text-secondary)" }}
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl md:text-2xl font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>Articol nou</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--color-text-secondary)" }}>Completează toate câmpurile și publică articolul</p>
        </div>
      </div>

      <div
        className="rounded-xl p-4 sm:p-6 lg:p-8"
        style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}
      >
        <BlogPostForm mode="create" />
      </div>
    </div>
  );
}
