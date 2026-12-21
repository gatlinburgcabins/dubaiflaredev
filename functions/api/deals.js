// functions/api/deals.js — Travelpayouts v3 Deals (Auto-supports all future Bangladesh routes)

const CITY_HUB_MAP = {
  LHR: 'LON', LGW: 'LON', STN: 'LON', LCY: 'LON', LTN: 'LON',
  JFK: 'NYC', EWR: 'NYC', LGA: 'NYC', ORD: 'CHI', MDW: 'CHI',
  IAD: 'WAS', DCA: 'WAS', BWI: 'WAS', DTW: 'DTT', IAH: 'HOU',
  HOU: 'HOU', DFW: 'DFW', BOS: 'BOS', LAX: 'LAX', SFO: 'SFO',
  YYZ: 'YTO', YTZ: 'YTO', YUL: 'YMQ', YVR: 'YVR', YYC: 'YYC',
  FCO: 'ROM', CIA: 'ROM', MXP: 'MIL', LIN: 'MIL', BGY: 'MIL',
  CDG: 'PAR', ORY: 'PAR', ARN: 'STO', OSL: 'OSL', BKK: 'BKK',
  NRT: 'TYO', HND: 'TYO', ICN: 'SEL', GMP: 'SEL', PEK: 'BJS',
  PVG: 'SHA', SHA: 'SHA',
};

const BD_AIRPORTS = new Set(['DAC', 'ZYL', 'CGP', 'CXB', 'JSR', 'RJH', 'SPD', 'BZL']);

const CURRENCY_SYMBOLS = {
  GBP: '£',
  USD: '$',
  CAD: 'CA$',
  AUD: 'A$',
  NZD: 'NZ$',
  EUR: '€',
  CHF: 'CHF ',
  SGD: 'S$',
  MYR: 'RM',
  AED: 'AED ',
  SAR: 'SAR ',
  QAR: 'QAR ',
  JPY: '¥',
  BDT: '৳',
};

const AIRLINE_NAMES = {
  BG: 'Biman Bangladesh Airlines', BS: 'US-Bangla Airlines', VQ: 'NOVOAIR', '2A': 'Air Astra',
  QR: 'Qatar Airways', EK: 'Emirates', TK: 'Turkish Airlines', SQ: 'Singapore Airlines',
  SV: 'Saudia', EY: 'Etihad Airways', BA: 'British Airways', VS: 'Virgin Atlantic',
  AC: 'Air Canada', AZ: 'ITA Airways', LH: 'Lufthansa', AF: 'Air France',
  KL: 'KLM', LX: 'SWISS', OS: 'Austrian Airlines', SN: 'Brussels Airlines',
  EW: 'Eurowings', DE: 'Condor', FR: 'Ryanair', U2: 'easyJet',
  W6: 'Wizz Air', W9: 'Wizz Air UK', PC: 'Pegasus Airlines', VY: 'Vueling',
  IB: 'Iberia', TP: 'TAP Air Portugal', SK: 'SAS', AY: 'Finnair',
  LO: 'LOT Polish Airlines', MH: 'Malaysia Airlines', CX: 'Cathay Pacific', TG: 'Thai Airways',
  TR: 'Scoot', AK: 'AirAsia', D7: 'AirAsia X', FD: 'Thai AirAsia',
  OD: 'Batik Air', QF: 'Qantas', GF: 'Gulf Air', WY: 'Oman Air',
  KU: 'Kuwait Airways', G9: 'Air Arabia', FZ: 'flydubai', J9: 'Jazeera Airways',
  XY: 'flynas', F3: 'flyadeal', OV: 'SalamAir', AI: 'Air India',
  IX: 'Air India Express', '6E': 'IndiGo', SG: 'SpiceJet', CA: 'Air China',
  CZ: 'China Southern', MU: 'China Eastern', MF: 'XiamenAir', HU: 'Hainan Airlines',
  UL: 'SriLankan Airlines', '8D': 'FitsAir', ET: 'Ethiopian Airlines', MS: 'EgyptAir',
  RJ: 'Royal Jordanian', KQ: 'Kenya Airways', AT: 'Royal Air Maroc', AA: 'American Airlines',
  DL: 'Delta Air Lines', UA: 'United Airlines', B6: 'JetBlue', WS: 'WestJet',
  TS: 'Air Transat', KE: 'Korean Air', OZ: 'Asiana Airlines', JL: 'Japan Airlines',
  NH: 'ANA', VN: 'Vietnam Airlines', PR: 'Philippine Airlines', GA: 'Garuda Indonesia',
  PK: 'PIA', KB: 'Drukair', H9: 'Himalaya Airlines', RA: 'Nepal Airlines',
  SU: 'Aeroflot',
};

const jsonResponse = (data, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });

