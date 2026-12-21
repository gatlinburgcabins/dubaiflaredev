// functions/api/telegram.js — v11: Safe Draft-Only Bot (Overwrite Protected + Secured GET + Verified API Facts)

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
  CDG: 'Europe/Paris', FRA: 'Europe/Berlin', AMS: 'Europe/Amsterdam', MAD: 'Europe/Madrid', LIS: 'Europe/Lisbon', ARN: 'Europe/Stockholm',
  ZRH: 'Europe/Zurich', VIE: 'Europe/Vienna', BRU: 'Europe/Brussels', DUB: 'Europe/Dublin',
  SIN: 'Asia/Singapore', KUL: 'Asia/Kuala_Lumpur',
  DXB: 'Asia/Dubai', AUH: 'Asia/Dubai', SHJ: 'Asia/Dubai', DOH: 'Asia/Qatar', RUH: 'Asia/Riyadh', JED: 'Asia/Riyadh',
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
  SG: 'Asia/Singapore',
  MY: 'Asia/Kuala_Lumpur',
  AE: 'Asia/Dubai',
  QA: 'Asia/Qatar',
  SA: 'Asia/Riyadh',
  NZ: 'Pacific/Auckland',
};

const COUNTRY_CURRENCY = {
  GB: { code: 'GBP', symbol: '£', name: 'UK' },
  US: { code: 'USD', symbol: '$', name: 'USA' },
  CA: { code: 'CAD', symbol: 'CA$', name: 'Canada' },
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
  CH: { code: 'CHF', symbol: 'CHF ', name: 'Switzerland' },
  SG: { code: 'SGD', symbol: 'S$', name: 'Singapore' },
  AU: { code: 'AUD', symbol: 'A$', name: 'Australia' },
  NZ: { code: 'NZD', symbol: 'NZ$', name: 'New Zealand' },
  MY: { code: 'MYR', symbol: 'RM', name: 'Malaysia' },
  AE: { code: 'AED', symbol: 'AED ', name: 'UAE' },
  SA: { code: 'SAR', symbol: 'SAR ', name: 'Saudi Arabia' },
  QA: { code: 'QAR', symbol: 'QAR ', name: 'Qatar' },
};

const AIRLINE_NAMES = {
  BG: 'Biman Bangladesh Airlines', BS: 'US-Bangla Airlines', VQ: 'NOVOAIR', '2A': 'Air Astra',
  QR: 'Qatar Airways', EK: 'Emirates', TK: 'Turkish Airlines', SQ: 'Singapore Airlines',
  SV: 'Saudia', EY: 'Etihad Airways', BA: 'British Airways', AC: 'Air Canada',
  AZ: 'ITA Airways', LH: 'Lufthansa', AF: 'Air France', KL: 'KLM',
  MH: 'Malaysia Airlines', CX: 'Cathay Pacific', TG: 'Thai Airways', GF: 'Gulf Air',
  WY: 'Oman Air', KU: 'Kuwait Airways', G9: 'Air Arabia', FZ: 'flydubai',
  J9: 'Jazeera Airways', XY: 'flynas', OV: 'SalamAir', AI: 'Air India',
  '6E': 'IndiGo', CZ: 'China Southern', MU: 'China Eastern', MF: 'XiamenAir',
  FR: 'Ryanair', PC: 'Pegasus Airlines', ET: 'Ethiopian Airlines',
  AA: 'American Airlines', DL: 'Delta Air Lines', UA: 'United Airlines',
  TP: 'TAP Air Portugal', IB: 'Iberia', LX: 'SWISS', OS: 'Austrian Airlines',
  SK: 'SAS', AY: 'Finnair', LO: 'LOT Polish Airlines', MS: 'EgyptAir',
  RJ: 'Royal Jordanian', TR: 'Scoot', AK: 'AirAsia', D7: 'AirAsia X',
  OD: 'Batik Air', UL: 'SriLankan Airlines', QF: 'Qantas',
  WS: 'WestJet', TS: 'Air Transat', B6: 'JetBlue',
};

const DEST_CITIES = {
  DAC: { city: 'Dhaka', airport: 'Hazrat Shahjalal International Airport', lat: 23.8433, lon: 90.3978 },
  ZYL: { city: 'Sylhet', airport: 'Osmani International Airport', lat: 24.9632, lon: 91.8668 },
  CGP: { city: 'Chattogram', airport: 'Shah Amanat International Airport', lat: 22.2496, lon: 91.8133 },
  CXB: { city: "Cox's Bazar", airport: "Cox's Bazar Airport", lat: 21.4522, lon: 91.9639 },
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
  return `~${km.toLocaleString()} km (${mi.toLocaleString()} mi)`;
};

