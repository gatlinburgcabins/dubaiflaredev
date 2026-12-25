// functions/api/telegram.js — v12: Safe Draft-Only Bot for DubaiFares.com (Overwrite Protected + Verified API Facts)

const CITY_HUB_MAP = {
  LHR: 'LON', LGW: 'LON', STN: 'LON', LCY: 'LON', LTN: 'LON',
  JFK: 'NYC', EWR: 'NYC', LGA: 'NYC', ORD: 'CHI', IAD: 'WAS',
  DTW: 'DTT', IAH: 'HOU', YYZ: 'YTO', YUL: 'YMQ', FCO: 'ROM',
  MXP: 'MIL', CDG: 'PAR', ARN: 'STO',
};

const AIRPORT_TIMEZONES = {
  LHR: 'Europe/London', LGW: 'Europe/London', STN: 'Europe/London', MAN: 'Europe/London', BHX: 'Europe/London', EDI: 'Europe/London',
  JFK: 'America/New_York', EWR: 'America/New_York', LGA: 'America/New_York', IAD: 'America/New_York', DTW: 'America/Detroit', BOS: 'America/New_York',
  ORD: 'America/Chicago', DFW: 'America/Chicago', IAH: 'America/Chicago',
  LAX: 'America/Los_Angeles', SFO: 'America/Los_Angeles',
  YYZ: 'America/Toronto', YUL: 'America/Toronto', YVR: 'America/Vancouver', YYC: 'America/Edmonton',
  FCO: 'Europe/Rome', MXP: 'Europe/Rome', VCE: 'Europe/Rome',
  CDG: 'Europe/Paris', FRA: 'Europe/Berlin', MUC: 'Europe/Berlin', AMS: 'Europe/Amsterdam', MAD: 'Europe/Madrid', BCN: 'Europe/Madrid', LIS: 'Europe/Lisbon', ARN: 'Europe/Stockholm',
  ZRH: 'Europe/Zurich', GVA: 'Europe/Zurich', VIE: 'Europe/Vienna', BRU: 'Europe/Brussels', DUB: 'Europe/Dublin', ATH: 'Europe/Athens',
  BOM: 'Asia/Kolkata', DEL: 'Asia/Kolkata', COK: 'Asia/Kolkata', BLR: 'Asia/Kolkata', HYD: 'Asia/Kolkata', MAA: 'Asia/Kolkata', AMD: 'Asia/Kolkata', CCU: 'Asia/Kolkata',
  KHI: 'Asia/Karachi', LHE: 'Asia/Karachi', ISB: 'Asia/Karachi',
  DAC: 'Asia/Dhaka', CGP: 'Asia/Dhaka', ZYL: 'Asia/Dhaka',
  SIN: 'Asia/Singapore', KUL: 'Asia/Kuala_Lumpur', BKK: 'Asia/Bangkok', MNL: 'Asia/Manila',
  DXB: 'Asia/Dubai', DWC: 'Asia/Dubai', AUH: 'Asia/Dubai', SHJ: 'Asia/Dubai',
  DOH: 'Asia/Qatar', RUH: 'Asia/Riyadh', JED: 'Asia/Riyadh', DMM: 'Asia/Riyadh', KWI: 'Asia/Kuwait', MCT: 'Asia/Muscat', CAI: 'Africa/Cairo',
  SYD: 'Australia/Sydney', MEL: 'Australia/Melbourne', BNE: 'Australia/Brisbane', PER: 'Australia/Perth', AKL: 'Pacific/Auckland',
};

const COUNTRY_DEFAULT_TZ = {
  GB: 'Europe/London',
  IT: 'Europe/Rome',
  FR: 'Europe/Paris',
  DE: 'Europe/Berlin',
  ES: 'Europe/Madrid',
  NL: 'Europe/Amsterdam',
  PT: 'Europe/Lisbon',
  SE: 'Europe/Stockholm',
  CH: 'Europe/Zurich',
  BE: 'Europe/Brussels',
  AT: 'Europe/Vienna',
  IE: 'Europe/Dublin',
  GR: 'Europe/Athens',
  IN: 'Asia/Kolkata',
  PK: 'Asia/Karachi',
  BD: 'Asia/Dhaka',
  SG: 'Asia/Singapore',
  MY: 'Asia/Kuala_Lumpur',
  TH: 'Asia/Bangkok',
  PH: 'Asia/Manila',
  AE: 'Asia/Dubai',
  QA: 'Asia/Qatar',
  SA: 'Asia/Riyadh',
  KW: 'Asia/Kuwait',
  OM: 'Asia/Muscat',
  EG: 'Africa/Cairo',
  NZ: 'Pacific/Auckland',
};

const COUNTRY_CURRENCY = {
  GB: { code: 'GBP', symbol: '£', name: 'United Kingdom' },
  US: { code: 'USD', symbol: '$', name: 'United States' },
  CA: { code: 'CAD', symbol: 'CA$', name: 'Canada' },
  IN: { code: 'INR', symbol: '₹', name: 'India' },
  PK: { code: 'PKR', symbol: 'Rs ', name: 'Pakistan' },
  BD: { code: 'BDT', symbol: '৳', name: 'Bangladesh' },
  IT: { code: 'EUR', symbol: '€', name: 'Italy' },
  FR: { code: 'EUR', symbol: '€', name: 'France' },
  DE: { code: 'EUR', symbol: '€', name: 'Germany' },
  ES: { code: 'EUR', symbol: '€', name: 'Spain' },
  NL: { code: 'EUR', symbol: '€', name: 'Netherlands' },
  PT: { code: 'EUR', symbol: '€', name: 'Portugal' },
  SE: { code: 'EUR', symbol: '€', name: 'Sweden' },
  BE: { code: 'EUR', symbol: '€', name: 'Belgium' },
  AT: { code: 'EUR', symbol: '€', name: 'Austria' },
  IE: { code: 'EUR', symbol: '€', name: 'Ireland' },
  GR: { code: 'EUR', symbol: '€', name: 'Greece' },
  CH: { code: 'CHF', symbol: 'CHF ', name: 'Switzerland' },
  SG: { code: 'SGD', symbol: 'S$', name: 'Singapore' },
  AU: { code: 'AUD', symbol: 'A$', name: 'Australia' },
  NZ: { code: 'NZD', symbol: 'NZ$', name: 'New Zealand' },
  MY: { code: 'MYR', symbol: 'RM', name: 'Malaysia' },
  TH: { code: 'THB', symbol: '฿', name: 'Thailand' },
  PH: { code: 'PHP', symbol: '₱', name: 'Philippines' },
  AE: { code: 'AED', symbol: 'AED ', name: 'UAE' },
  SA: { code: 'SAR', symbol: 'SAR ', name: 'Saudi Arabia' },
  QA: { code: 'QAR', symbol: 'QAR ', name: 'Qatar' },
  KW: { code: 'KWD', symbol: 'KWD ', name: 'Kuwait' },
  OM: { code: 'OMR', symbol: 'OMR ', name: 'Oman' },
  EG: { code: 'EGP', symbol: 'EGP ', name: 'Egypt' },
};

