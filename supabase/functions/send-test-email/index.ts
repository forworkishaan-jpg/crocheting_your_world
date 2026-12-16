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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json(405, { error: "Method not allowed" });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return json(401, { error: "Missing authorization" });
    }

    // caller's own JWT: proves who they are without trusting the body
    const anonClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: claimsData } = await anonClient.auth.getClaims(
      authHeader.replace("Bearer ", ""),
    );
    const userId = claimsData?.claims?.sub as string | undefined;
    if (!userId) {
      return json(401, { error: "Not signed in" });
    }

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: adminRow } = await adminClient
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (!adminRow) {
      return json(403, { error: "Not authorized" });
    }

    let body: { to?: string; subject?: string; html?: string };
    try {
      body = await req.json();
    } catch {
      return json(400, { error: "Invalid request body" });
    }

    const to = typeof body.to === "string" ? body.to.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const html = typeof body.html === "string" ? body.html : "";

    if (!to || !EMAIL_RE.test(to)) {
      return json(422, { error: "A valid recipient email address is required" });
    }
    if (!subject || subject.length > 200) {
      return json(422, { error: "A subject line is required" });
    }
    if (!html || html.length > 100_000) {
      return json(422, { error: "Email content is required" });
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) {
      return json(400, {
        error:
          "RESEND_API_KEY is not configured. Add it in Supabase Edge Function secrets and verify your domain at resend.com.",
      });
    }

    const from = Deno.env.get("EMAIL_FROM") || "onboarding@resend.dev";
    const resendResp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html }),
    });

    if (!resendResp.ok) {
      const errBody = await resendResp.text();
      console.error("resend test email failed", resendResp.status, errBody);
      return json(502, {
        error:
          "The email provider rejected the test email. Verify RESEND_API_KEY and that the From address uses a verified domain.",
      });
    }

    const { data: sent } = await resendResp.json();
    return json(200, { ok: true, emailId: sent?.id ?? null });
  } catch (err) {
    console.error("send-test-email error", err);
    return json(500, { error: "Something went wrong. Please try again." });
  }
});
