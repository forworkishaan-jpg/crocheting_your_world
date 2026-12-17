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
const PHONE_RE = /^[+\d][\d\s\-()]{4,19}$/;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json(405, { error: "Method not allowed" });
  }

  let adminClient: ReturnType<typeof createClient> | null = null;
  try {
    adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const limited = await checkRateLimit(adminClient);
    if (limited) {
      return json(429, {
        error: "Too many enquiries submitted. Please try again later.",
      });
    }

    const payload = await req.json();

    // honeypot: real users never fill this hidden field
    if (typeof payload.website === "string" && payload.website.trim() !== "") {
      return json(200, { ok: true }); // silently swallow bots
    }

    const name = typeof payload.customer_name === "string" ? payload.customer_name.trim() : "";
    const email = typeof payload.customer_email === "string" ? payload.customer_email.trim() : "";
    const phone = typeof payload.customer_phone === "string" ? payload.customer_phone.trim() : "";
    const message = typeof payload.message === "string" ? payload.message.trim() : "";
    const quantityRaw =
      payload.quantity === null || payload.quantity === undefined || payload.quantity === ""
        ? null
        : Number(payload.quantity);
    const productId =
      typeof payload.product_id === "string" && payload.product_id.length === 36
        ? payload.product_id
        : null;

    const errors: Record<string, string> = {};
    if (!name || name.length > 120) errors.customer_name = "Please enter your name.";
    // phone-only enquiries: email optional, phone REQUIRED
    if (!phone || !PHONE_RE.test(phone)) {
      errors.customer_phone = "Please enter a valid phone number.";
    } else if (phone.length > 40) {
      errors.customer_phone = "Phone number is too long.";
    }
    if (email && !EMAIL_RE.test(email)) errors.customer_email = "Please enter a valid email address.";
    if (!message || message.length > 5000) errors.message = "Please enter a message.";
    if (quantityRaw !== null && (!Number.isFinite(quantityRaw) || quantityRaw < 1 || quantityRaw > 100000)) {
      errors.quantity = "Quantity must be a positive number.";
    }
    if (Object.keys(errors).length > 0) {
      return json(422, { error: "Please check the highlighted fields.", fields: errors });
    }

    // look up product server-side; never trust client-supplied product data
    let product: { id: string; name: string; sku: string | null; slug: string } | null = null;
    if (productId) {
      const { data } = await adminClient
        .from("products")
        .select("id, name, sku, slug, status")
        .eq("id", productId)
        .eq("status", "active")
        .maybeSingle();
      product = data;
      if (!product) {
        return json(422, { error: "Product not found." });
      }
    }

    // insert with service role so the row persists even if email fails
    const { data: enquiry, error: insertError } = await adminClient
      .from("enquiries")
      .insert({
        product_id: product?.id ?? null,
        customer_name: name,
        customer_email: email || null,
        customer_phone: phone,
        quantity: quantityRaw,
        message,
        status: "new",
        email_delivery_status: "pending",
      })
      .select("id, created_at")
      .single();

    if (insertError || !enquiry) {
      console.error("enquiry insert failed", insertError);
      return json(500, { error: "Could not save your enquiry. Please try again." });
    }

    // resolve owner email: settings first, env fallback
    const { data: settings } = await adminClient
      .from("site_settings")
      .select("business_name, contact_email")
      .eq("id", 1)
      .maybeSingle();

    const ownerEmail = settings?.contact_email || Deno.env.get("OWNER_EMAIL") || "";
    const from = Deno.env.get("EMAIL_FROM") || "onboarding@resend.dev";
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const siteUrl = Deno.env.get("SITE_URL") || "";
    const businessName = settings?.business_name || "Crochetting Your World";

    const productLine = product
      ? `<tr><td style="padding:6px 12px;color:#6b7280;">Product</td><td style="padding:6px 12px;font-weight:600;">${escapeHtml(product.name)}</td></tr>
<tr><td style="padding:6px 12px;color:#6b7280;">Product Code</td><td style="padding:6px 12px;">${escapeHtml(product.sku || "N/A")}</td></tr>`
      : "";

    const productLink = product
      ? siteUrl
        ? `<tr><td style="padding:6px 12px;color:#6b7280;">Product Page</td><td style="padding:6px 12px;"><a href="${siteUrl}/product/${product.slug}" style="color:#0f766e;">${siteUrl}/product/${product.slug}</a></td></tr>`
        : ""
      : "";

    const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
  <div style="background:#0f766e;padding:20px 24px;">
    <h1 style="color:#ffffff;font-size:18px;margin:0;">New Product Enquiry${product ? ` - ${escapeHtml(product.name)}` : ""}</h1>
    <p style="color:#ccfbf1;font-size:13px;margin:4px 0 0;">${escapeHtml(businessName)}</p>
  </div>
  <div style="padding:24px;">
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      ${productLine}
      ${productLink}
      <tr><td style="padding:6px 12px;color:#6b7280;">Customer</td><td style="padding:6px 12px;font-weight:600;">${escapeHtml(name)}</td></tr>
      <tr><td style="padding:6px 12px;color:#6b7280;">Phone (call this customer)</td><td style="padding:6px 12px;font-weight:600;"><a href="tel:${escapeHtml(phone)}" style="color:#0f766e;">${escapeHtml(phone)}</a></td></tr>
      ${email ? `<tr><td style="padding:6px 12px;color:#6b7280;">Email</td><td style="padding:6px 12px;"><a href="mailto:${escapeHtml(email)}" style="color:#0f766e;">${escapeHtml(email)}</a></td></tr>` : ""}
      ${quantityRaw ? `<tr><td style="padding:6px 12px;color:#6b7280;">Quantity</td><td style="padding:6px 12px;">${escapeHtml(String(quantityRaw))}</td></tr>` : ""}
      <tr><td style="padding:6px 12px;color:#6b7280;">Date</td><td style="padding:6px 12px;">${new Date(enquiry.created_at).toUTCString()}</td></tr>
    </table>
    <div style="margin-top:16px;padding:16px;background:#f9fafb;border-radius:6px;">
      <p style="margin:0 0 8px;font-weight:600;font-size:13px;color:#374151;">Customer message</p>
      <p style="margin:0;font-size:14px;color:#111827;white-space:pre-wrap;">${escapeHtml(message)}</p>
    </div>
  </div>
</div>`;

    if (!resendKey) {
      await markDelivery(adminClient, enquiry.id, "failed", "RESEND_API_KEY not configured");
      return json(200, {
        ok: true,
        emailSent: false,
        enquiryId: enquiry.id,
        warning:
          "Your enquiry has been saved. Email notification could not be sent because the email provider is not configured.",
      });
    }

    if (!ownerEmail || !EMAIL_RE.test(ownerEmail)) {
      await markDelivery(adminClient, enquiry.id, "failed", "Owner notification email not configured");
      return json(200, {
        ok: true,
        emailSent: false,
        enquiryId: enquiry.id,
        warning:
          "Your enquiry has been saved. The site owner will review it in the dashboard because notification email is not yet configured.",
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
        subject: `New Product Enquiry${product ? ` - ${product.name}` : ""}`,
        html,
      }),
    });

    if (resendResp.ok) {
      const { data: sent } = await resendResp.json();
      await markDelivery(adminClient, enquiry.id, "sent", null);
      return json(200, { ok: true, emailSent: true, emailId: sent?.id ?? null, enquiryId: enquiry.id });
    }

    const errBody = await resendResp.text();
    console.error("resend email failed", resendResp.status, errBody);
    await markDelivery(adminClient, enquiry.id, "failed", `Resend ${resendResp.status}: ${errBody.slice(0, 500)}`);
    return json(200, {
      ok: true,
      emailSent: false,
      enquiryId: enquiry.id,
      warning:
        "Your enquiry has been saved. Email notification failed, but the site owner can see it in the dashboard.",
    });
  } catch (err) {
    console.error("send-enquiry-email error", err);
    return json(500, { error: "Something went wrong. Please try again." });
  }
});

async function markDelivery(
  adminClient: NonNullable<typeof adminClient>,
  enquiryId: string,
  status: "sent" | "failed",
  error: string | null,
) {
  const { error: updateError } = await adminClient
    .from("enquiries")
    .update({ email_delivery_status: status, email_error: error })
    .eq("id", enquiryId);
  if (updateError) {
    console.error("delivery status update failed", updateError);
  }
}

async function checkRateLimit(adminClient: ReturnType<typeof createClient>): Promise<boolean> {
  const windowStart = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count, error } = await adminClient
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .gte("created_at", windowStart);
  if (error) {
    console.error("rate limit check failed", error);
    return false; // fail open rather than block real customers
  }
  return (count ?? 0) >= 20;
}
