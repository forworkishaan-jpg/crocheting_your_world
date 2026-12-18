import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// delivery target for every contact message; kept server-side so it cannot be tampered with
const CONTACT_INBOX = "crochetingyourworld@gmail.com";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json(405, { error: "Method not allowed" });
  }

  try {
    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (!(await checkRateLimit(adminClient))) {
      return json(429, { error: "Too many messages submitted. Please try again later." });
    }

    const payload = await req.json();

    // honeypot: real users never fill this hidden field
    if (typeof payload.website === "string" && payload.website.trim() !== "") {
      return json(200, { ok: true });
    }

    const name = typeof payload.name === "string" ? payload.name.trim() : "";
    const email = typeof payload.email === "string" ? payload.email.trim() : "";
    const message = typeof payload.message === "string" ? payload.message.trim() : "";

    const errors: Record<string, string> = {};
    if (!name || name.length > 120) errors.name = "Please enter your name.";
    if (!email || !EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";
    if (email.length > 200) errors.email = "Email address is too long.";
    if (!message || message.length > 5000) errors.message = "Please enter a message.";
    if (Object.keys(errors).length > 0) {
      return json(422, { error: "Please check the highlighted fields.", fields: errors });
    }

    const { data: settings } = await adminClient
      .from("site_settings")
      .select("business_name")
      .eq("id", 1)
      .maybeSingle();
    const businessName = settings?.business_name || "Crochetting Your World";

    const ownerEmail = CONTACT_INBOX || Deno.env.get("OWNER_EMAIL") || "";
    const from = Deno.env.get("EMAIL_FROM") || "onboarding@resend.dev";
    const resendKey = Deno.env.get("RESEND_API_KEY");

    const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
  <div style="background:#0f766e;padding:20px 24px;">
    <h1 style="color:#ffffff;font-size:18px;margin:0;">New Contact Message</h1>
    <p style="color:#ccfbf1;font-size:13px;margin:4px 0 0;">${escapeHtml(businessName)} website</p>
  </div>
  <div style="padding:24px;">
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:6px 12px;color:#6b7280;">Name</td><td style="padding:6px 12px;font-weight:600;">${escapeHtml(name)}</td></tr>
      <tr><td style="padding:6px 12px;color:#6b7280;">Email (reply to this visitor)</td><td style="padding:6px 12px;font-weight:600;"><a href="mailto:${escapeHtml(email)}" style="color:#0f766e;">${escapeHtml(email)}</a></td></tr>
      <tr><td style="padding:6px 12px;color:#6b7280;">Date</td><td style="padding:6px 12px;">${new Date().toUTCString()}</td></tr>
    </table>
    <div style="margin-top:16px;padding:16px;background:#f9fafb;border-radius:6px;">
      <p style="margin:0 0 8px;font-weight:600;font-size:13px;color:#374151;">Message</p>
      <p style="margin:0;font-size:14px;color:#111827;white-space:pre-wrap;">${escapeHtml(message)}</p>
    </div>
  </div>
</div>`;

    if (!resendKey) {
      console.error("send-contact-email: RESEND_API_KEY not configured");
      return json(200, {
        ok: false,
        error: "Your message could not be delivered because the email service is not configured yet. Please email us directly.",
      });
    }

    if (!ownerEmail || !EMAIL_RE.test(ownerEmail)) {
      console.error("send-contact-email: recipient email not configured");
      return json(200, {
        ok: false,
        error: "Your message could not be delivered because the recipient address is not configured. Please email us directly.",
      });
    }

    const resendResp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: ownerEmail,
        reply_to: email,
        subject: `New contact message from ${name}`,
        html,
      }),
    });

    if (!resendResp.ok) {
      const errBody = await resendResp.text();
      console.error("send-contact-email resend failed", resendResp.status, errBody);
      return json(200, {
        ok: false,
        error: "Your message could not be delivered right now. Please try again or email us directly.",
      });
    }

    return json(200, { ok: true });
  } catch (err) {
    console.error("send-contact-email error", err);
    return json(500, { error: "Something went wrong. Please try again." });
  }
});

async function checkRateLimit(adminClient: ReturnType<typeof createClient>): Promise<boolean> {
  const windowStart = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count, error } = await adminClient
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .gte("created_at", windowStart);
  if (error) {
    console.error("rate limit check failed", error);
    return false;
  }
  return (count ?? 0) >= 20;
}
