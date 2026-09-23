import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Plus, Pencil, Eye, EyeOff } from "lucide-react";
import { formatDate } from "@/lib/portal-utils";
import DeleteBlogPostButton from "@/components/admin/DeleteBlogPostButton";
import PageHeader from "@/components/dashboard/PageHeader";

export default async function AdminBlogPage() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  const posts = await prisma.blogPost.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true } } },
  });

  const published = posts.filter((p) => p.published).length;
  const drafts = posts.length - published;

  return (
    <div className="max-w-7xl space-y-6 md:space-y-8">
      <PageHeader
        title="Blog"
        subtitle={`${posts.length} articole · ${published} publicate · ${drafts} draft-uri`}
        actions={
          <Link
            href="/admin/blog/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
            style={{ background: "var(--color-gold)", color: "#0E1D33" }}
          >
            <Plus size={16} />
            Articol nou
          </Link>
        }
      />

      <div className="rounded-xl overflow-hidden" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--color-border)", background: "var(--color-surface-warm)" }}>
                <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Titlu</th>
                <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide hidden md:table-cell" style={{ color: "var(--color-text-secondary)" }}>Categorie</th>
                <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide hidden sm:table-cell" style={{ color: "var(--color-text-secondary)" }}>Status</th>
                <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide hidden lg:table-cell" style={{ color: "var(--color-text-secondary)" }}>Dată</th>
                <th className="px-5 py-3 text-right font-semibold text-xs uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Acțiuni</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} style={{ borderBottom: "1px solid var(--color-border)" }} className="hover:bg-[var(--color-surface-warm)] transition-colors">
                  {/* Title + excerpt */}
                  <td className="px-5 py-4 max-w-xs">
                    <p className="font-medium line-clamp-2 break-words sm:truncate" style={{ color: "var(--color-text-primary)" }}>{post.title}</p>
                    <p className="text-xs truncate mt-0.5" style={{ color: "var(--color-text-secondary)" }}>{post.excerpt}</p>
                    {/* Status + date fold in here below sm, where those columns are hidden */}
                    <div className="sm:hidden flex items-center gap-2 mt-1.5">
                      <span
                        className="flex items-center gap-1 text-xs font-medium w-fit px-2 py-0.5 rounded-full"
                        style={
                          post.published
                            ? { background: "rgba(16,185,129,0.12)", color: "#10B981" }
                            : { background: "var(--color-surface-warm)", color: "var(--color-text-secondary)" }
                        }
                      >
                        {post.published ? <Eye size={10} /> : <EyeOff size={10} />}
                        {post.published ? "Publicat" : "Draft"}
                      </span>
                      <span className="text-xs" style={{ color: "var(--color-text-secondary)" }}>{formatDate(post.createdAt)}</span>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-5 py-4 hidden md:table-cell">
                    <span
                      className="text-xs px-2.5 py-1 rounded-full font-medium"
                      style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)" }}
                    >
                      {post.category}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span
                      className="flex items-center gap-1.5 text-xs font-medium w-fit px-2.5 py-1 rounded-full"
                      style={
                        post.published
                          ? { background: "rgba(16,185,129,0.12)", color: "#10B981" }
                          : { background: "var(--color-surface-warm)", color: "var(--color-text-secondary)" }
                      }
                    >
                      {post.published ? <Eye size={11} /> : <EyeOff size={11} />}
                      {post.published ? "Publicat" : "Draft"}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="px-5 py-4 hidden lg:table-cell">
                    <span className="text-xs" style={{ color: "var(--color-text-secondary)" }}>{formatDate(post.createdAt)}</span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/blog/${post.id}/edit`}
                        className="flex-shrink-0 rounded-lg flex items-center justify-center transition-all"
                        style={{ width: 44, height: 44, background: "rgba(212,168,67,0.1)", color: "var(--color-gold)" }}
                        title="Editează"
                      >
                        <Pencil size={16} />
                      </Link>
                      <DeleteBlogPostButton postId={post.id} postTitle={post.title} />
                    </div>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center" style={{ color: "var(--color-text-secondary)" }}>
                    <p className="text-base mb-2">Niciun articol creat încă.</p>
                    <Link href="/admin/blog/new" className="text-sm underline" style={{ color: "var(--color-gold)" }}>
                      Creează primul articol →
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
