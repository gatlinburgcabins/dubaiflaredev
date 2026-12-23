// functions/api/deals.js — Travelpayouts v3 Deals (Auto-supports all UAE/Dubai routes)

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

const UAE_AIRPORTS = new Set(['DXB', 'DWC', 'AUH', 'SHJ', 'RKT', 'AAN']);
// Point-to-point regional LCCs that do not operate connecting interline itineraries to UAE
const SELF_TRANSFER_ONLY_CARRIERS = new Set(['U2', 'FR', 'LS', 'VY']);
const MAX_CACHE_AGE_MS = 72 * 3600 * 1000;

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
  INR: '₹',
  PKR: 'Rs ',
  JPY: '¥',
  BDT: '৳',
};

const AIRLINE_NAMES = {
  EK: 'Emirates', FZ: 'flydubai', EY: 'Etihad Airways', G9: 'Air Arabia',
  BG: 'Biman Bangladesh Airlines', BS: 'US-Bangla Airlines',
  QR: 'Qatar Airways', TK: 'Turkish Airlines', SQ: 'Singapore Airlines',
  SV: 'Saudia', BA: 'British Airways', VS: 'Virgin Atlantic',
  AC: 'Air Canada', AZ: 'ITA Airways', LH: 'Lufthansa', AF: 'Air France',
  KL: 'KLM', LX: 'SWISS', OS: 'Austrian Airlines', SN: 'Brussels Airlines',
  EW: 'Eurowings', DE: 'Condor', FR: 'Ryanair', U2: 'easyJet', LS: 'Jet2.com',
  W6: 'Wizz Air', W9: 'Wizz Air UK', PC: 'Pegasus Airlines', VY: 'Vueling',
  IB: 'Iberia', TP: 'TAP Air Portugal', SK: 'SAS', AY: 'Finnair',
  LO: 'LOT Polish Airlines', MH: 'Malaysia Airlines', CX: 'Cathay Pacific', TG: 'Thai Airways',
  TR: 'Scoot', AK: 'AirAsia', D7: 'AirAsia X', FD: 'Thai AirAsia',
  OD: 'Batik Air', QF: 'Qantas', GF: 'Gulf Air', WY: 'Oman Air',
  KU: 'Kuwait Airways', J9: 'Jazeera Airways', XY: 'flynas', F3: 'flyadeal',
  OV: 'SalamAir', AI: 'Air India', IX: 'Air India Express', '6E': 'IndiGo',
  SG: 'SpiceJet', QP: 'Akasa Air', CA: 'Air China', CZ: 'China Southern',
  MU: 'China Eastern', MF: 'XiamenAir', HU: 'Hainan Airlines',
  UL: 'SriLankan Airlines', '8D': 'FitsAir', ET: 'Ethiopian Airlines', MS: 'EgyptAir',
  RJ: 'Royal Jordanian', KQ: 'Kenya Airways', AT: 'Royal Air Maroc', AA: 'American Airlines',
  DL: 'Delta Air Lines', UA: 'United Airlines', B6: 'JetBlue', WS: 'WestJet',
  TS: 'Air Transat', KE: 'Korean Air', OZ: 'Asiana Airlines', JL: 'Japan Airlines',
  NH: 'ANA', VN: 'Vietnam Airlines', PR: 'Philippine Airlines', GA: 'Garuda Indonesia',
  PK: 'PIA', PA: 'Airblue', ER: 'SereneAir', '9P': 'Fly Jinnah',
  KB: 'Drukair', H9: 'Himalaya Airlines', RA: 'Nepal Airlines', SU: 'Aeroflot',
  BT: 'airBaltic', HV: 'Transavia',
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

const formatDateShort = (isoStr, currentDubaiYear) => {
  if (!isoStr || typeof isoStr !== 'string') return '';
  const datePart = isoStr.slice(0, 10);
  const d = new Date(`${datePart}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return datePart;
  const sameYear = d.getUTCFullYear() === currentDubaiYear;
  return d.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
    timeZone: 'UTC',
  });
};

const mapDealItem = (item, currencyUpper, searchHost, currentDubaiYear) => {
  const orig = String(item.origin_airport || item.origin || '').toUpperCase();
  const dest = String(item.destination_airport || item.destination || 'DXB').toUpperCase();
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
    departLabel: formatDateShort(depISO, currentDubaiYear),
    returnLabel: formatDateShort(retISO, currentDubaiYear),
    stops: Number.isFinite(transfers) ? transfers : 0,
    returnStops: item.return_transfers != null ? Number(item.return_transfers) : null,
    durationText: formatDuration(durationMins),
    searchUrl,
  };
};

const fetchTravelpayouts = async (token, paramsObj, todayDubaiISO, maxStops = 1, expectedDest = '') => {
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

    return json.data.filter((item) => {
      if (!item || !item.price || Number(item.price) <= 0) return false;

      const outStops = Number(item.transfers ?? 0);
      const retStops = item.return_transfers != null ? Number(item.return_transfers) : 0;
      if (outStops > maxStops || retStops > maxStops) return false;

      const code = String(item.airline || '').toUpperCase();
      if ((outStops >= 1 || retStops >= 1) && SELF_TRANSFER_ONLY_CARRIERS.has(code)) {
        return false;
      }

      if (expectedDest && item.destination_airport) {
        if (String(item.destination_airport).toUpperCase() !== expectedDest) return false;
      }

      if (item.found_at) {
        const foundMs = Date.parse(String(item.found_at));
        if (Number.isFinite(foundMs) && nowMs - foundMs > MAX_CACHE_AGE_MS) return false;
      }

      if (item.expires_at) {
        const expMs = Date.parse(String(item.expires_at));
        if (Number.isFinite(expMs) && expMs < nowMs) return false;
      }
      if (item.departure_at && String(item.departure_at).slice(0, 10) < todayDubaiISO) {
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

const dedupeAndSort = (items, currencyUpper, searchHost, currentDubaiYear, limit = 6) => {
  const seen = new Set();
  const uniqueMapped = [];
  const sorted = [...items].sort((a, b) => Number(a.price) - Number(b.price));

  for (const raw of sorted) {
    const mapped = mapDealItem(raw, currencyUpper, searchHost, currentDubaiYear);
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
  const dest = (url.searchParams.get('dest') || 'DXB')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 3);
  const rawCurrency = (url.searchParams.get('currency') || 'GBP')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 3);
  const currencyUpper = CURRENCY_SYMBOLS[rawCurrency] ? rawCurrency : 'USD';
  const currencyLower = currencyUpper.toLowerCase();

  const isValidRoute =
    /^[A-Z]{3}$/.test(rawOrigin) &&
    /^[A-Z]{3}$/.test(dest) &&
    rawOrigin !== dest &&
    (UAE_AIRPORTS.has(dest) || UAE_AIRPORTS.has(rawOrigin));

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

  const todayDubai = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(new Date());
  const currentDubaiYear = Number(todayDubai.slice(0, 4));
  const cache = caches.default;
  const cacheKey = new Request(
    `${url.origin}/api/deals?origin=${rawOrigin}&dest=${dest}&currency=${currencyUpper}&d=${todayDubai}&v=8`,
    { method: 'GET' }
  );
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const queryOrigin = CITY_HUB_MAP[rawOrigin] || rawOrigin;
  const queryDest = CITY_HUB_MAP[dest] || dest;
  const expectedDest = queryDest === dest ? dest : '';
  const searchHost = (env.WHITE_LABEL_URL || 'https://search.dubaifares.com').replace(/\/$/, '');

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
      todayDubai,
      1,
      expectedDest
    ),
    fetchTravelpayouts(
      env.TRAVELPAYOUTS_TOKEN,
      { ...baseParams, one_way: 'true', direct: 'false', limit: '30' },
      todayDubai,
      1,
      expectedDest
    ),
    fetchTravelpayouts(
      env.TRAVELPAYOUTS_TOKEN,
      { ...baseParams, one_way: 'false', direct: 'true', limit: '20' },
      todayDubai,
      0,
      expectedDest
    ),
  ]);

  let roundRaw = roundRes.status === 'fulfilled' ? roundRes.value : [];
  let onewayRaw = onewayRes.status === 'fulfilled' ? onewayRes.value : [];
  let directRaw = directRoundRes.status === 'fulfilled' ? directRoundRes.value : [];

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
        todayDubai,
        1,
        dest
      ),
      fetchTravelpayouts(
        env.TRAVELPAYOUTS_TOKEN,
        { ...exactParams, one_way: 'true', direct: 'false', limit: '20' },
        todayDubai,
        1,
        dest
      ),
    ]);
    roundRaw = r2.status === 'fulfilled' ? r2.value : [];
    onewayRaw = o2.status === 'fulfilled' ? o2.value : [];
  }

  if (directRaw.length === 0) {
    directRaw = await fetchTravelpayouts(
      env.TRAVELPAYOUTS_TOKEN,
      { ...baseParams, one_way: 'true', direct: 'true', limit: '15' },
      todayDubai,
      0,
      expectedDest
    );
  }

  const tabs = {
    round: dedupeAndSort(roundRaw, currencyUpper, searchHost, currentDubaiYear, 6),
    oneway: dedupeAndSort(onewayRaw, currencyUpper, searchHost, currentDubaiYear, 6),
    direct: dedupeAndSort(directRaw, currencyUpper, searchHost, currentDubaiYear, 6),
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

  const cacheSeconds = totalDeals === 0 ? 300 : 1800;
  const response = jsonResponse(payload, 200, {
    'Cache-Control': `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}`,
  });

  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
