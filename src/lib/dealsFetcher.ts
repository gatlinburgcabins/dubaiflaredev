// src/lib/dealsFetcher.ts — Build-time Travelpayouts Flight Data API v3 Helper
export interface DealCard {
  originAirport: string;
  destAirport: string;
  airlineCode: string;
  airlineName: string;
  flightNumber: string;
  price: number;
  currency: string;
  symbol: string;
  departDate: string;
  returnDate: string;
  departLabel: string;
  returnLabel: string;
  stops: number;
  returnStops: number | null;
  durationText: string;
  searchUrl: string;
}

export interface RouteDealsResult {
  ok: boolean;
  origin: string;
  queryOrigin: string;
  destination: string;
  queryDestination: string;
  currency: string;
  symbol: string;
  tabs: {
    round: DealCard[];
    oneway: DealCard[];
    direct: DealCard[];
  };
  lowestRound: DealCard | null;
  lowestAny: DealCard | null;
}

const CITY_HUB_MAP: Record<string, string> = {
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

// Fallback blocklist when a route does not pass an explicit allowedAirlines list
const SELF_TRANSFER_ONLY_CARRIERS = new Set(['U2', 'FR', 'LS', 'VY', 'W6', 'W9', 'NK', 'F9', 'AK', 'FD', 'TR']);
const MAX_CACHE_AGE_MS = 72 * 3600 * 1000;

const CURRENCY_SYMBOLS: Record<string, string> = {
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

const AIRLINE_NAMES: Record<string, string> = {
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
  UL: 'SriLankan Airlines', ET: 'Ethiopian Airlines', MS: 'EgyptAir',
  RJ: 'Royal Jordanian', KQ: 'Kenya Airways', AT: 'Royal Air Maroc',
  AA: 'American Airlines', DL: 'Delta Air Lines', UA: 'United Airlines',
  B6: 'JetBlue', WS: 'WestJet', TS: 'Air Transat', KE: 'Korean Air',
  OZ: 'Asiana Airlines', JL: 'Japan Airlines', NH: 'ANA', VN: 'Vietnam Airlines',
  PR: 'Philippine Airlines', GA: 'Garuda Indonesia', PK: 'PIA', PA: 'Airblue',
  ER: 'SereneAir', '9P': 'Fly Jinnah', BT: 'airBaltic', HV: 'Transavia',
};

export const getTravelpayoutsToken = (): string => {
  const procEnv = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  return String(
    procEnv?.TRAVELPAYOUTS_TOKEN || import.meta.env.TRAVELPAYOUTS_TOKEN || ''
  ).trim();
};

const getDubaiISO = (offsetDays = 0): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(
    new Date(Date.now() + offsetDays * 86400000)
  );

const getMonthsInRange = (startISO: string, endISO: string): string[] => {
  const m1 = startISO.slice(0, 7);
  const m2 = endISO.slice(0, 7);
  return m1 === m2 ? [m1] : [m1, m2];
};

const formatDuration = (minutes: unknown): string => {
  const mins = Number(minutes);
  if (!Number.isFinite(mins) || mins <= 0) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

const toDDMM = (isoStr: string): string => {
  if (!isoStr) return '';
  const parts = isoStr.slice(0, 10).split('-');
  return parts.length === 3 ? `${parts[2]}${parts[1]}` : '';
};

const formatDateShort = (isoStr: string): string => {
  if (!isoStr) return '';
  const datePart = isoStr.slice(0, 10);
  const d = new Date(`${datePart}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return datePart;
  const sameYear = d.getUTCFullYear() === new Date().getUTCFullYear();
  return d.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' as const }),
    timeZone: 'UTC',
  });
};

const mapDealItem = (
  item: Record<string, any>,
  currencyUpper: string,
  searchHost: string
): DealCard => {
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
    departLabel: formatDateShort(depISO),
    returnLabel: formatDateShort(retISO),
    stops: Number.isFinite(transfers) ? transfers : 0,
    returnStops: item.return_transfers != null ? Number(item.return_transfers) : null,
    durationText: formatDuration(durationMins),
    searchUrl,
  };
};

const fetchTravelpayouts = async (
  token: string,
  paramsObj: Record<string, string>,
  opts: {
    maxStops: number;
    minISO: string;
    maxISO: string;
    expectedDest: string;
    allowedSet: Set<string> | null;
  }
): Promise<Record<string, any>[]> => {
  const apiUrl = new URL('https://api.travelpayouts.com/aviasales/v3/prices_for_dates');
  Object.entries(paramsObj).forEach(([k, v]) => {
    if (v) apiUrl.searchParams.set(k, v);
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
    const json = (await res.json().catch(() => null)) as {
      success?: boolean;
      data?: Record<string, any>[];
    } | null;
    if (!json || json.success !== true || !Array.isArray(json.data)) return [];

    const nowMs = Date.now();

    return json.data.filter((item) => {
      if (!item || !item.price || Number(item.price) <= 0) return false;

      const outStops = Number(item.transfers ?? 0);
      const retStops = item.return_transfers != null ? Number(item.return_transfers) : 0;
      if (outStops > opts.maxStops || retStops > opts.maxStops) return false;

      const code = String(item.airline || '').toUpperCase();
      if (opts.allowedSet && opts.allowedSet.size > 0) {
        if (!opts.allowedSet.has(code)) return false;
      } else if ((outStops >= 1 || retStops >= 1) && SELF_TRANSFER_ONLY_CARRIERS.has(code)) {
        return false;
      }

      if (opts.expectedDest && item.destination_airport) {
        if (String(item.destination_airport).toUpperCase() !== opts.expectedDest) return false;
      }

      if (item.found_at) {
        const foundMs = Date.parse(String(item.found_at));
        if (Number.isFinite(foundMs) && nowMs - foundMs > MAX_CACHE_AGE_MS) return false;
      }

      if (item.expires_at) {
        const expMs = Date.parse(String(item.expires_at));
        if (Number.isFinite(expMs) && expMs < nowMs) return false;
      }

      const depISO = item.departure_at ? String(item.departure_at).slice(0, 10) : '';
      if (!depISO || depISO < opts.minISO || depISO > opts.maxISO) return false;

      return true;
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
};

const fetchAcrossMonths = async (
  token: string,
  baseParams: Record<string, string>,
  months: string[],
  filterOpts: {
    maxStops: number;
    minISO: string;
    maxISO: string;
    expectedDest: string;
    allowedSet: Set<string> | null;
  }
): Promise<Record<string, any>[]> => {
  const settled = await Promise.allSettled(
    months.map((m) =>
      fetchTravelpayouts(token, { ...baseParams, departure_at: m, limit: '300' }, filterOpts)
    )
  );
  return settled.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
};

const dedupeAndSort = (
  items: Record<string, any>[],
  currencyUpper: string,
  searchHost: string,
  limit = 6
): DealCard[] => {
  const seen = new Set<string>();
  const uniqueMapped: DealCard[] = [];
  const sorted = [...items].sort((a, b) => Number(a.price) - Number(b.price));

  for (const raw of sorted) {
    const mapped = mapDealItem(raw, currencyUpper, searchHost);
    const key = `${mapped.airlineCode}-${mapped.originAirport}-${mapped.departDate}-${mapped.returnDate}-${mapped.stops}-${mapped.price}`;
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueMapped.push(mapped);
  }

  const counts: Record<string, number> = {};
  const primary: DealCard[] = [];
  const overflow: DealCard[] = [];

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

const buildFlightCache = new Map<string, Promise<RouteDealsResult>>();

export const fetchRouteDeals = (opts: {
  origin: string;
  dest?: string;
  currency?: string;
  searchHost?: string;
  allowedAirlines?: string[];
}): Promise<RouteDealsResult> => {
  const rawOrigin = (opts.origin || 'LHR').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  const dest = (opts.dest || 'DXB').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  const rawCurr = (opts.currency || 'GBP').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  const currencyUpper = CURRENCY_SYMBOLS[rawCurr] ? rawCurr : 'USD';
  const symbol = CURRENCY_SYMBOLS[currencyUpper] || '$';

  const allowedList = (opts.allowedAirlines || [])
    .map((c) => String(c || '').trim().toUpperCase())
    .filter((c) => /^[A-Z0-9]{2}$/.test(c));
  const allowedSet = allowedList.length > 0 ? new Set(allowedList) : null;
  const airlinesKey = allowedList.slice().sort().join(',');

  const queryOrigin = CITY_HUB_MAP[rawOrigin] || rawOrigin;
  const queryDest = CITY_HUB_MAP[dest] || dest;
  const expectedDest = queryDest === dest ? dest : '';
  const searchHost = (opts.searchHost || 'https://search.dubaifares.com').replace(/\/$/, '');

  const cacheKey = `${rawOrigin}-${dest}-${currencyUpper}-${airlinesKey}-${searchHost}`;
  const existing = buildFlightCache.get(cacheKey);
  if (existing) return existing;

  const job = (async (): Promise<RouteDealsResult> => {
    const emptyResult: RouteDealsResult = {
      ok: false,
      origin: rawOrigin,
      queryOrigin,
      destination: dest,
      queryDestination: queryDest,
      currency: currencyUpper,
      symbol,
      tabs: { round: [], oneway: [], direct: [] },
      lowestRound: null,
      lowestAny: null,
    };

    const token = getTravelpayoutsToken();
    if (!token) return emptyResult;

    const todayISO = getDubaiISO(0);
    const max30ISO = getDubaiISO(30);
    const months30 = getMonthsInRange(todayISO, max30ISO);

    const currLower = currencyUpper.toLowerCase();
    const baseParams = {
      origin: queryOrigin,
      destination: queryDest,
      currency: currLower,
      sorting: 'price',
    };

    const baseFilter = {
      minISO: todayISO,
      maxISO: max30ISO,
      expectedDest,
      allowedSet,
    };

    let [roundRaw, onewayRaw, directRaw] = await Promise.all([
      fetchAcrossMonths(token, { ...baseParams, one_way: 'false', direct: 'false' }, months30, {
        ...baseFilter,
        maxStops: 1,
      }),
      fetchAcrossMonths(token, { ...baseParams, one_way: 'true', direct: 'false' }, months30, {
        ...baseFilter,
        maxStops: 1,
      }),
      fetchAcrossMonths(token, { ...baseParams, one_way: 'false', direct: 'true' }, months30, {
        ...baseFilter,
        maxStops: 0,
      }),
    ]);

    const usedHub = queryOrigin !== rawOrigin || queryDest !== dest;
    if (usedHub && roundRaw.length === 0 && onewayRaw.length === 0) {
      const exactParams = {
        origin: rawOrigin,
        destination: dest,
        currency: currLower,
        sorting: 'price',
      };
      [roundRaw, onewayRaw] = await Promise.all([
        fetchAcrossMonths(token, { ...exactParams, one_way: 'false', direct: 'false' }, months30, {
          ...baseFilter,
          expectedDest: dest,
          maxStops: 1,
        }),
        fetchAcrossMonths(token, { ...exactParams, one_way: 'true', direct: 'false' }, months30, {
          ...baseFilter,
          expectedDest: dest,
          maxStops: 1,
        }),
      ]);
    }

    // Fallback to 60-day window only if the next 30 days returned zero matching deals
    if (roundRaw.length === 0 && onewayRaw.length === 0 && directRaw.length === 0) {
      const max60ISO = getDubaiISO(60);
      const months60 = getMonthsInRange(todayISO, max60ISO);
      const filter60 = { ...baseFilter, maxISO: max60ISO };
      [roundRaw, onewayRaw, directRaw] = await Promise.all([
        fetchAcrossMonths(token, { ...baseParams, one_way: 'false', direct: 'false' }, months60, {
          ...filter60,
          maxStops: 1,
        }),
        fetchAcrossMonths(token, { ...baseParams, one_way: 'true', direct: 'false' }, months60, {
          ...filter60,
          maxStops: 1,
        }),
        fetchAcrossMonths(token, { ...baseParams, one_way: 'false', direct: 'true' }, months60, {
          ...filter60,
          maxStops: 0,
        }),
      ]);
    }

    if (directRaw.length === 0) {
      directRaw = await fetchAcrossMonths(
        token,
        { ...baseParams, one_way: 'true', direct: 'true' },
        months30,
        { ...baseFilter, maxStops: 0 }
      );
    }

    const tabs = {
      round: dedupeAndSort(roundRaw, currencyUpper, searchHost, 6),
      oneway: dedupeAndSort(onewayRaw, currencyUpper, searchHost, 6),
      direct: dedupeAndSort(directRaw, currencyUpper, searchHost, 6),
    };

    const lowestRound = tabs.round[0] || null;
    const lowestAny = lowestRound || tabs.oneway[0] || tabs.direct[0] || null;

    return {
      ok: Boolean(lowestAny),
      origin: rawOrigin,
      queryOrigin,
      destination: dest,
      queryDestination: queryDest,
      currency: currencyUpper,
      symbol,
      tabs,
      lowestRound,
      lowestAny,
    };
  })();

  buildFlightCache.set(cacheKey, job);
  return job;
};
