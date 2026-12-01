import { NextRequest, NextResponse } from "next/server";

// Server-only Hostaway integration; refreshed when production credentials are configured.
export const dynamic = "force-dynamic";
const LISTING_IDS = new Set(["455635", "455631", "455632", "455633"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
type HostawayDay = {
  date?: string; isAvailable?: number | boolean; minimumStay?: number | string | null;
  maximumStay?: number | string | null; closedOnArrival?: number | boolean | null;
  closedOnDeparture?: number | boolean | null;
};

class UpstreamFailure extends Error {
  constructor(readonly status: number) { super("Upstream failure"); }
}
let cachedToken: { value: string; expiresAt: number } | null = null;
const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
async function upstreamJson<T>(url: string, init: RequestInit, deadline: number): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    let response: Response | undefined;
    try {
      if (Date.now() >= deadline) throw new UpstreamFailure(504);
      response = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(Math.max(1, Math.min(3500, deadline - Date.now()))) });
      if (response.ok) return await response.json() as T;
      if (response.status !== 429 && response.status < 500) throw new UpstreamFailure(response.status);
    } catch (error) {
      if (error instanceof SyntaxError) throw new UpstreamFailure(502);
      if (error instanceof UpstreamFailure && error.status < 500 && error.status !== 429) throw error;
    }
    const status = response?.ok ? 504 : response?.status ?? 504;
    if (attempt >= 2 || Date.now() >= deadline) throw new UpstreamFailure(status);
    const retryAfter = response?.headers.get("Retry-After");
    const retryMs = retryAfter ? (/^\d+(?:\.\d+)?$/.test(retryAfter) ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - Date.now()) : 0;
    const delay = Math.max(attempt === 0 ? 300 : 900, Math.min(2000, retryMs || 0));
    if (Date.now() + delay >= deadline) throw new UpstreamFailure(status);
    await pause(delay);
  }
}
async function accessToken(accountId: string, apiKey: string, deadline: number): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;
  const payload = await upstreamJson<{ access_token?: string; expires_in?: number }>("https://api.hostaway.com/v1/accessTokens", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: accountId, client_secret: apiKey, scope: "general" }),
  }, deadline);
  if (!payload.access_token) throw new UpstreamFailure(502);
  const seconds = Number(payload.expires_in);
  if (Number.isFinite(seconds) && seconds > 60) cachedToken = { value: payload.access_token, expiresAt: Date.now() + (seconds - 60) * 1000 };
  return payload.access_token;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const listingId = searchParams.get("listingId") ?? "";
  const startDate = searchParams.get("startDate") ?? "";
  const endDate = searchParams.get("endDate") ?? "";
  if (!LISTING_IDS.has(listingId) || !datePattern.test(startDate) || !datePattern.test(endDate) ||
    !Number.isFinite(Date.parse(startDate)) || !Number.isFinite(Date.parse(endDate)) ||
    startDate > endDate || Date.parse(endDate) - Date.parse(startDate) > 1000 * 86400 * 75) {
    return NextResponse.json({ error: "Invalid calendar request", reason: "invalid_input" }, { status: 400 });
  }
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID;
  const apiKey = process.env.HOSTAWAY_API_KEY;
  if (!accountId || !apiKey) {
    return NextResponse.json({ error: "Hostaway API connection not configured", configured: false, reason: "not_configured" }, { status: 503 });
  }
  try {
    const deadline = Date.now() + 14000;
    const params = new URLSearchParams({ startDate, endDate });
    let payload: { result?: HostawayDay[] };
    for (let refresh = 0; ; refresh++) {
      const token = await accessToken(accountId, apiKey, deadline);
      try {
        payload = await upstreamJson<{ result?: HostawayDay[] }>(`https://api.hostaway.com/v1/listings/${listingId}/calendar?${params}`, {
          headers: { Authorization: `Bearer ${token}` },
        }, deadline);
        break;
      } catch (error) {
        if (error instanceof UpstreamFailure && (error.status === 401 || error.status === 403)) {
          cachedToken = null;
          if (refresh === 0) continue;
        }
        throw error;
      }
    }
    if (!Array.isArray(payload.result)) throw new Error("Invalid Hostaway calendar response");
    const days = payload.result.filter((item) => item.date && datePattern.test(item.date)).map((item) => ({
      date: item.date!,
      available: item.isAvailable === 1 || item.isAvailable === true,
      minimumStay: Math.max(1, Number(item.minimumStay) || 1),
      maximumStay: Math.max(1, Number(item.maximumStay) || 365),
      arrivalAllowed: item.closedOnArrival !== 1 && item.closedOnArrival !== true,
      departureAllowed: item.closedOnDeparture !== 1 && item.closedOnDeparture !== true,
    }));
    return NextResponse.json({ days }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const status = error instanceof UpstreamFailure ? error.status : 502;
    const reason = status === 429 ? "rate_limited" : "upstream_error";
    console.error("Hostaway availability request failed", { reason, status });
    return NextResponse.json({ error: "Live availability temporarily unavailable", reason }, { status: status === 429 ? 429 : 502 });
  }
}
