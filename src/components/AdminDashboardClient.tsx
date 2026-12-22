"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Gem,
  UploadCloud,
  TrendingUp,
  Users,
  Settings,
  LogOut,
  Plus,
  Trash2,
  RefreshCw,
  FileDown,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import type { CategoryData, ProductWithPrice, SiteSettingsData } from "@/lib/data";
import type { MetalRateEntry } from "@/lib/pricing";
import { buildWhatsAppUrl } from "@/lib/notifications";

interface LeadRow {
  id: string;
  type: string;
  name: string;
  phone: string;
  email: string | null;
  city: string | null;
  businessName: string | null;
  gstNumber: string | null;
  productName: string | null;
  metal: string | null;
  purity: string | null;
  weightGrams: number | null;
  estimatedValue: number | null;
  message: string | null;
  preferredDate: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
}

interface AdminStats {
  totalProducts: number;
  totalLeads: number;
  leadsByType: Array<{ type: string; count: number }>;
  topProducts: Array<{
    id: string;
    sku: string;
    name: string;
    viewCount: number;
    enquiryCount: number;
  }>;
}

export function AdminDashboardClient({
  user,
  initialProducts,
  categories,
  initialRates,
  initialLeads,
  initialSettings,
  stats,
}: {
  user: { name: string; email: string; role: string };
  initialProducts: ProductWithPrice[];
  categories: CategoryData[];
  initialRates: MetalRateEntry[];
  initialLeads: LeadRow[];
  initialSettings: SiteSettingsData;
  stats: AdminStats;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<
    "overview" | "products" | "bulk" | "rates" | "leads" | "settings"
  >("overview");
  const [toast, setToast] = useState<string | null>(null);

  // Products state
  const [products, setProducts] = useState(initialProducts);
  const [prodSearch, setProdSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [newProd, setNewProd] = useState({
    sku: "",
    name: "",
    categoryId: categories[0]?.id || "",
    metal: "GOLD",
    purity: "22K",
    weightGrams: "12.5",
    makingChargePct: "10",
    fixedPrice: "",
    occasion: "Festive",
    gender: "WOMEN",
    style: "CLASSIC",
    shortDescription: "",
    description: "",
    tags: "22K Gold, Workshop Crafted",
    isFeatured: false,
    isNewArrival: true,
    isBestseller: false,
    isWholesaleOnly: false,
    priceOnRequest: false,
    images: [] as string[],
  });

  // Bulk state
  const [bulkResult, setBulkResult] = useState<string | null>(null);
  const [bulkImgResult, setBulkImgResult] = useState<string | null>(null);

  // Rates state
  const [rates, setRates] = useState(initialRates);
  const [syncingRates, setSyncingRates] = useState(false);

  // Leads state
  const [leads, setLeads] = useState(initialLeads);
  const [leadTypeFilter, setLeadTypeFilter] = useState("");
  const [leadStatusFilter, setLeadStatusFilter] = useState("");

  // Settings state
  const [settings, setSettings] = useState(initialSettings);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/session", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  // Multi-image upload for New Product
  const handleProductImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fd = new FormData();
    fd.append("mode", "admin");
    Array.from(files).forEach((f) => fd.append("files", f));
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && Array.isArray(data.uploaded)) {
      const urls = data.uploaded.map((u: { url: string }) => u.url);
      setNewProd((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
      notify(`${urls.length} WebP image(s) processed & uploaded.`);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProd,
          weightGrams: Number(newProd.weightGrams) || 0,
          makingChargePct: Number(newProd.makingChargePct) || 10,
          fixedPrice: newProd.fixedPrice ? Number(newProd.fixedPrice) : null,
          tags: newProd.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          description: newProd.description || newProd.shortDescription,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not create product.");
      } else {
        notify(`Product ${data.product.sku} created with auto-SEO!`);
        setNewProd((prev) => ({
          ...prev,
          sku: "",
          name: "",
          shortDescription: "",
          description: "",
          images: [],
        }));
        router.refresh();
      }
    } finally {
      setCreating(false);
    }
  };

  const handleToggleProductFlag = async (
    id: string,
    field: "isFeatured" | "isNewArrival" | "isWholesaleOnly",
    val: boolean
  ) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: val }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, [field]: val } : p))
      );
      notify("Product updated.");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify("Product deleted.");
    }
  };

  const handleBulkSpreadsheet = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem("sheet") as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/products/bulk-import", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setBulkResult(`Imported/updated ${data.imported} products.`);
      router.refresh();
    } else {
      setBulkResult(data.error || "Import failed.");
    }
  };

  const handleBulkSkuImages = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem("bulkImages") as HTMLInputElement;
    const files = input?.files;
    if (!files || files.length === 0) return;
    const fd = new FormData();
    fd.append("mode", "bulk_sku");
    Array.from(files).forEach((f) => fd.append("files", f));
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      const mapped = (data.uploaded || []).filter((u: { mappedSku?: string }) => u.mappedSku);
      setBulkImgResult(
        `Processed ${data.uploaded.length} WebP images (${mapped.length} auto-mapped by SKU).`
      );
    } else {
      setBulkImgResult(data.error || "Upload failed.");
    }
  };

  const downloadCsvTemplate = () => {
    const csv = [
      "sku,name,categorySlug,metal,purity,weightGrams,makingChargePct,fixedPrice,occasion,gender,style,shortDescription,tags,isWholesaleOnly,priceOnRequest,isFeatured,isNewArrival",
      "KJ-GLD-901,Sample 22K Necklace,gold-jewellery,GOLD,22K,24.5,10,,Wedding,WOMEN,HANDCRAFTED,Handcrafted 22K necklace from workshop,\"22K Gold,Necklace\",false,false,true,true",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "suvarna-shilpi-bulk-template.csv";
    a.click();
  };

  const handleSaveRates = async () => {
    const res = await fetch("/api/rates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rates: rates.map((r) => ({
          key: r.key,
          retailRatePerGram: Number(r.retailRatePerGram),
          wholesaleRatePerGram: Number(r.wholesaleRatePerGram),
          buybackDeductionPct: Number(r.buybackDeductionPct),
          gstPct: Number(r.gstPct),
        })),
      }),
    });
    if (res.ok) {
      notify("Live retail, wholesale & buyback rates saved! All product prices updated.");
      router.refresh();
    } else {
      notify("Failed to save rates.");
    }
  };

  const handleSyncLiveApi = async () => {
    setSyncingRates(true);
    try {
      const res = await fetch("/api/rates", { method: "POST" });
      const data = await res.json();
      if (data.rates) setRates(data.rates);
      notify(
        data.syncedFromLiveApi
          ? `Synced live bullion rates from ${data.source}`
          : "Bullion feed checked; using existing reference rates."
      );
    } finally {
      setSyncingRates(false);
    }
  };

  const handleUpdateLead = async (id: string, status: string, notes: string) => {
    const res = await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes }),
    });
    if (res.ok) {
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status, notes } : l))
      );
      notify("Lead updated.");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      notify("Site settings, trust badges & offers saved.");
      router.refresh();
    } else {
      const data = await res.json();
      notify(data.error || "Only Admin role can modify global settings.");
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!prodSearch.trim()) return true;
    const q = prodSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q)
    );
  });

  const filteredLeads = leads.filter((l) => {
    if (leadTypeFilter && l.type !== leadTypeFilter) return false;
    if (leadStatusFilter && l.status !== leadStatusFilter) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Bar */}
      <div className="rounded-2xl bg-gradient-to-r from-[#171411] to-[#141210] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#F5D061]">
            Suvarna Shilpi Jewellers Automation Console • {user.role}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Welcome, {user.name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/api/catalogue/pdf?type=wholesale"
            download="Suvarna-Shilpi-Wholesale-Catalogue.pdf"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F5D061] text-[#141210] text-xs font-bold"
          >
            <FileDown className="w-4 h-4" /> Wholesale PDF
          </a>
          <a
            href="/api/catalogue/pdf?type=retail"
            download="Suvarna-Shilpi-Retail-Catalogue.pdf"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 text-white text-xs font-bold"
          >
            <FileDown className="w-4 h-4" /> Retail PDF
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/30 text-xs font-semibold hover:bg-white/10"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          {toast}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#C9A449]/35 pb-3">
        {[
          { id: "overview", label: "Analytics", icon: LayoutDashboard },
          { id: "products", label: `Products (${products.length})`, icon: Gem },
          { id: "bulk", label: "Bulk CSV / Images", icon: UploadCloud },
          { id: "rates", label: "Live Rates & Margins", icon: TrendingUp },
          { id: "leads", label: `Leads CRM (${leads.length})`, icon: Users },
          { id: "settings", label: "Settings & Trust Badges", icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                tab === item.id
                  ? "bg-[#141210] text-white shadow-sm"
                  : "bg-white border border-[#C9A449]/40 text-[#5A524F] hover:text-[#141210]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-[#C9A449]/45 p-5">
              <p className="text-xs font-semibold text-[#5A524F]">Total Products</p>
              <p className="font-display text-3xl font-bold text-[#141210] mt-1">
                {stats.totalProducts || products.length}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#C9A449]/45 p-5">
              <p className="text-xs font-semibold text-[#5A524F]">Total Leads</p>
              <p className="font-display text-3xl font-bold text-[#141210] mt-1">
                {stats.totalLeads || leads.length}
              </p>
            </div>
            {stats.leadsByType.slice(0, 2).map((lt) => (
              <div key={lt.type} className="rounded-2xl bg-white border border-[#C9A449]/45 p-5">
                <p className="text-xs font-semibold text-[#5A524F]">{lt.type} Leads</p>
                <p className="font-display text-3xl font-bold text-[#D4A017] mt-1">
                  {lt.count}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white border border-[#C9A449]/45 p-6">
            <h2 className="font-display text-xl font-bold text-[#141210] mb-4">
              Top Viewed & Enquired Designs
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-[#5A524F] border-b border-[#F6F1E7]">
                  <tr>
                    <th className="py-2 pr-4">SKU</th>
                    <th className="py-2 pr-4">Product Name</th>
                    <th className="py-2 pr-4">Views</th>
                    <th className="py-2">Enquiries</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F6F1E7]">
                  {stats.topProducts.map((tp) => (
                    <tr key={tp.id}>
                      <td className="py-2.5 pr-4 font-mono text-xs">{tp.sku}</td>
                      <td className="py-2.5 pr-4 font-medium">{tp.name}</td>
                      <td className="py-2.5 pr-4">{tp.viewCount}</td>
                      <td className="py-2.5 font-bold text-[#141210]">{tp.enquiryCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS CRUD */}
      {tab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Add Product Form */}
          <form
            onSubmit={handleCreateProduct}
            className="lg:col-span-5 rounded-2xl bg-white border border-[#C9A449]/50 p-6 space-y-3.5"
          >
            <h2 className="font-display text-xl font-bold text-[#141210] flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#D4A017]" /> Add New Product
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="SKU (e.g. KJ-GLD-105)"
                value={newProd.sku}
                onChange={(e) => setNewProd({ ...newProd, sku: e.target.value.toUpperCase() })}
                className="px-3 py-2 rounded-xl border border-[#C9A449]/50 text-xs"
              />
              <select
                value={newProd.categoryId}
                onChange={(e) => setNewProd({ ...newProd, categoryId: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#C9A449]/50 text-xs"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <input
              required
              placeholder="Product Name"
              value={newProd.name}
              onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50 text-xs"
            />

            <div className="grid grid-cols-4 gap-2">
              <select
                value={newProd.metal}
                onChange={(e) => setNewProd({ ...newProd, metal: e.target.value })}
                className="px-2 py-2 rounded-xl border border-[#C9A449]/50 text-xs"
              >
                <option value="GOLD">GOLD</option>
                <option value="SILVER">SILVER</option>
                <option value="DIAMOND">DIAMOND</option>
              </select>
              <input
                placeholder="Purity (22K)"
                value={newProd.purity}
                onChange={(e) => setNewProd({ ...newProd, purity: e.target.value })}
                className="px-2.5 py-2 rounded-xl border border-[#C9A449]/50 text-xs"
              />
              <input
                type="number"
                step="0.01"
                placeholder="Wt (g)"
                value={newProd.weightGrams}
                onChange={(e) => setNewProd({ ...newProd, weightGrams: e.target.value })}
                className="px-2.5 py-2 rounded-xl border border-[#C9A449]/50 text-xs"
              />
              <input
                type="number"
                step="0.5"
                placeholder="Making %"
                value={newProd.makingChargePct}
                onChange={(e) => setNewProd({ ...newProd, makingChargePct: e.target.value })}
                className="px-2.5 py-2 rounded-xl border border-[#C9A449]/50 text-xs"
              />
            </div>

            <input
              required
              placeholder="Short description (auto-used for SEO meta)"
              value={newProd.shortDescription}
              onChange={(e) => setNewProd({ ...newProd, shortDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50 text-xs"
            />

            <div>
              <label className="block text-[11px] font-bold text-[#5A524F] mb-1">
                Upload Product Images (Auto-WebP + Optional Watermark)
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleProductImages}
                className="text-xs w-full"
              />
              {newProd.images.length > 0 && (
                <p className="text-[11px] text-emerald-700 mt-1">
                  {newProd.images.length} image(s) ready
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              {[
                { key: "isFeatured", label: "Featured" },
                { key: "isNewArrival", label: "New Arrival" },
                { key: "isWholesaleOnly", label: "Wholesale Only" },
                { key: "priceOnRequest", label: "Price on Request" },
              ].map((chk) => (
                <label key={chk.key} className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={Boolean(newProd[chk.key as keyof typeof newProd])}
                    onChange={(e) =>
                      setNewProd({ ...newProd, [chk.key]: e.target.checked })
                    }
                  />
                  {chk.label}
                </label>
              ))}
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 rounded-xl bg-[#141210] text-white text-xs font-bold hover:bg-[#171411]"
            >
              {creating ? "Creating..." : "Create Product with Auto-SEO"}
            </button>
          </form>

          {/* Product Table */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#C9A449]/50 p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-[#141210]">
                Catalog Inventory
              </h2>
              <input
                type="search"
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
                placeholder="Filter by SKU or name..."
                className="px-3 py-1.5 rounded-xl border border-[#C9A449]/50 text-xs w-56"
              />
            </div>

            <div className="max-h-[540px] overflow-y-auto divide-y divide-[#F6F1E7]">
              {filteredProducts.slice(0, 60).map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.thumbnail}
                      alt={p.name}
                      className="w-11 h-11 rounded-lg object-cover border border-[#C9A449]/30 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#141210] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#5A524F]">
                        {p.sku} • {p.purity} • {p.weightGrams}g • {p.price.displayText}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleProductFlag(p.id, "isFeatured", !p.isFeatured)
                      }
                      className={`px-2 py-1 rounded-full font-bold ${
                        p.isFeatured
                          ? "bg-[#D4A017] text-[#141210]"
                          : "bg-[#F6F1E7] text-[#5A524F]"
                      }`}
                    >
                      Feat
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleProductFlag(p.id, "isNewArrival", !p.isNewArrival)
                      }
                      className={`px-2 py-1 rounded-full font-bold ${
                        p.isNewArrival
                          ? "bg-[#141210] text-white"
                          : "bg-[#F6F1E7] text-[#5A524F]"
                      }`}
                    >
                      New
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id)}
                      aria-label={`Delete ${p.name}`}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BULK CSV / EXCEL & BULK SKU IMAGES */}
      {tab === "bulk" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form
            onSubmit={handleBulkSpreadsheet}
            className="rounded-2xl bg-white border border-[#C9A449]/50 p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#141210]">
              Bulk Import Products (CSV / Excel .xlsx)
            </h2>
            <p className="text-xs text-[#5A524F]">
              Upload a CSV or XLSX spreadsheet with columns: sku, name, categorySlug,
              metal, purity, weightGrams, makingChargePct, shortDescription, tags.
            </p>
            <button
              type="button"
              onClick={downloadCsvTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#141210] text-[#141210] text-xs font-bold"
            >
              <FileDown className="w-4 h-4" /> Download Sample CSV Template
            </button>
            <input type="file" name="sheet" accept=".csv,.xlsx,.xls" required className="block text-xs" />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#141210] text-white text-xs font-bold"
            >
              Import Spreadsheet
            </button>
            {bulkResult && <p className="text-xs font-semibold text-emerald-700">{bulkResult}</p>}
          </form>

          <form
            onSubmit={handleBulkSkuImages}
            className="rounded-2xl bg-white border border-[#C9A449]/50 p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#141210]">
              Bulk Image Upload (Auto-Mapped by SKU)
            </h2>
            <p className="text-xs text-[#5A524F]">
              Name files starting with the product SKU (e.g., <code>KJ-GLD-001.jpg</code>).
              Images are automatically converted to WebP, resized with thumbnails,
              watermarked (if enabled), and attached to matching products.
            </p>
            <input type="file" name="bulkImages" multiple accept="image/*" required className="block text-xs" />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#D4A017] text-[#141210] text-xs font-bold"
            >
              Upload & Auto-Map Images
            </button>
            {bulkImgResult && <p className="text-xs font-semibold text-emerald-700">{bulkImgResult}</p>}
          </form>
        </div>
      )}

      {/* TAB 4: LIVE RATES & BUYBACK MARGINS */}
      {tab === "rates" && (
        <div className="rounded-2xl bg-white border border-[#C9A449]/50 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#141210]">
                Retail, Wholesale & Buyback Rate Matrix (Per Gram INR)
              </h2>
              <p className="text-xs text-[#5A524F]">
                Updating rates automatically recalculates every retail, wholesale & buyback price site-wide.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSyncLiveApi}
                disabled={syncingRates}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#141210] text-[#141210] text-xs font-bold"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingRates ? "animate-spin" : ""}`} />
                Sync Bullion API
              </button>
              <button
                type="button"
                onClick={handleSaveRates}
                className="px-5 py-2 rounded-xl bg-[#141210] text-white text-xs font-bold"
              >
                Save All Rates
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="uppercase text-[#5A524F] border-b border-[#F6F1E7]">
                <tr>
                  <th className="py-2 pr-3">Metal / Purity</th>
                  <th className="py-2 pr-3">Retail Rate (₹/g)</th>
                  <th className="py-2 pr-3">Wholesale Rate (₹/g)</th>
                  <th className="py-2 pr-3">Buyback Deduction (%)</th>
                  <th className="py-2">GST (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F1E7]">
                {rates.map((r, idx) => (
                  <tr key={r.key}>
                    <td className="py-3 pr-3 font-bold text-[#141210]">{r.label}</td>
                    <td className="py-3 pr-3">
                      <input
                        type="number"
                        value={r.retailRatePerGram}
                        onChange={(e) => {
                          const next = [...rates];
                          next[idx] = { ...r, retailRatePerGram: Number(e.target.value) };
                          setRates(next);
                        }}
                        className="w-28 px-2.5 py-1.5 rounded-lg border border-[#C9A449]/50"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="number"
                        value={r.wholesaleRatePerGram}
                        onChange={(e) => {
                          const next = [...rates];
                          next[idx] = { ...r, wholesaleRatePerGram: Number(e.target.value) };
                          setRates(next);
                        }}
                        className="w-28 px-2.5 py-1.5 rounded-lg border border-[#C9A449]/50"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="number"
                        step="0.5"
                        value={r.buybackDeductionPct}
                        onChange={(e) => {
                          const next = [...rates];
                          next[idx] = { ...r, buybackDeductionPct: Number(e.target.value) };
                          setRates(next);
                        }}
                        className="w-24 px-2.5 py-1.5 rounded-lg border border-[#C9A449]/50"
                      />
                    </td>
                    <td className="py-3">
                      <input
                        type="number"
                        step="0.5"
                        value={r.gstPct}
                        onChange={(e) => {
                          const next = [...rates];
                          next[idx] = { ...r, gstPct: Number(e.target.value) };
                          setRates(next);
                        }}
                        className="w-20 px-2.5 py-1.5 rounded-lg border border-[#C9A449]/50"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: LEADS CRM */}
      {tab === "leads" && (
        <div className="rounded-2xl bg-white border border-[#C9A449]/50 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <select
                value={leadTypeFilter}
                onChange={(e) => setLeadTypeFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#C9A449]/50 text-xs"
              >
                <option value="">All Lead Types</option>
                <option value="RETAIL">Retail</option>
                <option value="WHOLESALE">Wholesale</option>
                <option value="BUYBACK">Buyback</option>
                <option value="VALUATION">Valuation</option>
                <option value="CUSTOM_ORDER">Custom Order</option>
                <option value="CONTACT">Contact</option>
                <option value="NEWSLETTER">Newsletter</option>
              </select>
              <select
                value={leadStatusFilter}
                onChange={(e) => setLeadStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#C9A449]/50 text-xs"
              >
                <option value="">All Statuses</option>
                <option value="NEW">NEW</option>
                <option value="CONTACTED">CONTACTED</option>
                <option value="QUOTED">QUOTED</option>
                <option value="CONVERTED">CONVERTED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
            <a
              href="/api/leads?format=csv"
              download="suvarna-shilpi-leads.csv"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141210] text-white text-xs font-bold"
            >
              <FileDown className="w-4 h-4" /> Export Leads CSV
            </a>
          </div>

          <div className="space-y-3">
            {filteredLeads.map((lead) => (
              <div
                key={lead.id}
                className="rounded-xl border border-[#C9A449]/40 p-4 bg-[#FDFBF6] space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#141210] text-white text-[10px] font-bold">
                      {lead.type}
                    </span>
                    <span className="font-bold text-sm text-[#141210]">{lead.name}</span>
                    <span className="text-xs font-semibold text-[#171411]">{lead.phone}</span>
                    {lead.businessName && (
                      <span className="text-xs text-[#5A524F]">
                        ({lead.businessName} {lead.gstNumber ? `• GST ${lead.gstNumber}` : ""})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={buildWhatsAppUrl(
                        lead.phone,
                        `Namaste ${lead.name}, regarding your ${lead.type} enquiry with Suvarna Shilpi Jewellers...`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F6F1E7] text-[#141210] text-xs font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Reply
                    </a>
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        handleUpdateLead(lead.id, e.target.value, lead.notes || "")
                      }
                      className="px-2.5 py-1 rounded-lg border border-[#C9A449]/60 text-xs font-bold"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="QUOTED">QUOTED</option>
                      <option value="CONVERTED">CONVERTED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>
                </div>

                <p className="text-xs text-[#5A524F]">
                  {lead.productName && <strong>Item: {lead.productName} • </strong>}
                  {lead.metal && (
                    <span>
                      {lead.metal} {lead.purity} ({lead.weightGrams}g, Est. ₹
                      {lead.estimatedValue?.toLocaleString("en-IN")}) •{" "}
                    </span>
                  )}
                  {lead.message}
                </p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    defaultValue={lead.notes || ""}
                    placeholder="Add staff notes & press Enter..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleUpdateLead(
                          lead.id,
                          lead.status,
                          (e.target as HTMLInputElement).value
                        );
                      }
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-[#C9A449]/40 bg-white text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: SITE SETTINGS */}
      {tab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl bg-white border border-[#C9A449]/50 p-6 space-y-5"
        >
          <h2 className="font-display text-xl font-bold text-[#141210]">
            Storefront Settings, Govt Licence No., Hours & Offers (Admin Only)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold mb-1">Trusted Since Year</label>
              <input
                value={settings.trustedSinceYear}
                onChange={(e) => setSettings({ ...settings, trustedSinceYear: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Govt Approved Valuer Licence No.</label>
              <input
                value={settings.govtValuerLicenceNo}
                placeholder="Enter official licence / reg no."
                onChange={(e) =>
                  setSettings({ ...settings, govtValuerLicenceNo: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Showroom Hours</label>
              <input
                value={settings.hours}
                onChange={(e) => setSettings({ ...settings, hours: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Phone</label>
              <input
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">WhatsApp Digits</label>
              <input
                value={settings.whatsapp}
                onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Email</label>
              <input
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Retail Margin Adjustment (%)</label>
              <input
                type="number"
                step="0.5"
                value={settings.retailMarginPct}
                onChange={(e) =>
                  setSettings({ ...settings, retailMarginPct: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Wholesale Margin Adjustment (%)</label>
              <input
                type="number"
                step="0.5"
                value={settings.wholesaleMarginPct}
                onChange={(e) =>
                  setSettings({ ...settings, wholesaleMarginPct: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
              />
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold mb-1">Announcement Bar Text</label>
              <input
                value={settings.announcementText}
                onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">First-Visit Popup Title</label>
                <input
                  value={settings.popupTitle}
                  onChange={(e) => setSettings({ ...settings, popupTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">First-Visit Popup Message</label>
                <input
                  value={settings.popupOffer}
                  onChange={(e) => setSettings({ ...settings, popupOffer: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#C9A449]/50"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.announcementActive}
                onChange={(e) =>
                  setSettings({ ...settings, announcementActive: e.target.checked })
                }
              />
              Show Announcement Bar
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.popupActive}
                onChange={(e) => setSettings({ ...settings, popupActive: e.target.checked })}
              />
              Enable First-Visit Offer Popup
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.showWholesaleRatesToDealers}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    showWholesaleRatesToDealers: e.target.checked,
                  })
                }
              />
              Show Wholesale Rates to Logged-In Dealers
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.watermarkEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, watermarkEnabled: e.target.checked })
                }
              />
              Apply Logo Watermark on New Image Uploads
            </label>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#141210] text-white text-xs font-bold hover:bg-[#171411]"
          >
            Save Storefront Configuration
          </button>
        </form>
      )}
    </div>
  );
}
