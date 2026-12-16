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

    const client = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data } = await client.auth.getClaims(
      authHeader.replace("Bearer ", ""),
    );
    const userId = data?.claims?.sub;

    if (!userId) {
      return json(401, { error: "Not signed in" });
    }

    // sign-in succeeded means the email was confirmed server-side;
    // admin membership is checked by the dashboard against admin_users via RLS.
    return json(200, { ok: true, userId });
  } catch (err) {
    console.error("auth-check error", err);
    return json(500, { error: "Authentication check failed" });
  }
});