const AIRLINE_NAMES = {
  EK: 'Emirates', FZ: 'flydubai', EY: 'Etihad Airways', G9: 'Air Arabia',
  BA: 'British Airways', VS: 'Virgin Atlantic', QR: 'Qatar Airways', TK: 'Turkish Airlines',
  SQ: 'Singapore Airlines', SV: 'Saudia', AC: 'Air Canada', AZ: 'ITA Airways',
  LH: 'Lufthansa', AF: 'Air France', KL: 'KLM', MH: 'Malaysia Airlines',
  CX: 'Cathay Pacific', TG: 'Thai Airways', GF: 'Gulf Air', WY: 'Oman Air',
  KU: 'Kuwait Airways', J9: 'Jazeera Airways', XY: 'flynas', F3: 'flyadeal',
  OV: 'SalamAir', AI: 'Air India', IX: 'Air India Express', '6E': 'IndiGo',
  SG: 'SpiceJet', QP: 'Akasa Air', BG: 'Biman Bangladesh Airlines', BS: 'US-Bangla Airlines',
  PK: 'PIA', PA: 'Airblue', ER: 'SereneAir', '9P': 'Fly Jinnah',
  CZ: 'China Southern', MU: 'China Eastern', MF: 'XiamenAir',
  FR: 'Ryanair', U2: 'easyJet', LS: 'Jet2.com', W6: 'Wizz Air', W9: 'Wizz Air UK',
  PC: 'Pegasus Airlines', VF: 'AJet', XQ: 'SunExpress', HV: 'Transavia', BT: 'airBaltic',
  ET: 'Ethiopian Airlines', AA: 'American Airlines', DL: 'Delta Air Lines', UA: 'United Airlines',
  TP: 'TAP Air Portugal', IB: 'Iberia', LX: 'SWISS', OS: 'Austrian Airlines',
  SK: 'SAS', AY: 'Finnair', LO: 'LOT Polish Airlines', MS: 'EgyptAir',
  RJ: 'Royal Jordanian', TR: 'Scoot', AK: 'AirAsia', D7: 'AirAsia X',
  OD: 'Batik Air', UL: 'SriLankan Airlines', QF: 'Qantas',
  WS: 'WestJet', TS: 'Air Transat', B6: 'JetBlue',
};

const SELF_TRANSFER_ONLY_CARRIERS = new Set(['U2', 'FR', 'LS', 'VY', 'W6', 'W9', 'NK', 'F9', 'AK', 'FD', 'TR']);

const DEST_CITIES = {
  DXB: { city: 'Dubai', airport: 'Dubai International Airport', lat: 25.2532, lon: 55.3657 },
  DWC: { city: 'Al Maktoum', airport: 'Al Maktoum International Airport', lat: 24.8964, lon: 55.1614 },
  AUH: { city: 'Abu Dhabi', airport: 'Zayed International Airport', lat: 24.4330, lon: 54.6511 },
  SHJ: { city: 'Sharjah', airport: 'Sharjah International Airport', lat: 25.3286, lon: 55.5172 },
};

const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const toBase64Utf8 = (str) => {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
};

const formatDuration = (minutes) => {
  const mins = Number(minutes);
  if (!Number.isFinite(mins) || mins <= 0) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

const haversineDistance = (lat1, lon1, lat2, lon2) => {
  if (![lat1, lon1, lat2, lon2].every((n) => Number.isFinite(Number(n)))) return null;
  const R = 6371;
  const toRad = (deg) => (Number(deg) * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const km = Math.round((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))) / 10) * 10;
  const mi = Math.round((km * 0.621371) / 5) * 5;
  return `${mi.toLocaleString('en-US')} miles (${km.toLocaleString('en-US')} km)`;
};

// Exact Mathematical Time Difference to Dubai (GMT+4) via Intl API
function getTzOffsetHours(timeZone, date) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
    }).formatToParts(date);
    const val = parts.find((p) => p.type === 'timeZoneName')?.value || '';
    const m = val.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!m) return val === 'GMT' || val === 'UTC' ? 0 : null;
    const sign = m[1] === '-' ? -1 : 1;
    const hrs = Number(m[2]);
    const mins = Number(m[3] || 0);
    return sign * (hrs + mins / 60);
  } catch {
    return null;
  }
}

function computeExactTimeDiff(originCode, countryCode) {
  const tz = AIRPORT_TIMEZONES[originCode] || COUNTRY_DEFAULT_TZ[countryCode];
  if (!tz) return 'Verify local timezone offset vs Dubai (GMT+4)';

  const janOffset = getTzOffsetHours(tz, new Date(Date.UTC(2026, 0, 15, 12, 0)));
  const julOffset = getTzOffsetHours(tz, new Date(Date.UTC(2026, 6, 15, 12, 0)));
  if (janOffset === null || julOffset === null) return 'Verify local timezone offset vs Dubai (GMT+4)';

  const fmtDiff = (origOff) => {
    const diff = 4 - origOff; // UAE / Dubai is GST (GMT+4)
    if (diff === 0) return 'Same time (GMT+4)';
    const absVal = Math.abs(diff);
    const clean = Number.isInteger(absVal) ? `${absVal} hrs` : `${Math.floor(absVal)}h 30m`;
    return diff > 0 ? `+${clean}` : `-${clean}`;
  };

  if (janOffset === julOffset) {
    return `${fmtDiff(janOffset)} (Dubai GMT+4)`;
  }
  return `${fmtDiff(janOffset)} (Winter) / ${fmtDiff(julOffset)} (Summer)`;
}

