import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getBlogPosts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Jewellery, Bullion & Valuation Journal",
  description:
    "Expert guides from Kapil Jewellers Ahmedabad on factory-direct gold buying, Govt Approved jewellery valuation, 18K wholesale, and old silver coins.",
};

async function BlogListContent() {
  const posts = await getBlogPosts();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-3xl bg-gradient-to-r from-[#5E060C] to-[#8B0A12] text-white p-8 sm:p-12 border border-[#C9A96E]/50">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFB84D]">
          Buyer & Dealer Insights
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">
          Kapil Jewellers Knowledge Journal
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="rounded-2xl bg-white border border-[#C9A96E]/45 overflow-hidden shadow-xs flex flex-col"
          >
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-56 object-cover"
            />
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full bg-[#F7F1EA] text-[11px] font-semibold text-[#8B0A12]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <Link href={`/blog/${post.slug}`}>
                  <h2 className="font-display text-2xl font-bold text-[#1E1B1A] hover:text-[#8B0A12]">
                    {post.title}
                  </h2>
                </Link>
                <p className="text-sm text-[#5A524F] leading-relaxed">{post.excerpt}</p>
              </div>
              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8B0A12] hover:text-[#F28C1B]"
              >
                Read Guide <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function BlogPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading articles...</div>}>
      <BlogListContent />
    </Suspense>
  );
}
