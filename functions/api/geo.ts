// functions/api/geo.ts — Global Nearest Airport Detection (Cloudflare Geo + Travelpayouts)
interface CfRequest extends Request {
  cf?: {
    country?: string;
    city?: string;
    latitude?: string;
    longitude?: string;
    timezone?: string;
  };
}

interface AirportInfo {
  code: string;
  city: string;
  country: string;
  name: string;
}

interface GeoResponse {
  ok: boolean;
  isBangladesh: boolean;
  country: string;
  airport: AirportInfo | null;
}

interface PlaceItem {
  code?: string;
  type?: string;
  name?: string;
  city_code?: string;
  city_name?: string;
  country_name?: string;
  country_code?: string;
  main_airport_name?: string;
}

const MAX_GEO_BUDGET_MS = 3500;

const isPublicIpv4 = (ip: string): boolean => {
  const m = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return false;
  const octets = m.slice(1).map(Number);
  if (octets.some((o) => o < 0 || o > 255)) return false;
  const [a, b] = octets;
  if (a === 0 || a === 10 || a === 127) return false;
  if (a === 100 && b >= 64 && b <= 127) return false; // CGNAT
  if (a === 169 && b === 254) return false; // Link-local
  if (a === 172 && b >= 16 && b <= 31) return false; // 172.16.0.0/12
  if (a === 192 && b === 168) return false; // 192.168.0.0/16
  if (a >= 224) return false; // Multicast / reserved
  return true;
};

const isPublicIpAddress = (rawIp: string): boolean => {
  const ip = rawIp.trim().toLowerCase().split('%')[0];
  if (!ip) return false;

  if (ip.startsWith('::ffff:')) {
    const v4 = ip.slice('::ffff:'.length);
    if (v4.includes('.')) return isPublicIpv4(v4);
  }
  if (ip.includes('.')) return isPublicIpv4(ip);

  if (ip === '::' || ip === '::1') return false;
  if (/^f[cd][0-9a-f]{2}:/.test(ip)) return false; // fc00::/7 (ULA)
  if (/^fe[89ab][0-9a-f]:/.test(ip)) return false; // fe80::/10 (Link-local)
  return ip.includes(':');
};

const fetchJsonWithTimeout = async <T>(url: string, timeoutMs = 1800): Promise<T | null> => {
  if (timeoutMs < 250) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json().catch(() => null)) as T | null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

const resolvePrimaryAirport = async (
  term: string,
  countryCode: string,
  preferredCityOrIata = '',
  timeoutMs = 1500
): Promise<AirportInfo | null> => {
  if (!term || timeoutMs < 250) return null;
  const list = await fetchJsonWithTimeout<PlaceItem[]>(
    `https://autocomplete.travelpayouts.com/places2?locale=en&types[]=airport&term=${encodeURIComponent(term)}`,
    timeoutMs
  );
  if (!Array.isArray(list) || list.length === 0) return null;

  const cc = countryCode.toUpperCase();
  const pref = preferredCityOrIata.toUpperCase();

  // Prefer matching exact IATA or city_code within the detected country
  const match =
    list.find(
      (item) =>
        item.code &&
        (!cc || String(item.country_code || '').toUpperCase() === cc) &&
        (String(item.code || '').toUpperCase() === pref ||
          String(item.city_code || '').toUpperCase() === pref)
    ) ||
    list.find(
      (item) =>
        item.code && (!cc || String(item.country_code || '').toUpperCase() === cc)
    );

  if (!match?.code) return null;
  return {
    code: String(match.code).toUpperCase(),
    city: match.city_name || match.name || term,
    country: match.country_name || '',
    name: match.name || `${match.city_name || term} Airport`,
  };
};

