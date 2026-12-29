import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const PROJECT_URL = Deno.env.get("SUPABASE_URL") ?? "";
const TABLE = "speak_with_us_inquiries";
const SERVICES = new Set([
  "Fully Customized Menu", "Luxury Dine-in Menu", "MDF Series Menu",
  "Waterproof Menu (NTR)", "Acrylic Menu", "Pool Side Menu",
  "Premium Wiro Menu", "Changeable Menu", "Bar & Drink Menu", "Food Court Menus",
]);
const QUANTITIES = new Set([15, 25, 30, 40, 50, 70, 100]);
const COUNTRY_CODES = new Set(["+91", "+971", "+44", "+1", "+61", "+966", "+65"]);

function response(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Cache-Control": "no-store",
    },
  });
}

function secretKey(): string {
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  return keys.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
}

function hasPublishableKey(request: Request): boolean {
  const supplied = request.headers.get("apikey");
  if (!supplied) return false;
  const keys = Object.values(JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}"));
  const legacyKey = Deno.env.get("SUPABASE_ANON_KEY");
  return keys.includes(supplied) || supplied === legacyKey;
}

async function database(path: string, method = "GET", body?: unknown): Promise<any> {
  const key = secretKey();
  if (!PROJECT_URL || !key) throw new Error("Database is not configured.");
  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  const result = await fetch(`${PROJECT_URL}/rest/v1/${TABLE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!result.ok) throw new Error(`Database request failed (${result.status}).`);
  const text = await result.text();
  return text ? JSON.parse(text) : null;
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return response({ ok: true });
  if (request.method !== "POST") return response({ error: "Method not allowed." }, 405);
  if (!hasPublishableKey(request)) return response({ error: "Unauthorized." }, 401);

  const raw = await request.text();
  if (raw.length > 6000) return response({ error: "Request is too large." }, 413);
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(raw);
  } catch {
    return response({ error: "Invalid request." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return response({ error: "Invalid request." }, 400);
  }
  // This field is visually hidden from visitors and catches simple automated submissions.
  if (input.company_url) return response({ ok: true });

  const submissionId = typeof input.submission_id === "string" ? input.submission_id : "";
  const name = typeof input.name === "string"
    ? input.name.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim()
    : "";
  const countryCode = typeof input.country_code === "string" ? input.country_code : "";
  const phone = typeof input.phone === "string" ? input.phone.replace(/\s/g, "") : "";
  const service = typeof input.service === "string" ? input.service : "";
  const quantity = input.quantity;
  const message = typeof input.message === "string" ? input.message.trim() : "";

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId) ||
    name.length < 2 || name.length > 100 || !COUNTRY_CODES.has(countryCode) ||
    !/^[0-9]{7,15}$/.test(phone) || !SERVICES.has(service) ||
    typeof quantity !== "number" || !QUANTITIES.has(quantity) || message.length > 800) {
    return response({ error: "Please check the enquiry details and try again." }, 400);
  }

  try {
    const existing = await database(
      `?client_submission_id=eq.${submissionId}&select=id,full_name,country_code,phone_number,service,quantity,message`,
    );
    const row = existing?.[0];
    if (row && (row.full_name !== name || row.country_code !== countryCode ||
      row.phone_number !== phone || row.service !== service || row.quantity !== quantity ||
      row.message !== message)) return response({ error: "Invalid request." }, 409);
    if (row) return response({ ok: true });

    const since = encodeURIComponent(new Date(Date.now() - 60 * 60 * 1000).toISOString());
    const recent = await database(
      `?country_code=eq.${encodeURIComponent(countryCode)}&phone_number=eq.${phone}&created_at=gte.${since}&select=id&limit=3`,
    );
    if (recent.length >= 3) return response({ error: "Please wait before submitting another enquiry." }, 429);
    const created = await database("?select=id", "POST", {
      client_submission_id: submissionId,
      full_name: name,
      country_code: countryCode,
      phone_number: phone,
      service,
      quantity,
      message,
    });
    if (!created?.[0]?.id) throw new Error("Inquiry could not be saved.");
    return response({ ok: true });
  } catch (error) {
    console.error("Inquiry submission failed:", error);
    return response({ error: "We could not submit your enquiry right now. Please try again." }, 500);
  }
});