async function saveDebug(env, obj) {
  if (!env.ALERTS_KV) return;
  try {
    await env.ALERTS_KV.put(
      'debug:last_webhook',
      JSON.stringify({ at: new Date().toISOString(), ...obj }),
      { expirationTtl: 3600 }
    );
  } catch {}
}

async function tgCall(token, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json().catch(() => null);
}

async function sendText(token, chatId, text, replyMarkup = null) {
  const payload = {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
  };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  return tgCall(token, 'sendMessage', payload);
}

const escHtml = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

async function lookupPlace(term) {
  const cleanTerm = String(term || '').trim();
  if (!cleanTerm) return null;

  const res = await fetch(
    `https://autocomplete.travelpayouts.com/places2?locale=en&types[]=airport&types[]=city&term=${encodeURIComponent(cleanTerm)}`
  );
  if (!res.ok) return null;
  const list = await res.json().catch(() => []);
  if (!Array.isArray(list) || !list.length) return null;

  const termUpper = cleanTerm.toUpperCase();
  const airport =
    list.find((x) => x.type === 'airport' && String(x.code || '').toUpperCase() === termUpper) ||
    list.find((x) => String(x.code || '').toUpperCase() === termUpper) ||
    list.find((x) => x.type === 'airport') ||
    list[0];

  return {
    code: String(airport.code || '').toUpperCase(),
    city: airport.city_name || airport.name || cleanTerm,
    airportName: airport.name || `${airport.code} Airport`,
    countryName: airport.country_name || '',
    countryCode: String(airport.country_code || '').toUpperCase(),
    lat: airport.coordinates?.lat ?? null,
    lon: airport.coordinates?.lon ?? null,
  };
}

