// functions/api/alerts.js — Cloudflare Pages Function for Price Alerts (Rate-Limited + KV-Safe)

const ALLOWED_CURRENCIES = new Set([
  'GBP', 'USD', 'CAD', 'EUR', 'AUD', 'NZD', 'CHF',
  'SGD', 'MYR', 'AED', 'SAR', 'QAR', 'JPY', 'BDT',
]);

const jsonResponse = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });

export async function onRequestPost(context) {
  const { request, env } = context;
  const reqUrl = new URL(request.url);

  // 1. Basic Cross-Site Origin Check
  const originHeader = request.headers.get('Origin');
  if (originHeader) {
    try {
      const originHost = new URL(originHeader).hostname;
      const isAllowedHost =
        originHost === reqUrl.hostname ||
        originHost === 'dhakaflights.com' ||
        originHost.endsWith('.dhakaflights.com') ||
        originHost.endsWith('.pages.dev') || // চাইলে নির্দিষ্ট প্রোজেক্ট ডোমেইনে সীমাবদ্ধ করতে পারেন
        originHost === 'localhost' ||
        originHost === '127.0.0.1';
      if (!isAllowedHost) {
        return jsonResponse({ error: 'Forbidden origin.' }, 403);
      }
    } catch {
      return jsonResponse({ error: 'Invalid origin header.' }, 403);
    }
  }

  // 2. Free Edge Cache Rate Limiting (Max 5 submissions per IP per 10 minutes — 0 KV writes)
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const bucket = Math.floor(Date.now() / 600000);
  const rlKey = new Request(
    `https://rate-limit.dhakaflights.internal/alerts/${bucket}/${encodeURIComponent(ip)}`,
    { method: 'GET' }
  );

  let attemptCount = 0;
  try {
    const hit = await caches.default.match(rlKey);
    if (hit) attemptCount = Number(await hit.text()) || 0;
  } catch {}

  if (attemptCount >= 5) {
    return jsonResponse(
      { error: 'Too many alert requests. Please wait a few minutes and try again.' },
      429
    );
  }

  // 3. Parse & Validate Payload
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request.' }, 400);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ error: 'Invalid JSON request.' }, 400);
  }

  // Optional Turnstile Check (Activates automatically if TURNSTILE_SECRET_KEY is set in Cloudflare)
  const turnstileSecret = (env.TURNSTILE_SECRET_KEY || '').trim();
  if (turnstileSecret) {
    const token = String(body?.turnstileToken || '').trim();
    if (!token) {
      return jsonResponse({ error: 'Security verification required.' }, 400);
    }
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: turnstileSecret,
        response: token,
        remoteip: ip,
      }),
    });
    const verifyJson = await verifyRes.json().catch(() => null);
    if (!verifyJson?.success) {
      return jsonResponse({ error: 'Security verification failed. Please try again.' }, 403);
    }
  }

  const origin = typeof body.origin === 'string' ? body.origin.trim().toUpperCase() : '';
  const destination = typeof body.destination === 'string' ? body.destination.trim().toUpperCase() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const rawCurrency = typeof body.currency === 'string' ? body.currency.trim().toUpperCase() : 'USD';
  const currency = ALLOWED_CURRENCIES.has(rawCurrency) ? rawCurrency : 'USD';

  if (!/^[A-Z]{3}$/.test(origin) || !/^[A-Z]{3}$/.test(destination)) {
    return jsonResponse({ error: 'Please provide valid 3-letter airport codes.' }, 400);
  }
  if (origin === destination) {
    return jsonResponse({ error: 'Origin and destination airports cannot be the same.' }, 400);
  }
  if (email.length < 5 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
  }

  let cleanBudget = null;
  if (body.budget !== undefined && body.budget !== null) {
    if (typeof body.budget === 'boolean' || typeof body.budget === 'object') {
      return jsonResponse({ error: 'Please enter a valid target budget.' }, 400);
    }
    const rawBudget = String(body.budget).trim();
    if (rawBudget !== '') {
      const parsedBudget = Number(rawBudget);
      if (!Number.isFinite(parsedBudget) || parsedBudget < 20 || parsedBudget > 10000000) {
        return jsonResponse({ error: 'Please enter a target budget between 20 and 10,000,000.' }, 400);
      }
      const roundedBudget = Math.round(parsedBudget);
      if (roundedBudget < 20 || roundedBudget > 10000000) {
        return jsonResponse({ error: 'Please enter a target budget between 20 and 10,000,000.' }, 400);
      }
      cleanBudget = roundedBudget;
    }
  }

  if (!env.ALERTS_KV) {
    return jsonResponse(
      { error: 'Alert storage (ALERTS_KV) is not bound in Cloudflare Pages yet.' },
      503
    );
  }

  // Record rate-limit count
  context.waitUntil(
    caches.default
      .put(
        rlKey,
        new Response(String(attemptCount + 1), {
          headers: { 'Cache-Control': 'public, max-age=600' },
        })
      )
      .catch(() => {})
  );

  // 4. Avoid redundant KV writes if exact alert already exists
  const key = `alert:${origin}:${destination}:${email}`;
  try {
    const existingRaw = await env.ALERTS_KV.get(key);
    if (existingRaw) {
      const existing = JSON.parse(existingRaw);
      if (
        existing &&
        existing.budget === cleanBudget &&
        (existing.currency || 'USD') === currency
      ) {
        return jsonResponse({
          ok: true,
          message: `Price alert is already active for ${origin} → ${destination}!`,
        });
      }
    }
  } catch {}

  await env.ALERTS_KV.put(
    key,
    JSON.stringify({
      origin,
      destination,
      email,
      budget: cleanBudget,
      currency,
      createdAt: new Date().toISOString(),
    }),
    { expirationTtl: 180 * 86400 }
  );

  return jsonResponse({
    ok: true,
    message: `Price alert activated for ${origin} → ${destination}!`,
  });
}