const formatDuration = (minutes) => {
  const mins = Number(minutes);
  if (!Number.isFinite(mins) || mins <= 0) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

const toDDMM = (isoStr) => {
  if (!isoStr || typeof isoStr !== 'string') return '';
  const parts = isoStr.slice(0, 10).split('-');
  return parts.length === 3 ? `${parts[2]}${parts[1]}` : '';
};

// Shows the year only when the date is NOT in the current year
// (e.g. "Nov 01" for this year, "Nov 01, 2027" for next year).
const formatDateShort = (isoStr) => {
  if (!isoStr || typeof isoStr !== 'string') return '';
  const datePart = isoStr.slice(0, 10);
  const d = new Date(`${datePart}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return datePart;
  const sameYear = d.getUTCFullYear() === new Date().getUTCFullYear();
  return d.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
    timeZone: 'UTC',
  });
};

const mapDealItem = (item, currencyUpper, searchHost) => {
  const orig = String(item.origin_airport || item.origin || '').toUpperCase();
  const dest = String(item.destination_airport || item.destination || 'DAC').toUpperCase();
  const airlineCode = String(item.airline || '').toUpperCase();
  const depISO = item.departure_at ? String(item.departure_at).slice(0, 10) : '';
  const retISO = item.return_at ? String(item.return_at).slice(0, 10) : '';
  const depDDMM = toDDMM(depISO);
  const retDDMM = toDDMM(retISO);

  const flightSearch =
    orig && depDDMM && dest ? `${orig}${depDDMM}${dest}${retDDMM}1` : '';

  const searchUrl = flightSearch
    ? `${searchHost}/?flightSearch=${encodeURIComponent(flightSearch)}`
    : searchHost;

  const transfers = Number(item.transfers ?? 0);

  // duration_to = outbound leg only.
  // duration    = total of BOTH directions on a return ticket, so we only
  // fall back to it for one-way tickets (otherwise the time would be ~2x).
  const isRound = Boolean(item.return_at);
  const durTo = Number(item.duration_to || 0);
  const durTotal = Number(item.duration || 0);
  const durationMins = durTo > 0 ? durTo : !isRound && durTotal > 0 ? durTotal : 0;

  return {
    originAirport: orig,
    destAirport: dest,
    airlineCode,
    airlineName: AIRLINE_NAMES[airlineCode] || airlineCode || 'Airline',
    flightNumber: item.flight_number ? `${airlineCode}${item.flight_number}` : '',
    price: Number(item.price || 0),
    currency: currencyUpper,
    symbol: CURRENCY_SYMBOLS[currencyUpper] || '$',
    departDate: depISO,
    returnDate: retISO,
    departLabel: formatDateShort(depISO),
    returnLabel: formatDateShort(retISO),
    stops: Number.isFinite(transfers) ? transfers : 0,
    returnStops: item.return_transfers != null ? Number(item.return_transfers) : null,
    durationText: formatDuration(durationMins),
    searchUrl,
  };
};

const fetchTravelpayouts = async (token, paramsObj, maxStops = 2) => {
  const apiUrl = new URL('https://api.travelpayouts.com/aviasales/v3/prices_for_dates');
  Object.entries(paramsObj).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      apiUrl.searchParams.set(k, String(v));
    }
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(apiUrl.toString(), {
      headers: {
        'X-Access-Token': token,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!res.ok) return [];
    const json = await res.json().catch(() => null);
    if (!json || json.success !== true || !Array.isArray(json.data)) return [];

    const nowMs = Date.now();
    const todayDhakaISO = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
    }).format(new Date(nowMs));

    return json.data.filter((item) => {
      if (!item || !item.price || Number(item.price) <= 0) return false;
      const outStops = Number(item.transfers ?? 0);
      const retStops = item.return_transfers != null ? Number(item.return_transfers) : 0;
      if (outStops > maxStops || retStops > maxStops) return false;

      if (item.expires_at) {
        const expMs = Date.parse(item.expires_at);
        if (Number.isFinite(expMs) && expMs < nowMs) return false;
      }
      if (item.departure_at && String(item.departure_at).slice(0, 10) < todayDhakaISO) {
        return false;
      }
      return true;
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
};

const dedupeAndSort = (items, currencyUpper, searchHost, limit = 6) => {
  const seen = new Set();
  const uniqueMapped = [];
  const sorted = [...items].sort((a, b) => Number(a.price) - Number(b.price));

  for (const raw of sorted) {
    const mapped = mapDealItem(raw, currencyUpper, searchHost);
    const key = `${mapped.airlineCode}-${mapped.originAirport}-${mapped.departDate}-${mapped.returnDate}-${mapped.stops}-${mapped.price}`;
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueMapped.push(mapped);
  }

  const counts = {};
  const primary = [];
  const overflow = [];

  for (const deal of uniqueMapped) {
    const c = counts[deal.airlineCode] || 0;
    if (c < 2) {
      counts[deal.airlineCode] = c + 1;
      primary.push(deal);
    } else {
      overflow.push(deal);
    }
  }

  return [...primary, ...overflow].slice(0, limit);
};

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  const rawOrigin = (url.searchParams.get('origin') || 'LHR')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 3);
  const dest = (url.searchParams.get('dest') || 'DAC')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 3);
  const rawCurrency = (url.searchParams.get('currency') || 'GBP')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 3);
  const currencyUpper = CURRENCY_SYMBOLS[rawCurrency] ? rawCurrency : 'USD';
  const currencyLower = currencyUpper.toLowerCase();

  // Auto-allow any valid 3-letter IATA airport connected to Bangladesh (no manual whitelist edits needed!)
  const isValidRoute =
    /^[A-Z]{3}$/.test(rawOrigin) &&
    /^[A-Z]{3}$/.test(dest) &&
    rawOrigin !== dest &&
    (BD_AIRPORTS.has(dest) || BD_AIRPORTS.has(rawOrigin));

  if (!isValidRoute) {
    return jsonResponse(
      { ok: false, error: 'Unsupported origin or destination airport code.' },
      400,
      { 'Cache-Control': 'no-store' }
    );
  }

  if (!env.TRAVELPAYOUTS_TOKEN) {
    return jsonResponse(
      { ok: false, error: 'TRAVELPAYOUTS_TOKEN is not set in Cloudflare Pages Environment Variables.' },
      503,
      { 'Cache-Control': 'no-store' }
    );
  }

  const todayDhaka = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
  const cache = caches.default;
  const cacheKey = new Request(
    `${url.origin}/api/deals?origin=${rawOrigin}&dest=${dest}&currency=${currencyUpper}&d=${todayDhaka}&v=6`,
    { method: 'GET' }
  );
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  // City-hub mapping works for BOTH directions (e.g. LHR -> LON, and DAC -> LHR searches all of London).
  const queryOrigin = CITY_HUB_MAP[rawOrigin] || rawOrigin;
  const queryDest = CITY_HUB_MAP[dest] || dest;
  const searchHost = (env.WHITE_LABEL_URL || 'https://search.dhakaflights.com').replace(/\/$/, '');

  const baseParams = {
    origin: queryOrigin,
    destination: queryDest,
    currency: currencyLower,
    sorting: 'price',
  };

  const [roundRes, onewayRes, directRoundRes] = await Promise.allSettled([
    fetchTravelpayouts(
      env.TRAVELPAYOUTS_TOKEN,
      { ...baseParams, one_way: 'false', direct: 'false', limit: '30' },
      2
    ),
    fetchTravelpayouts(
      env.TRAVELPAYOUTS_TOKEN,
      { ...baseParams, one_way: 'true', direct: 'false', limit: '30' },
      2
    ),
    fetchTravelpayouts(
      env.TRAVELPAYOUTS_TOKEN,
      { ...baseParams, one_way: 'false', direct: 'true', limit: '20' },
      0
    ),
  ]);

  let roundRaw = roundRes.status === 'fulfilled' ? roundRes.value : [];
  let onewayRaw = onewayRes.status === 'fulfilled' ? onewayRes.value : [];
  let directRaw = directRoundRes.status === 'fulfilled' ? directRoundRes.value : [];

  // Fallback: if the city-hub search returned nothing, retry with the exact airport codes.
  const usedHub = queryOrigin !== rawOrigin || queryDest !== dest;
  if (usedHub && roundRaw.length === 0 && onewayRaw.length === 0) {
    const exactParams = {
      origin: rawOrigin,
      destination: dest,
      currency: currencyLower,
      sorting: 'price',
    };
    const [r2, o2] = await Promise.allSettled([
      fetchTravelpayouts(
        env.TRAVELPAYOUTS_TOKEN,
        { ...exactParams, one_way: 'false', direct: 'false', limit: '20' },
        2
      ),
      fetchTravelpayouts(
        env.TRAVELPAYOUTS_TOKEN,
        { ...exactParams, one_way: 'true', direct: 'false', limit: '20' },
        2
      ),
    ]);
    roundRaw = r2.status === 'fulfilled' ? r2.value : [];
    onewayRaw = o2.status === 'fulfilled' ? o2.value : [];
  }

  if (directRaw.length === 0) {
    directRaw = await fetchTravelpayouts(
      env.TRAVELPAYOUTS_TOKEN,
      { ...baseParams, one_way: 'true', direct: 'true', limit: '15' },
      0
    );
  }

  const tabs = {
    round: dedupeAndSort(roundRaw, currencyUpper, searchHost, 6),
    oneway: dedupeAndSort(onewayRaw, currencyUpper, searchHost, 6),
    direct: dedupeAndSort(directRaw, currencyUpper, searchHost, 6),
  };

  const totalDeals = tabs.round.length + tabs.oneway.length + tabs.direct.length;

  const payload = {
    ok: true,
    origin: rawOrigin,
    queryOrigin,
    destination: dest,
    queryDestination: queryDest,
    currency: currencyUpper,
    symbol: CURRENCY_SYMBOLS[currencyUpper] || '$',
    updatedAt: new Date().toISOString(),
    tabs,
  };

  // Empty results get a SHORT cache (5 min) so we don't hit the Travelpayouts API on every visit.
  // Deals found get a 30 min cache.
  const cacheSeconds = totalDeals === 0 ? 300 : 1800;
  const response = jsonResponse(payload, 200, {
    'Cache-Control': `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}`,
  });

  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