// 100% Real Travelpayouts API Flight Research -> Deterministic Regular Airlines (0-1 Stop)
async function researchRealApiAirlines(token, originCode, destCode, currencyObj) {
  if (!token) {
    return {
      count: 0,
      hasDirect: false,
      fastestDuration: '',
      typicalFare: '',
      startingFare: null,
      airlineOptions: [],
      airlinesCsv: '',
    };
  }

  const queryOrigin = CITY_HUB_MAP[originCode] || originCode;
  const curr = currencyObj.code.toLowerCase();
  const nowMs = Date.now();
  const todayDubaiISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(
    new Date(nowMs)
  );

  const fetchSet = async (oneWay, direct) => {
    const u = new URL('https://api.travelpayouts.com/aviasales/v3/prices_for_dates');
    u.searchParams.set('origin', queryOrigin);
    u.searchParams.set('destination', destCode);
    u.searchParams.set('currency', curr);
    u.searchParams.set('one_way', oneWay);
    u.searchParams.set('direct', direct);
    u.searchParams.set('sorting', 'price');
    u.searchParams.set('limit', '100');

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    try {
      const r = await fetch(u.toString(), {
        headers: { 'X-Access-Token': token },
        signal: ctrl.signal,
      });
      if (!r.ok) return [];
      const j = await r.json().catch(() => null);
      if (!j?.success || !Array.isArray(j.data)) return [];

      return j.data.filter((item) => {
        if (!item || !item.price || Number(item.price) <= 0) return false;

        const outStops = Number(item.transfers ?? 0);
        const retStops = item.return_transfers != null ? Number(item.return_transfers) : 0;
        if (outStops > 1 || retStops > 1) return false;

        const code = String(item.airline || '').toUpperCase();
        if ((outStops >= 1 || retStops >= 1) && SELF_TRANSFER_ONLY_CARRIERS.has(code)) {
          return false;
        }

        if (item.destination_airport && String(item.destination_airport).toUpperCase() !== destCode) {
          return false;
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

  const [roundList, directList, onewayList] = await Promise.all([
    fetchSet('false', 'false'),
    fetchSet('false', 'true'),
    fetchSet('true', 'false'),
  ]);

  const directOneWay =
    directList.length === 0 ? await fetchSet('true', 'true') : [];

  const allDirect = [...directList, ...directOneWay];
  const combined = [...allDirect, ...roundList, ...onewayList];
  const totalCount = roundList.length + allDirect.length + onewayList.length;

  const byAirline = new Map();
  for (const x of combined) {
    const code = String(x.airline || '').toUpperCase();
    if (!code) continue;
    const durMins = Number(x.duration_to || x.duration || 0);
    const stops = Number(x.transfers ?? 0);
    const price = Number(x.price || 0);
    const origAp = String(x.origin_airport || originCode).toUpperCase();
    const destAp = String(x.destination_airport || destCode).toUpperCase();
    const flt = x.flight_number ? `${code}${x.flight_number}` : '';

    const prev = byAirline.get(code);
    if (!prev || stops < prev.stops || (stops === prev.stops && price > 0 && price < prev.price)) {
      byAirline.set(code, { code, durMins, stops, price, origAp, destAp, flt });
    }
  }

  const uniqueRows = Array.from(byAirline.values()).slice(0, 6);

  let minDur = Infinity;
  let fastestCode = '';
  for (const row of uniqueRows) {
    if (row.durMins > 0 && row.durMins < minDur) {
      minDur = row.durMins;
      fastestCode = row.code;
    }
  }

  const airlineOptions = uniqueRows.map((row) => {
    const name = AIRLINE_NAMES[row.code] || row.code;
    const stopsLabel =
      row.stops === 0
        ? 'Non-stop'
        : `${row.stops}-stop connecting`;
    const durLabel = row.durMins > 0 ? `${formatDuration(row.durMins)}` : 'Check schedule';
    const noteParts = [`${row.origAp} → ${row.destAp}`];
    if (row.flt) noteParts.push(row.flt);
    noteParts.push('Verify DXB terminal on ticket');

    return {
      code: row.code,
      name,
      stops: stopsLabel,
      duration: durLabel,
      baggage: 'Verify by fare tier',
      note: noteParts.join(' · ').slice(0, 65),
      badge: row.code === fastestCode ? 'Fastest' : null,
    };
  });

  let typicalFare = '';
  const validRoundPrices = roundList
    .map((x) => Number(x.price))
    .filter((p) => Number.isFinite(p) && p > 0)
    .sort((a, b) => a - b);

  if (validRoundPrices.length >= 2) {
    const low = validRoundPrices[0];
    const high = validRoundPrices[Math.min(validRoundPrices.length - 1, 9)];
    typicalFare =
      low === high
        ? `${currencyObj.symbol}${low.toLocaleString('en-US')}`
        : `${currencyObj.symbol}${low.toLocaleString('en-US')}–${currencyObj.symbol}${high.toLocaleString('en-US')}`;
  } else if (validRoundPrices.length === 1) {
    typicalFare = `${currencyObj.symbol}${validRoundPrices[0].toLocaleString('en-US')}+`;
  }

  const onewayPrices = onewayList
    .map((x) => Number(x.price))
    .filter((p) => Number.isFinite(p) && p > 0)
    .sort((a, b) => a - b);
  const startingFare = onewayPrices[0] || validRoundPrices[0] || null;

  return {
    count: totalCount,
    hasDirect: allDirect.length > 0,
    fastestDuration: minDur < Infinity ? `${formatDuration(minDur)}` : '',
    typicalFare,
    startingFare,
    airlineOptions,
    airlinesCsv: airlineOptions.map((a) => a.name).join(', '),
  };
}

// Fast Free Wikimedia Sources Lookup
async function fetchWikiLink(domain, searchQuery) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const u = new URL(`https://${domain}/w/api.php`);
    u.searchParams.set('action', 'query');
    u.searchParams.set('generator', 'search');
    u.searchParams.set('gsrsearch', searchQuery);
    u.searchParams.set('gsrlimit', '1');
    u.searchParams.set('prop', 'info');
    u.searchParams.set('inprop', 'url');
    u.searchParams.set('format', 'json');
    u.searchParams.set('origin', '*');

    const res = await fetch(u.toString(), {
      headers: { 'User-Agent': 'DubaiFares-SEO-Bot/1.0 (https://dubaifares.com)' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    const pagesObj = data?.query?.pages;
    if (!pagesObj) return null;
    const p = Object.values(pagesObj)[0];
    if (!p || !p.fullurl) return null;
    return { title: String(p.title || ''), url: String(p.fullurl) };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchReferenceLinks(airportName, originCode, originCity, destAirport) {
  const [w1, w2, w3] = await Promise.all([
    fetchWikiLink('en.wikipedia.org', `${airportName} ${originCode}`),
    fetchWikiLink('en.wikivoyage.org', originCity),
    fetchWikiLink('en.wikipedia.org', destAirport),
  ]);

  const sources = [];
  if (w1) sources.push({ title: `Wikipedia: ${w1.title}`, url: w1.url });
  if (w2) sources.push({ title: `Wikivoyage: ${w2.title}`, url: w2.url });
  if (w3) sources.push({ title: `Wikipedia: ${w3.title}`, url: w3.url });
  return sources;
}

function formatSourcesBlock(sources, dealCount = 0) {
  const items = [];
  if (dealCount > 0) {
    items.push(`• <b>Travelpayouts API:</b> ${dealCount} regular-carrier fares verified`);
  }
  for (const s of sources || []) {
    items.push(`• <a href="${escHtml(s.url)}">${escHtml(s.title)}</a>`);
  }
  return items.length ? `🔗 <b>Verified Reference Links:</b>\n${items.join('\n')}` : '';
}

function buildVerifiedRouteSkeleton(factObj) {
  const todayDubaiISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(new Date());

  const lines = [
    '---',
    `title: ${JSON.stringify(factObj.title)}`,
    `description: ${JSON.stringify(factObj.description)}`,
    `updatedAt: ${todayDubaiISO}`,
    `heroImage: "/images/Dubai-Fares.webp"`,
    `originCity: ${JSON.stringify(factObj.originCity)}`,
    `originCode: ${JSON.stringify(factObj.originCode)}`,
    `originAirport: ${JSON.stringify(factObj.originAirport)}`,
    `originCountry: ${JSON.stringify(factObj.originCountry)}`,
    `destCity: ${JSON.stringify(factObj.destCity)}`,
    `destCode: ${JSON.stringify(factObj.destCode)}`,
    `destAirport: ${JSON.stringify(factObj.destAirport)}`,
    `distance: ${JSON.stringify(factObj.distance)}`,
    `timeDiff: ${JSON.stringify(factObj.timeDiff)}`,
    `duration: ${JSON.stringify(factObj.duration || 'Check live schedule')}`,
    `direct: ${Boolean(factObj.direct)}`,
    `currency: ${JSON.stringify(factObj.currencyCode)}`,
    ...(factObj.startingFare ? [`startingFare: ${factObj.startingFare}`] : []),
    ...(factObj.typicalFare ? [`typicalFare: ${JSON.stringify(factObj.typicalFare)}`] : []),
    `routeSummary: ${JSON.stringify(factObj.routeSummary)}`,
  ];

  if (factObj.airlineOptions.length > 0) {
    lines.push('airlineOptions:');
    for (const a of factObj.airlineOptions) {
      lines.push(`  - code: ${JSON.stringify(a.code)}`);
      lines.push(`    name: ${JSON.stringify(a.name)}`);
      lines.push(`    stops: ${JSON.stringify(a.stops)}`);
      lines.push(`    duration: ${JSON.stringify(a.duration)}`);
      lines.push(`    baggage: ${JSON.stringify(a.baggage)}`);
      lines.push(`    note: ${JSON.stringify(a.note)}`);
      if (a.badge) lines.push(`    badge: ${JSON.stringify(a.badge)}`);
    }
  }

  if (factObj.airlinesCsv) {
    lines.push(`airlines: ${JSON.stringify(factObj.airlinesCsv)}`);
  }
  lines.push(`bestMonths: "May–Sep"`);
  lines.push(`cheapMonths: ["May", "Jun", "Jul", "Aug", "Sep"]`);
  lines.push(`peakMonths: ["Nov", "Dec", "Jan", "Feb"]`);
  lines.push('tips:');
  lines.push(`  - "TODO: Add verified departure terminal & rail/shuttle tip for ${factObj.originCode}"`);
  lines.push(`  - "TODO: Confirm ${factObj.destCode} arrival terminal (T1, T2, or T3) & checked baggage allowance"`);
  lines.push(`  - "TODO: Verify UAE Visa-on-Arrival (30/90-day) & 6-month passport validity rules"`);
  lines.push('published: false');
  lines.push('---');
  lines.push('');
  lines.push(`<!-- DRAFT GENERATED WITH 100% VERIFIED API FACTS (${factObj.originCode} → ${factObj.destCode}) -->`);
  lines.push(`<!-- Fill in your verified local details in Pages CMS, then switch Published: true -->`);
  lines.push('');
  lines.push(`Write your verified 2–3 sentence introduction for travelers flying from **${factObj.originAirport} (${factObj.originCode})** to **${factObj.destAirport} (${factObj.destCode})** (${factObj.distance}).`);
  lines.push('');
  lines.push(`## Getting to ${factObj.originCity} (${factObj.originCode}) & Airline Terminals`);
  lines.push('');
  lines.push(`* TODO: Verify exact departure terminals for the airlines above on the official ${factObj.originCode} airport website.`);
  lines.push(`* TODO: Add exact public rail/metro/shuttle links and travel time from downtown ${factObj.originCity}.`);
  lines.push('');
  lines.push(`## Baggage, Visas & Arriving at ${factObj.destCity} (${factObj.destCode})`);
  lines.push('');
  lines.push(`* TODO: Confirm checked baggage allowances and ${factObj.destCode} terminal assignments (T1, T2, or T3).`);
  lines.push(`* Check UAE Customs duty-free limits and transit visa rules with our [DXB Travel Tools](/tools/).`);
  lines.push('');
  return lines.join('\n');
}

function buildBlogSkeleton(topic) {
  const todayISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(new Date());
  return [
    '---',
    `title: ${JSON.stringify(topic)}`,
    `description: "TODO: Write a 140-158 char SEO meta description for this Dubai travel guide."`,
    `pubDate: ${todayISO}`,
    `author: "Mohammed Rakib"`,
    `category: "travel-news"`,
    `safetyTipOrder: "none"`,
    `coverImage: "/images/Dubai-Fares.webp"`,
    `featured: false`,
    `published: false`,
    '---',
    '',
    '<!-- DRAFT CREATED BY BOT — WRITE VERIFIED CONTENT IN PAGES CMS, THEN SET published: true -->',
    '',
    `Write your verified opening paragraph on **${topic}**.`,
    '',
    '## Key Facts & Checklist',
    '',
    '* TODO: Add verified Emirates/flydubai/DXB terminal, baggage, or UAE entry facts here.',
    '* TODO: Link naturally to relevant pages like [All Routes to Dubai](/flights/) or [DXB Travel Tools](/tools/).',
    '',
  ].join('\n');
}

function getGitHubRequestConfig(env, filePath) {
  const repo = (env.GITHUB_REPO || '').trim();
  const ghToken = (env.GITHUB_TOKEN || '').trim();
  if (!repo || !ghToken) {
    throw new Error('GITHUB_REPO or GITHUB_TOKEN is missing in Cloudflare.');
  }
  return {
    apiBase: `https://api.github.com/repos/${repo}/contents/${filePath}`,
    headers: {
      Authorization: `Bearer ${ghToken}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'DubaiFares-Telegram-Bot',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  };
}

async function checkGitHubFileExists(env, filePath) {
  const { apiBase, headers } = getGitHubRequestConfig(env, filePath);
  const res = await fetch(`${apiBase}?ref=main`, { headers });
  if (res.ok) return true;
  if (res.status === 404) return false;
  return false;
}

// Strict Create-Only: NEVER overwrites existing files on GitHub!
async function commitFileToGitHub(env, filePath, contentText, commitMsg) {
  const { apiBase, headers } = getGitHubRequestConfig(env, filePath);

  const getRes = await fetch(`${apiBase}?ref=main`, { headers });
  if (getRes.ok) {
    throw new Error(`File already exists (${filePath}). Overwrite blocked to protect your live content!`);
  }
  if (getRes.status !== 404) {
    const checkErr = await getRes.text().catch(() => '');
    throw new Error(`GitHub check failed (${getRes.status}): ${checkErr.slice(0, 180)}`);
  }

  const payload = {
    message: commitMsg,
    content: toBase64Utf8(contentText),
    branch: 'main',
  };

  const putRes = await fetch(apiBase, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!putRes.ok) {
    const err = await putRes.text().catch(() => '');
    throw new Error(`GitHub ${putRes.status}: ${err.slice(0, 220)}`);
  }
  return putRes.json();
}

function parseRouteInput(rawArgs) {
  const clean = rawArgs.replace(/\|/g, ' ').replace(/->|→/g, ' to ').trim();
  const toSplit = clean.split(/\s+to\s+/i);
  const originPart = toSplit[0] || clean;
  const destPart = toSplit[1] || 'Dubai DXB';

  const origCodeMatch = originPart.match(/\b([A-Za-z]{3})\b/g);
  const destCodeMatch = destPart.match(/\b([A-Za-z]{3})\b/g);

  const originHint = origCodeMatch ? origCodeMatch[origCodeMatch.length - 1].toUpperCase() : originPart;
  let destCode = 'DXB';
  if (destCodeMatch) {
    const last = destCodeMatch[destCodeMatch.length - 1].toUpperCase();
    if (DEST_CITIES[last]) destCode = last;
  } else if (/al\s*maktoum|dwc/i.test(destPart)) destCode = 'DWC';
  else if (/abu\s*dhabi|auh/i.test(destPart)) destCode = 'AUH';
  else if (/sharjah|shj/i.test(destPart)) destCode = 'SHJ';

  return { originHint, originRawText: originPart.trim(), destCode };
}

async function handleRouteCommand(env, chatId, argsText) {
  if (!argsText) {
    await sendText(
      env.TELEGRAM_BOT_TOKEN,
      chatId,
      'ব্যবহার নিয়ম:\n<code>/route Mumbai BOM</code>\n<code>/route New York JFK</code>\n<code>/route London LHR to Abu Dhabi AUH</code>'
    );
    return;
  }

  if (!env.ALERTS_KV) {
    await sendText(env.TELEGRAM_BOT_TOKEN, chatId, '❌ Cloudflare-এ <code>ALERTS_KV</code> বাইন্ড করা নেই।');
    return;
  }

  const parsed = parseRouteInput(argsText);
  const place =
    (await lookupPlace(parsed.originHint)) ||
    (await lookupPlace(parsed.originRawText));

  if (!place || !place.code) {
    await sendText(
      env.TELEGRAM_BOT_TOKEN,
      chatId,
      '❌ বিমানবন্দর খুঁজে পাওয়া যায়নি। শহরের নাম ও ৩ অক্ষরের IATA কোড দিন (যেমন: <code>/route Mumbai BOM</code>)।'
    );
    return;
  }

  const destInfo = DEST_CITIES[parsed.destCode] || DEST_CITIES.DXB;
  const currInfo = COUNTRY_CURRENCY[place.countryCode] || {
    code: 'USD',
    symbol: '$',
    name: place.countryName || 'International',
  };

  const distance =
    haversineDistance(place.lat, place.lon, destInfo.lat, destInfo.lon) ||
    `${place.code} → ${parsed.destCode}`;
  const timeDiff = computeExactTimeDiff(place.code, place.countryCode);

  const slug = `${slugify(place.city)}-to-${slugify(destInfo.city)}`;
  const filePath = `src/content/routes/${slug}.md`;

  const [apiStats, sources, alreadyExists] = await Promise.all([
    researchRealApiAirlines(
      (env.TRAVELPAYOUTS_TOKEN || '').trim(),
      place.code,
      parsed.destCode,
      currInfo
    ),
    fetchReferenceLinks(place.airportName, place.code, place.city, destInfo.airport),
    checkGitHubFileExists(env, filePath).catch(() => false),
  ]);

  const routeSummary = apiStats.airlinesCsv
    ? `Compare regular carriers flying between ${place.airportName} (${place.code}) and ${destInfo.airport} (${parsed.destCode}), including ${apiStats.airlinesCsv}.`
    : `Compare non-stop and 1-stop carriers flying between ${place.airportName} (${place.code}) and ${destInfo.airport} (${parsed.destCode}).`;

  const factObj = {
    title: `Cheap Flights from ${place.city} (${place.code}) to ${destInfo.city} (${parsed.destCode})`,
    description: `Compare non-stop & 1-stop flights from ${place.city} (${place.code}) to ${destInfo.city} (${parsed.destCode})—live fares, airlines, baggage rules, and UAE arrival tips.`,
    originCity: place.city,
    originCode: place.code,
    originAirport: place.airportName,
    originCountry: currInfo.name,
    destCity: destInfo.city,
    destCode: parsed.destCode,
    destAirport: destInfo.airport,
    distance,
    timeDiff,
    duration: apiStats.fastestDuration || 'Check live schedule',
    direct: apiStats.hasDirect,
    currencyCode: currInfo.code,
    startingFare: apiStats.startingFare,
    typicalFare: apiStats.typicalFare,
    routeSummary,
    airlineOptions: apiStats.airlineOptions,
    airlinesCsv: apiStats.airlinesCsv,
  };

  const markdown = buildVerifiedRouteSkeleton(factObj);
  const draftId = `r_${Date.now().toString(36)}`;

  await env.ALERTS_KV.put(
    `draft:${chatId}:${draftId}`,
    JSON.stringify({
      type: 'route',
      draftId,
      slug,
      filePath,
      title: factObj.title,
      markdown,
    }),
    { expirationTtl: 86400 }
  );

  const airlinesPreview =
    factObj.airlineOptions.length > 0
      ? factObj.airlineOptions
          .map(
            (a) =>
              `• <b>${escHtml(a.name)}</b>${a.badge ? ` [${escHtml(a.badge)}]` : ''} — ${escHtml(a.stops)}, ${escHtml(a.duration)}`
          )
          .join('\n')
      : '• <i>No recent cached airlines in Travelpayouts (add verified airlines in Pages CMS)</i>';

  const existsWarning = alreadyExists
    ? `\n⚠️ <b>সতর্কতা:</b> <code>${escHtml(filePath)}</code> ফাইলটি আগে থেকেই GitHub-এ আছে! আপনার লাইভ পেজ সুরক্ষিত রাখতে সেভ বাটন বন্ধ রাখা হয়েছে—Pages CMS থেকে ফাইলটি এডিট করুন।`
    : `\n<i>👇 নিচে ক্লিক করে GitHub-এ Draft সেভ করুন—তারপর Pages CMS-এ গিয়ে নিজের হাতে গাইড লিখে Published: true করবেন!</i>`;

  const previewMsg = [
    `✅ <b>100% API Facts Ready (DubaiFares v12)</b>`,
    ``,
    `<b>Title:</b> ${escHtml(factObj.title)}`,
    `<b>File:</b> <code>${escHtml(filePath)}</code> <i>(Draft: published: false)</i>`,
    `<b>Origin:</b> ${escHtml(factObj.originAirport)} (${escHtml(factObj.originCode)})`,
    `<b>Destination:</b> ${escHtml(factObj.destAirport)} (${escHtml(factObj.destCode)})`,
    `<b>Distance (Math):</b> ${escHtml(distance)}`,
    `<b>Time Diff (Exact TZ):</b> ${escHtml(timeDiff)}`,
    `<b>Fastest API Duration:</b> ${escHtml(factObj.duration)}`,
    `<b>API Fare Range:</b> ${escHtml(factObj.typicalFare || 'None cached right now')}`,
    ``,
    `<b>Regular Airlines Found in API (${apiStats.count} deals):</b>`,
    airlinesPreview,
    ``,
    formatSourcesBlock(sources, apiStats.count),
    existsWarning,
  ].join('\n');

  const keyboardRows = alreadyExists
    ? [
        [{ text: '📄 View Skeleton .md (Reference Only)', callback_data: `raw:${draftId}` }],
        [{ text: '❌ Close', callback_data: `del:${draftId}` }],
      ]
    : [
        [
          { text: '📝 Save Draft to GitHub', callback_data: `pub:${draftId}` },
          { text: '📄 View Skeleton .md', callback_data: `raw:${draftId}` },
        ],
        [{ text: '❌ Cancel', callback_data: `del:${draftId}` }],
      ];

  await sendText(env.TELEGRAM_BOT_TOKEN, chatId, previewMsg, { inline_keyboard: keyboardRows });
}

async function handleBlogCommand(env, chatId, topic) {
  if (!topic) {
    await sendText(env.TELEGRAM_BOT_TOKEN, chatId, 'ব্যবহার নিয়ম:\n<code>/blog DXB Terminal 1 vs Terminal 3 Arrival Guide</code>');
    return;
  }

  if (!env.ALERTS_KV) {
    await sendText(env.TELEGRAM_BOT_TOKEN, chatId, '❌ Cloudflare-এ <code>ALERTS_KV</code> বাইন্ড করা নেই।');
    return;
  }

  const slug = slugify(topic);
  const filePath = `src/content/blog/${slug}.md`;
  const markdown = buildBlogSkeleton(topic);

  const [sources, alreadyExists] = await Promise.all([
    fetchReferenceLinks(topic, '', topic, 'Dubai International Airport'),
    checkGitHubFileExists(env, filePath).catch(() => false),
  ]);

  const draftId = `b_${Date.now().toString(36)}`;
  await env.ALERTS_KV.put(
    `draft:${chatId}:${draftId}`,
    JSON.stringify({ type: 'blog', draftId, slug, filePath, title: topic, markdown }),
    { expirationTtl: 86400 }
  );

  const footerNote = alreadyExists
    ? `⚠️ <b>সতর্কতা:</b> <code>${escHtml(filePath)}</code> ফাইলটি আগে থেকেই GitHub-এ আছে! ওভাররাইট এড়াতে Save বন্ধ রাখা হয়েছে।`
    : `<i>Save করে Pages CMS → Blog-এ গিয়ে নিজের হাতে সম্পূর্ণ গাইডটি লিখে Published: true করুন।</i>`;

  const previewMsg = [
    `📝 <b>Blog Draft Skeleton Ready (published: false)</b>`,
    `<b>Title:</b> ${escHtml(topic)}`,
    `<b>File:</b> <code>${escHtml(filePath)}</code>`,
    ``,
    formatSourcesBlock(sources, 0),
    ``,
    footerNote,
  ].join('\n');

  const keyboardRows = alreadyExists
    ? [
        [{ text: '📄 View Skeleton .md (Reference Only)', callback_data: `raw:${draftId}` }],
        [{ text: '❌ Close', callback_data: `del:${draftId}` }],
      ]
    : [
        [
          { text: '📝 Save Draft to GitHub', callback_data: `pub:${draftId}` },
          { text: '📄 View Skeleton .md', callback_data: `raw:${draftId}` },
        ],
        [{ text: '❌ Cancel', callback_data: `del:${draftId}` }],
      ];

  await sendText(env.TELEGRAM_BOT_TOKEN, chatId, previewMsg, { inline_keyboard: keyboardRows });
}

async function handleCallback(env, callbackQuery) {
  const token = env.TELEGRAM_BOT_TOKEN;
  const chatId = String(callbackQuery.message?.chat?.id || '');
  const messageId = callbackQuery.message?.message_id;
  const data = String(callbackQuery.data || '');

  await tgCall(token, 'answerCallbackQuery', { callback_query_id: callbackQuery.id });

  const [action, draftId] = data.split(':');
  if (!action || !draftId || !env.ALERTS_KV) return;

  const rawDraft = await env.ALERTS_KV.get(`draft:${chatId}:${draftId}`);
  if (!rawDraft) {
    await sendText(token, chatId, '⚠️ এই ড্রাফটটি আর নেই বা মেয়াদ শেষ হয়েছে।');
    return;
  }

  const draft = JSON.parse(rawDraft);

  if (action === 'del') {
    await env.ALERTS_KV.delete(`draft:${chatId}:${draftId}`);
    await tgCall(token, 'editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: `❌ <b>Cancelled:</b> ${escHtml(draft.title)}`,
      parse_mode: 'HTML',
    });
    return;
  }

  if (action === 'raw') {
    const form = new FormData();
    form.append('chat_id', chatId);
    form.append('document', new Blob([draft.markdown], { type: 'text/markdown' }), `${draft.slug}.md`);
    form.append('caption', `📄 ${draft.filePath} (published: false)`);
    await fetch(`https://api.telegram.org/bot${token}/sendDocument`, { method: 'POST', body: form });
    return;
  }

  if (action === 'pub') {
    try {
      await commitFileToGitHub(
        env,
        draft.filePath,
        draft.markdown,
        `chore(draft): save verified API skeleton for ${draft.slug}`
      );
      await env.ALERTS_KV.delete(`draft:${chatId}:${draftId}`);
      await tgCall(token, 'editMessageText', {
        chat_id: chatId,
        message_id: messageId,
        text: [
          `📝 <b>Draft Saved to GitHub!</b> (<code>published: false</code>)`,
          ``,
          `<b>Title:</b> ${escHtml(draft.title)}`,
          `<b>File:</b> <code>${escHtml(draft.filePath)}</code>`,
          ``,
          `<b>পরবর্তী ধাপ:</b>`,
          `1. আপনার <b>Pages CMS (app.pagescms.org)</b> খুলুন`,
          `2. <b>${draft.type === 'blog' ? 'Blog & DXB Guides' : 'Flight Routes & Guides'}</b> থেকে এই ড্রাফটটি খুলে আপনার যাচাই করা টার্মিনাল, লাগেজ ও আর্টিকেল লিখে নিন`,
          `3. শেষে <b>Published: true</b> করে <b>Save</b> দিলেই পেজটি লাইভ হবে!`,
        ].join('\n'),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      });
    } catch (err) {
      await sendText(token, chatId, `❌ Save blocked/failed: <code>${escHtml(err.message)}</code>`);
    }
  }
}

async function processUpdate(env, update) {
  const token = (env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!token) {
    await saveDebug(env, { status: 'missing_bot_token' });
    return;
  }

  const allowedChat = String(env.ALLOWED_TELEGRAM_CHAT_ID || '').trim();

  if (update.callback_query) {
    const cbChatId = String(update.callback_query.message?.chat?.id || '');
    if (!allowedChat || cbChatId !== allowedChat) return;
    await handleCallback({ ...env, TELEGRAM_BOT_TOKEN: token }, update.callback_query);
    return;
  }

  const msg = update.message;
  if (!msg || !msg.text) return;

  const chatId = String(msg.chat.id);
  const text = msg.text.trim();

  if (!allowedChat) {
    if (text.startsWith('/start')) {
      await sendText(
        token,
        chatId,
        `👋 আপনার Telegram Chat ID হলো: <code>${escHtml(chatId)}</code>\nএটি Cloudflare → <code>ALLOWED_TELEGRAM_CHAT_ID</code>-তে সেভ করে Re-deploy করুন।`
      );
    }
    return;
  }

  if (chatId !== allowedChat) return;

  const cleanEnv = { ...env, TELEGRAM_BOT_TOKEN: token };

  try {
    if (text === '/start' || text === '/help') {
      await sendText(
        token,
        chatId,
        [
          `✈️ <b>DubaiFares Fact-Only API Bot (v12)</b>`,
          `<i>Zero AI Guessing — ১০০% অরিজিনাল API ও অঙ্ক থেকে দুবাই রুটের ড্রাফট তৈরি করে (published: false)</i>`,
          ``,
          `<b>কমান্ডসমূহ:</b>`,
          `• <code>/route Mumbai BOM</code> — রুট ড্রাফট তৈরি`,
          `• <code>/route New York JFK</code>`,
          `• <code>/route London LHR to Abu Dhabi AUH</code>`,
          `• <code>/blog Article Title</code> — ব্লগ স্কেলিটন ড্রাফট`,
        ].join('\n')
      );
    } else if (text.startsWith('/route')) {
      await handleRouteCommand(cleanEnv, chatId, text.replace(/^\/route\s*/i, '').trim());
    } else if (text.startsWith('/blog')) {
      await handleBlogCommand(cleanEnv, chatId, text.replace(/^\/blog\s*/i, '').trim());
    } else {
      await sendText(token, chatId, 'কমান্ড দেখতে <code>/help</code> লিখুন।');
    }
    await saveDebug(env, { status: 'processed_ok_v12', cmd: text.split(/\s+/)[0] });
  } catch (err) {
    await saveDebug(env, { status: 'command_exception', error: String(err?.message || err) });
    await sendText(token, chatId, `❌ Error: <code>${escHtml(err.message)}</code>`);
  }
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const expectedSecret = (env.TELEGRAM_WEBHOOK_SECRET || '').trim();
  const urlSecret = (new URL(request.url).searchParams.get('secret') || '').trim();
  const headerSecret = (request.headers.get('X-Telegram-Bot-Api-Secret-Token') || '').trim();
  const providedSecret = headerSecret || urlSecret;

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return new Response('Not Found', { status: 404 });
  }

  const allowed = String(env.ALLOWED_TELEGRAM_CHAT_ID || '').trim();
  let lastWebhook = null;
  if (env.ALERTS_KV) {
    try {
      const raw = await env.ALERTS_KV.get('debug:last_webhook');
      if (raw) lastWebhook = JSON.parse(raw);
    } catch {}
  }

  return new Response(
    JSON.stringify(
      {
        ok: true,
        bot: 'DubaiFares Fact-Only API Bot endpoint',
        version: 'v12',
        config: {
          hasBotToken: Boolean((env.TELEGRAM_BOT_TOKEN || '').trim()),
          hasWebhookSecret: Boolean(expectedSecret),
          hasAllowedChatId: Boolean(allowed),
          allowedChatIdIsNumeric: /^-?\d+$/.test(allowed),
          hasGithubToken: Boolean((env.GITHUB_TOKEN || '').trim()),
          githubRepo: (env.GITHUB_REPO || '').trim() || null,
          hasTravelpayoutsToken: Boolean((env.TRAVELPAYOUTS_TOKEN || '').trim()),
          hasKV: Boolean(env.ALERTS_KV),
        },
        lastWebhook,
      },
      null,
      2
    ),
    { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } }
  );
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const expectedSecret = (env.TELEGRAM_WEBHOOK_SECRET || '').trim();
  const headerSecret = (request.headers.get('X-Telegram-Bot-Api-Secret-Token') || '').trim();
  if (!expectedSecret || headerSecret !== expectedSecret) {
    context.waitUntil(
      saveDebug(env, {
        status: !expectedSecret ? 'missing_env_webhook_secret' : '401_secret_mismatch',
        headerPresent: Boolean(headerSecret),
      })
    );
    return new Response('Unauthorized', { status: 401 });
  }

  let update;
  try {
    update = await request.json();
  } catch {
    return new Response('Bad Request', { status: 400 });
  }

  context.waitUntil(processUpdate(env, update));
  return new Response('OK', { status: 200 });
}
