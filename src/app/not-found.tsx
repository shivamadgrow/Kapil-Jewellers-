import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center space-y-5">
      <img src="/logo.svg" alt="Suvarna Shilpi Jewellers" className="w-20 h-20 rounded-full" />
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4A017]">
        404 • Page Not Found
      </p>
      <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#141210]">
        This Ornament Could Not Be Found
      </h1>
      <p className="text-sm text-[#5A524F] max-w-md">
        The link may have moved or been updated. Explore our latest 22K/18K gold, diamond,
        and collectible coin collections below.
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141210] text-white text-sm font-bold"
        >
          Back to Home <ArrowRight className="w-4 h-4 text-[#F5D061]" />
        </Link>
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#141210] text-[#141210] text-sm font-bold"
        >
          Browse Collections
        </Link>
      </div>
    </div>
  );
}