export const onRequestGet = async (context: { request: CfRequest }) => {
  const { request } = context;
  const rawCfCountry = String(request.cf?.country || request.headers.get('cf-ipcountry') || '')
    .trim()
    .toUpperCase();
  const cfCountry =
    /^[A-Z]{2}$/.test(rawCfCountry) && rawCfCountry !== 'XX' && rawCfCountry !== 'T1'
      ? rawCfCountry
      : '';
  const cfCity = String(request.cf?.city || '').trim();
  const clientIp = String(request.headers.get('cf-connecting-ip') || '').trim();

  const sendJson = (payload: GeoResponse) =>
    new Response(JSON.stringify(payload), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });

  // 1. Visitors inside Bangladesh -> instant DAC origin
  if (cfCountry === 'BD') {
    return sendJson({
      ok: true,
      isBangladesh: true,
      country: 'BD',
      airport: {
        code: 'DAC',
        city: 'Dhaka',
        country: 'Bangladesh',
        name: 'Hazrat Shahjalal Intl',
      },
    });
  }

  const deadline = Date.now() + MAX_GEO_BUDGET_MS;
  const remainingTimeout = (capMs: number) => Math.min(capMs, deadline - Date.now());

  let detectedCountry = cfCountry;
  let resolvedAirport: AirportInfo | null = null;

  // 2. Travelpayouts IP Geolocation (returns nearest city/airport within 1,000 km for any country)
  if (isPublicIpAddress(clientIp)) {
    const whereami = await fetchJsonWithTimeout<{
      iata?: string;
      name?: string;
      country_name?: string;
      country_code?: string;
      accuracy?: string;
    }>(
      `https://www.travelpayouts.com/whereami?locale=en&ip=${encodeURIComponent(clientIp)}`,
      remainingTimeout(1800)
    );

    const rawWCountry = String(whereami?.country_code || '').trim().toUpperCase();
    const wCountry =
      /^[A-Z]{2}$/.test(rawWCountry) && rawWCountry !== 'XX' && rawWCountry !== 'T1'
        ? rawWCountry
        : '';

    if (wCountry === 'BD' && (!cfCountry || cfCountry === 'BD')) {
      return sendJson({
        ok: true,
        isBangladesh: true,
        country: 'BD',
        airport: {
          code: 'DAC',
          city: 'Dhaka',
          country: 'Bangladesh',
          name: 'Hazrat Shahjalal Intl',
        },
      });
    }

    if (
      whereami?.iata &&
      whereami.accuracy &&
      ['city', 'nearest_city', 'country'].includes(whereami.accuracy)
    ) {
      const iata = String(whereami.iata).trim().toUpperCase();
      const cityName = String(whereami.name || iata).trim();
      const countryName = String(whereami.country_name || '').trim();
      if (!detectedCountry && wCountry) detectedCountry = wCountry;

      // Convert city codes (e.g. LON -> LHR, NYC -> JFK) or fetch real airport full name
      resolvedAirport = await resolvePrimaryAirport(
        cityName,
        detectedCountry,
        iata,
        remainingTimeout(1400)
      );
      if (!resolvedAirport && cityName.toUpperCase() !== iata) {
        resolvedAirport = await resolvePrimaryAirport(
          iata,
          detectedCountry,
          iata,
          remainingTimeout(1200)
        );
      }
      if (!resolvedAirport) {
        resolvedAirport = {
          code: iata,
          city: cityName,
          country: countryName,
          name: `${cityName} Airport`,
        };
      }
    }
  }

  // 3. Fallback: Cloudflare cfCity or cfCountry -> Travelpayouts places2
  if (!resolvedAirport && (cfCity || detectedCountry)) {
    let countryName = '';
    if (detectedCountry && /^[A-Z]{2}$/.test(detectedCountry)) {
      try {
        countryName = new Intl.DisplayNames(['en'], { type: 'region' }).of(detectedCountry) || '';
      } catch {}
    }

    if (cfCity) {
      resolvedAirport = await resolvePrimaryAirport(
        cfCity,
        detectedCountry,
        '',
        remainingTimeout(1400)
      );
    }
    if (!resolvedAirport && countryName && countryName.toLowerCase() !== cfCity.toLowerCase()) {
      resolvedAirport = await resolvePrimaryAirport(
        countryName,
        detectedCountry,
        '',
        remainingTimeout(1200)
      );
    }
  }

  return sendJson({
    ok: Boolean(resolvedAirport),
    isBangladesh: false,
    country: detectedCountry || 'INTL',
    airport: resolvedAirport,
  });
};
