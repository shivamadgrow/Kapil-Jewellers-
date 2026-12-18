import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getBlogPosts } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const posts = await getBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
  };
}

async function BlogPostContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await getBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8B0A12] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Journal
      </Link>

      <div className="flex flex-wrap gap-2">
        {post.tags.map((tag) => (
          <span
            key={tag}
            className="px-3 py-1 rounded-full bg-[#F7F1EA] border border-[#C9A96E]/40 text-xs font-semibold text-[#8B0A12]"
          >
            {tag}
          </span>
        ))}
      </div>

      <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1E1B1A] leading-tight">
        {post.title}
      </h1>

      <img
        src={post.coverImage}
        alt={post.title}
        className="w-full h-72 sm:h-96 object-cover rounded-3xl border border-[#C9A96E]/40"
      />

      <div className="prose max-w-none text-[#1E1B1A] leading-relaxed space-y-4">
        <p className="text-lg font-medium text-[#5E060C]">{post.excerpt}</p>
        <p>{post.content}</p>
      </div>
    </article>
  );
}

export default function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading article...</div>}>
      <BlogPostContent params={params} />
    </Suspense>
  );
}
