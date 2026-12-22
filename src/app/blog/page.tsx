import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getBlogPosts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Jewellery, Bullion & Valuation Journal",
  description:
    "Expert guides from Suvarna Shilpi Jewellers Ahmedabad on factory-direct gold buying, Govt Approved jewellery valuation, 18K wholesale, and old silver coins.",
};

async function BlogListContent() {
  const posts = await getBlogPosts();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-3xl bg-gradient-to-r from-[#171411] to-[#141210] text-white p-8 sm:p-12 border border-[#C9A449]/50">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F5D061]">
          Buyer & Dealer Insights
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">
          Suvarna Shilpi Jewellers Knowledge Journal
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="rounded-2xl bg-white border border-[#C9A449]/45 overflow-hidden shadow-xs flex flex-col"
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
                      className="px-2.5 py-0.5 rounded-full bg-[#F6F1E7] text-[11px] font-semibold text-[#141210]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <Link href={`/blog/${post.slug}`}>
                  <h2 className="font-display text-2xl font-bold text-[#141210] hover:text-[#141210]">
                    {post.title}
                  </h2>
                </Link>
                <p className="text-sm text-[#5A524F] leading-relaxed">{post.excerpt}</p>
              </div>
              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#141210] hover:text-[#D4A017]"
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
