import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import BlogPostForm from "@/components/admin/BlogPostForm";

export default async function AdminBlogEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();

  return (
    <div className="max-w-4xl space-y-6 md:space-y-8">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/admin/blog"
            className="flex-shrink-0 flex items-center justify-center rounded-lg transition-colors"
            style={{ width: 44, height: 44, color: "var(--color-text-secondary)" }}
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl md:text-2xl font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>Editează articolul</h1>
            <p className="text-sm mt-0.5 truncate max-w-xs" style={{ color: "var(--color-text-secondary)" }}>{post.title}</p>
          </div>
        </div>
        {post.published && (
          <Link
            href={`/blog/${post.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg transition-all"
            style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)" }}
          >
            <ExternalLink size={13} />
            Vezi live
          </Link>
        )}
      </div>

      <div
        className="rounded-xl p-4 sm:p-6 lg:p-8"
        style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}
      >
        <BlogPostForm
          mode="edit"
          initialData={{
            id: post.id,
            title: post.title,
            slug: post.slug,
            excerpt: post.excerpt,
            content: post.content,
            description: post.description,
            category: post.category,
            imageUrl: post.imageUrl,
            published: post.published,
          }}
        />
      </div>
    </div>
  );
}