// Exact Mathematical Time Difference to Dhaka (GMT+6) via Intl API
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
  if (!tz) return 'Verify local timezone offset vs GMT+6';

  const janOffset = getTzOffsetHours(tz, new Date(Date.UTC(2026, 0, 15, 12, 0)));
  const julOffset = getTzOffsetHours(tz, new Date(Date.UTC(2026, 6, 15, 12, 0)));
  if (janOffset === null || julOffset === null) return 'Verify local timezone offset vs GMT+6';

  const fmtDiff = (origOff) => {
    const diff = 6 - origOff; // Bangladesh is GMT+6
    if (diff === 0) return 'Same time (GMT+6)';
    const absVal = Math.abs(diff);
    const clean = Number.isInteger(absVal) ? `${absVal}h` : `${Math.floor(absVal)}h 30m`;
    return diff > 0 ? `+${clean} ahead` : `-${clean} behind`;
  };

  if (janOffset === julOffset) {
    return `${fmtDiff(janOffset)} (Dhaka GMT+6)`;
  }
  return `${fmtDiff(janOffset)} (Jan) · ${fmtDiff(julOffset)} (Jul)`;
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

// 100% Real Travelpayouts API Flight Research -> Deterministic AirlineRows (Zero AI!)
async function researchRealApiAirlines(token, originCode, destCode, currencyObj) {
  if (!token) {
    return {
      count: 0,
      hasDirect: false,
      fastestDuration: '',
      typicalFare: '',
      airlineOptions: [],
      airlinesCsv: '',
    };
  }

  const queryOrigin = CITY_HUB_MAP[originCode] || originCode;
  const curr = currencyObj.code.toLowerCase();
  const nowMs = Date.now();
  const todayDhakaISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(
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
    u.searchParams.set('limit', '30');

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
        if (item.expires_at) {
          const expMs = Date.parse(String(item.expires_at));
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

  // Group best (shortest/cheapest) verified entry per unique airline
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
        ? 'Direct / Non-stop'
        : `${row.stops}-stop connecting`;
    const durLabel = row.durMins > 0 ? `~${formatDuration(row.durMins)}` : 'Check schedule';
    const noteParts = [`${row.origAp} → ${row.destAp}`];
    if (row.flt) noteParts.push(row.flt);
    noteParts.push('Verify terminal on ticket');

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
        ? `From ${currencyObj.symbol}${low.toLocaleString()} (recent API)`
        : `${currencyObj.symbol}${low.toLocaleString()}–${currencyObj.symbol}${high.toLocaleString()} (recent API range)`;
  } else if (validRoundPrices.length === 1) {
    typicalFare = `From ${currencyObj.symbol}${validRoundPrices[0].toLocaleString()} (recent API)`;
  }

  return {
    count: totalCount,
    hasDirect: allDirect.length > 0,
    fastestDuration: minDur < Infinity ? `~${formatDuration(minDur)}` : '',
    typicalFare,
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
      headers: { 'User-Agent': 'DhakaFlights-SEO-Bot/1.0 (https://dhakaflights.com)' },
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
    items.push(`• <b>Travelpayouts API:</b> ${dealCount} live cached flights extracted`);
  }
  for (const s of sources || []) {
    items.push(`• <a href="${escHtml(s.url)}">${escHtml(s.title)}</a>`);
  }
  return items.length ? `🔗 <b>Verified Reference Links:</b>\n${items.join('\n')}` : '';
}

function buildVerifiedRouteSkeleton(factObj) {
  const lines = [
    '---',
    `title: ${JSON.stringify(factObj.title)}`,
    `description: ${JSON.stringify(factObj.description)}`,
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
  lines.push(`bestMonths: "Update after checking seasonal trends"`);
  lines.push(`cheapMonths: ["Feb", "Mar", "May", "Sep", "Oct", "Nov"]`);
  lines.push(`peakMonths: ["Jan", "Jul", "Aug", "Dec"]`);
  lines.push('tips:');
  lines.push(`  - "TODO: Add verified departure terminal & rail/bus tip for ${factObj.originCode}"`);
  lines.push(`  - "TODO: Add verified checked baggage allowance & fare tier tip"`);
  lines.push(`  - "TODO: Add transit visa distinction (Foreign vs Bangladeshi passport)"`);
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
  lines.push(`## Transit Hubs, Baggage & Visa Notes`);
  lines.push('');
  lines.push(`* TODO: Confirm checked baggage allowances (Piece concept vs Weight kg) for each carrier.`);
  lines.push(`* TODO: Clarify transit visa rules separately for foreign citizens vs Bangladeshi passport holders.`);
  if (factObj.destCode === 'DAC') {
    lines.push(`* For arrival procedures, Elevated Expressway transfer, and terminal connections in Bangladesh, see [our Dhaka Airport arrival & city transfer guide](/blog/dhaka-airport-dac-terminals-arrival-immigration-guide).`);
  }
  lines.push('');
  return lines.join('\n');
}

function buildBlogSkeleton(topic) {
  const todayISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
  return [
    '---',
    `title: ${JSON.stringify(topic)}`,
    `description: "TODO: Write a 140-158 char SEO meta description for this guide."`,
    `pubDate: ${todayISO}`,
    `author: "DhakaFlights Editorial"`,
    `category: "travel-news"`,
    `safetyTipOrder: "none"`,
    `coverImage: "/hero-bg.jpg"`,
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
    '* TODO: Add verified airline, airport, or customs facts here.',
    '* TODO: Link naturally to relevant routes like [All Routes to Bangladesh](/flights) or [Travel Tools](/tools).',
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
      'User-Agent': 'DhakaFlights-Telegram-Bot',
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
  const destPart = toSplit[1] || 'Dhaka DAC';

  const origCodeMatch = originPart.match(/\b([A-Za-z]{3})\b/g);
  const destCodeMatch = destPart.match(/\b([A-Za-z]{3})\b/g);

  const originHint = origCodeMatch ? origCodeMatch[origCodeMatch.length - 1].toUpperCase() : originPart;
  let destCode = 'DAC';
  if (destCodeMatch) {
    const last = destCodeMatch[destCodeMatch.length - 1].toUpperCase();
    if (DEST_CITIES[last]) destCode = last;
  } else if (/sylhet/i.test(destPart)) destCode = 'ZYL';
  else if (/chattogram|chittagong/i.test(destPart)) destCode = 'CGP';
  else if (/cox/i.test(destPart)) destCode = 'CXB';

  return { originHint, originRawText: originPart.trim(), destCode };
}

async function handleRouteCommand(env, chatId, argsText) {
  if (!argsText) {
    await sendText(
      env.TELEGRAM_BOT_TOKEN,
      chatId,
      'ব্যবহার নিয়ম:\n<code>/route Toronto YYZ</code>\n<code>/route New York JFK</code>\n<code>/route London LHR to Sylhet ZYL</code>'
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
      '❌ বিমানবন্দর খুঁজে পাওয়া যায়নি। শহরের নাম ও ৩ অক্ষরের IATA কোড দিন (যেমন: <code>/route Toronto YYZ</code>)।'
    );
    return;
  }

  const destInfo = DEST_CITIES[parsed.destCode] || DEST_CITIES.DAC;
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
    ? `Recent flight options tracked between ${place.airportName} (${place.code}) and ${destInfo.airport} (${parsed.destCode}) include ${apiStats.airlinesCsv}.`
    : `Compare direct and connecting flights between ${place.airportName} (${place.code}) and ${destInfo.airport} (${parsed.destCode}).`;

  const factObj = {
    title: `Flights from ${place.city} (${place.code}) to ${destInfo.city} (${parsed.destCode})`,
    description: `Compare flights from ${place.city} (${place.code}) to ${destInfo.city} (${parsed.destCode}), Bangladesh—live fares, airlines, flight duration, and airport arrival tips.`,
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
    `✅ <b>100% API Facts Ready (Zero AI Guessing!)</b>`,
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
    `<b>Real Airlines Found in API (${apiStats.count} deals):</b>`,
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
    await sendText(env.TELEGRAM_BOT_TOKEN, chatId, 'ব্যবহার নিয়ম:\n<code>/blog Biman UK Baggage Rules 2026</code>');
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
    fetchReferenceLinks(topic, '', topic, 'Dhaka Airport'),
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
          `2. <b>${draft.type === 'blog' ? 'Blog & Airport Safety Guides' : 'Flight Routes & Guides'}</b> থেকে এই ড্রাফটটি খুলে আপনার যাচাই করা টার্মিনাল, লাগেজ ও আর্টিকেল লিখে নিন`,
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
          `✈️ <b>DhakaFlights Fact-Only API Bot (v11)</b>`,
          `<i>Zero AI Guessing — ১০০% অরিজিনাল API ও অঙ্ক থেকে ড্রাফট তৈরি করে (published: false)</i>`,
          ``,
          `<b>কমান্ডসমূহ:</b>`,
          `• <code>/route Toronto YYZ</code> — রুট ড্রাফট তৈরি`,
          `• <code>/route New York JFK</code>`,
          `• <code>/route London LHR to Sylhet ZYL</code>`,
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
    await saveDebug(env, { status: 'processed_ok_v11', cmd: text.split(/\s+/)[0] });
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
        bot: 'DhakaFlights Fact-Only API Bot endpoint',
        version: 'v11',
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
