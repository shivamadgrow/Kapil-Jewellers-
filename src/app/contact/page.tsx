import { Suspense } from "react";
import type { Metadata } from "next";
import { MapPin, Phone, Clock, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { LeadForm } from "@/components/LeadForm";
import { getSiteSettings } from "@/lib/data";
import { buildWhatsAppUrl } from "@/lib/notifications";

export const metadata: Metadata = {
  title: "Contact Kapil Jewellers — Navrangpura, C.G. Road, Ahmedabad",
  description:
    "Visit Kapil Jewellers at Swastik, Bhagwati Chambers, C.G. Road, Navrangpura, Ahmedabad 380009. Open daily till 8:30 PM. Call or WhatsApp +91 94281 11356.",
};

async function ContactContent() {
  const settings = await getSiteSettings();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="rounded-3xl bg-gradient-to-r from-[#5E060C] to-[#8B0A12] text-white p-8 sm:p-12 border border-[#C9A96E]/50">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFB84D] text-[#1E1B1A] text-xs font-bold uppercase">
          <ShieldCheck className="w-3.5 h-3.5" />
          Navrangpura Flagship Showroom
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-3">
          Visit or Contact Kapil Jewellers
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#EFE5D8]/90">
          Retail showroom, B2B wholesale desk, custom craft studio & Govt Approved Valuer
          office under one roof.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-white border border-[#C9A96E]/45 p-6 space-y-4 shadow-xs">
            <h2 className="font-display text-2xl font-bold text-[#8B0A12]">
              Showroom Details
            </h2>
            <div className="space-y-3 text-sm text-[#5A524F]">
              <p className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#8B0A12] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#8B0A12] shrink-0" />
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="font-bold text-[#1E1B1A]">
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#8B0A12] shrink-0" />
                <span>{settings.hours}</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#8B0A12] shrink-0" />
                <span>{settings.email}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <a
                href={settings.googleBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-full bg-[#8B0A12] text-white text-xs font-bold"
              >
                Get Directions
              </a>
              <a
                href={buildWhatsAppUrl(settings.whatsapp, "Namaste Kapil Jewellers!")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#8B0A12] text-[#8B0A12] text-xs font-bold"
              >
                <MessageCircle className="w-4 h-4 text-[#F28C1B]" />
                WhatsApp Chat
              </a>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#C9A96E]/50 h-72 bg-[#F7F1EA]">
            <iframe
              title="Kapil Jewellers Map"
              src={settings.googleMapsEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadForm
            type="CONTACT"
            title="Send Us a Message or Book an Appointment"
            subtitle="Our team responds promptly on call or WhatsApp during showroom hours."
            whatsappNumber={settings.whatsapp}
            showPreferredDate
          />
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading contact page...</div>}>
      <ContactContent />
    </Suspense>
  );
}
