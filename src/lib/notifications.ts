export function buildWhatsAppUrl(
  whatsappNumber: string,
  message: string
): string {
  const digits = whatsappNumber.replace(/\D/g, "") || "919725816464";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export async function dispatchLeadNotifications(lead: {
  id: string;
  type: string;
  name: string;
  phone: string;
  email?: string | null;
  productName?: string | null;
  message?: string | null;
  estimatedValue?: number | null;
}) {
  const tasks: Promise<unknown>[] = [];

  if (process.env.RESEND_API_KEY && process.env.ALERT_EMAIL_TO) {
    tasks.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Suvarna Shilpi Jewellers Alerts <alerts@suvarnashilpi.in>",
          to: [process.env.ALERT_EMAIL_TO],
          subject: `[${lead.type}] New Lead: ${lead.name} (${lead.phone})`,
          text: [
            `Lead ID: ${lead.id}`,
            `Type: ${lead.type}`,
            `Name: ${lead.name}`,
            `Phone: ${lead.phone}`,
            lead.email ? `Email: ${lead.email}` : null,
            lead.productName ? `Product: ${lead.productName}` : null,
            lead.estimatedValue ? `Estimated Value: INR ${lead.estimatedValue}` : null,
            lead.message ? `Message: ${lead.message}` : null,
          ]
            .filter(Boolean)
            .join("\n"),
        }),
      }).catch((err) => console.error("Email alert failed:", err))
    );
  }

  if (process.env.WHATSAPP_WEBHOOK_URL) {
    tasks.push(
      fetch(process.env.WHATSAPP_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      }).catch((err) => console.error("WhatsApp webhook failed:", err))
    );
  }

  await Promise.allSettled(tasks);
}
