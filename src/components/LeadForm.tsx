"use client";

import React, { useState } from "react";
import { CheckCircle2, Upload, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/notifications";

interface LeadFormProps {
  type: "RETAIL" | "WHOLESALE" | "BUYBACK" | "VALUATION" | "CUSTOM_ORDER" | "CONTACT";
  title?: string;
  subtitle?: string;
  productId?: string;
  productName?: string;
  whatsappNumber?: string;
  prefilledMetal?: string;
  prefilledPurity?: string;
  prefilledWeight?: number;
  prefilledEstimatedValue?: number;
  showBusinessFields?: boolean;
  showCustomDesignFields?: boolean;
  showPreferredDate?: boolean;
}

export function LeadForm({
  type,
  title,
  subtitle,
  productId,
  productName,
  whatsappNumber = "919725816464",
  prefilledMetal,
  prefilledPurity,
  prefilledWeight,
  prefilledEstimatedValue,
  showBusinessFields = false,
  showCustomDesignFields = false,
  showPreferredDate = false,
}: LeadFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Ahmedabad");
  const [businessName, setBusinessName] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [categoryInterest, setCategoryInterest] = useState("");
  const [quantity, setQuantity] = useState("");
  const [budget, setBudget] = useState("");
  const [metal, setMetal] = useState(prefilledMetal || "22K Gold");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");
  const [referenceImageUrl, setReferenceImageUrl] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [hp, setHp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("mode", "public_reference");
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.uploaded?.[0]?.url) {
        setReferenceImageUrl(data.uploaded[0].url);
      }
    } catch {
      // Ignore upload failure gracefully
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setResultMsg(null);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          name,
          phone,
          email,
          city,
          businessName: showBusinessFields ? businessName : undefined,
          gstNumber: showBusinessFields ? gstNumber : undefined,
          categoryInterest: showBusinessFields ? categoryInterest : undefined,
          quantity: showBusinessFields ? quantity : undefined,
          productId,
          productName,
          metal: prefilledMetal || (showCustomDesignFields ? metal : undefined),
          purity: prefilledPurity,
          weightGrams: prefilledWeight,
          estimatedValue: prefilledEstimatedValue,
          budget: showCustomDesignFields ? budget : undefined,
          referenceImageUrl: referenceImageUrl || undefined,
          preferredDate: showPreferredDate ? preferredDate : undefined,
          message,
          sourcePage: typeof window !== "undefined" ? window.location.pathname : "/",
          _hp: hp,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Please verify your details and try again.");
      } else {
        setResultMsg(data.message || "Enquiry submitted successfully!");
        setName("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setErrorMsg("Network error. Please call or WhatsApp 097258 16464.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#C9A449]/50 p-6 sm:p-8 shadow-sm">
      {title && (
        <h3 className="font-display text-2xl font-bold text-[#141210]">{title}</h3>
      )}
      {subtitle && (
        <p className="mt-1 text-sm text-[#5A524F]">{subtitle}</p>
      )}

      {resultMsg ? (
        <div className="mt-5 rounded-xl bg-[#F6F1E7] border border-[#C9A449] p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#141210] font-bold">
            <CheckCircle2 className="w-5 h-5 text-[#D4A017]" />
            <span>Request Confirmed</span>
          </div>
          <p className="text-sm text-[#141210]">{resultMsg}</p>
          <a
            href={buildWhatsAppUrl(
              whatsappNumber,
              `Namaste Suvarna Shilpi Jewellers! I just submitted a ${type} request (${productName || "showroom visit"}).`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#141210] text-white text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4 text-[#F5D061]" />
            Fast-Track on WhatsApp
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Honeypot */}
          <input
            type="text"
            name="website_url"
            value={hp}
            onChange={(e) => setHp(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#141210] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Rajeshbhai Patel"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm focus:outline-none focus:ring-2 focus:ring-[#141210]/25"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#141210] mb-1">
                Mobile / WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm focus:outline-none focus:ring-2 focus:ring-[#141210]/25"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#141210] mb-1">
                Email (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm focus:outline-none focus:ring-2 focus:ring-[#141210]/25"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#141210] mb-1">
                City / Area
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Navrangpura, Ahmedabad"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm focus:outline-none focus:ring-2 focus:ring-[#141210]/25"
              />
            </div>
          </div>

          {showBusinessFields && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-[#141210] mb-1">
                  Jewellery Firm / Business Name *
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Shree Ornaments Pvt. Ltd."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141210] mb-1">
                  GSTIN Number
                </label>
                <input
                  type="text"
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                  placeholder="24XXXXX0000X1Z5"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141210] mb-1">
                  Wholesale Category
                </label>
                <select
                  value={categoryInterest}
                  onChange={(e) => setCategoryInterest(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm"
                >
                  <option value="">Select category...</option>
                  <option value="18K Jewellery Wholesale">18K Jewellery Wholesale</option>
                  <option value="22K Gold Chains Manufacturing">22K Gold Chains Manufacturing</option>
                  <option value="Ring Wholesalers Assortment">Ring Wholesalers Assortment</option>
                  <option value="Designer Diamond Jewellery">Designer Diamond Jewellery</option>
                  <option value="Gold & Silver Coins Bulk">Gold & Silver Coins Bulk</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141210] mb-1">
                  Estimated Quantity / Weight
                </label>
                <input
                  type="text"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g., 25 pieces / 250g"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm"
                />
              </div>
            </div>
          )}

          {showCustomDesignFields && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-[#141210] mb-1">
                  Preferred Metal & Purity
                </label>
                <select
                  value={metal}
                  onChange={(e) => setMetal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm"
                >
                  <option value="22K Yellow Gold">22K Yellow Gold</option>
                  <option value="18K Gold + Diamonds">18K Gold + Diamonds</option>
                  <option value="18K Rose Gold">18K Rose Gold</option>
                  <option value="22K Antique Temple / Kundan">22K Antique Temple / Kundan</option>
                  <option value="925 Sterling Silver">925 Sterling Silver</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141210] mb-1">
                  Approximate Budget
                </label>
                <input
                  type="text"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g., ₹1,50,000 – ₹3,00,000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#141210] mb-1">
                  Upload Reference Sketch / Photo (Optional)
                </label>
                <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-[#C9A449] bg-[#F6F1E7]/50 cursor-pointer hover:bg-[#F6F1E7] text-xs text-[#5A524F]">
                  <Upload className="w-4 h-4 text-[#141210]" />
                  <span>
                    {uploadingImg
                      ? "Optimizing image..."
                      : referenceImageUrl
                      ? "Reference design attached ✓"
                      : "Click to upload reference jewellery photo (JPG/PNG/WebP)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}

          {showPreferredDate && (
            <div>
              <label className="block text-xs font-semibold text-[#141210] mb-1">
                Preferred Showroom Visit Date
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#141210] mb-1">
              Details / Message
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                productName
                  ? `Enquiry regarding ${productName}...`
                  : "Tell us your requirements, weight preference, or appointment time..."
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/50 bg-[#FDFBF6] text-sm focus:outline-none focus:ring-2 focus:ring-[#141210]/25"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#141210] to-[#171411] text-white text-sm font-bold tracking-wide hover:from-[#29231D] hover:to-[#1E1A15] shadow-md transition-all disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Enquiry"}
          </button>
        </form>
      )}
    </div>
  );
}
