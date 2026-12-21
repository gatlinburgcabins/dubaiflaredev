// src/lib/routeHelpers.ts
export interface AirlineRow {
  code: string;
  name: string;
  stops: string;
  duration: string;
  baggage?: string | null;
  note?: string | null;
  badge?: string | null;
}

export interface DestProfile {
  sidebarTitle: string;
  bullets: string[];
  helplineTitle: string;
  helplineLine1: string;
  helplineLine2: string;
  guideLinkText: string;
  guideLinkHref: string;
}

export interface MonthTrendPoint {
  month: string;
  idx: number;
  href: string;
  tier: string;
  shortLabel: string;
  y: number;
  dotClass: string;
  textClass: string;
  x: number;
  yPct: string;
}

export interface AlternateHub {
  code: string;
  city: string;
  isInternal: boolean;
  href: string;
}

export interface RelatedRouteLink {
  slug: string;
  originCity: string;
  originCode: string;
  destCity: string;
}

const DEST_PROFILES: Record<string, DestProfile> = {
  DAC: {
    sidebarTitle: 'Landing at Dhaka (DAC)',
    bullets: [
      'Ensure your passport has <strong>6+ months</strong> validity beyond travel.',
      'Confirm your <strong>NVR seal</strong> or valid Bangladesh visa prior to check-in.',
      'Check your <strong>DAC Terminal (T1, T2 or T3)</strong> on your e-ticket.',
      'Allow <strong>3–4 hours</strong> for separate domestic flight transfers.',
    ],
    helplineTitle: 'Official HSIA 24/7 Helplines',
    helplineLine1:
      'Airport Helpline: <strong class="text-dhaka-night">13600</strong> / <strong class="text-dhaka-night">09614-013600</strong>',
    helplineLine2: 'Emergency (Police/Medical): <strong class="text-dhaka-night">999</strong>',
    guideLinkText: 'Read DAC Arrival Safety Guide →',
    guideLinkHref: '/blog/?category=airport-safety',
  },
  ZYL: {
    sidebarTitle: 'Landing at Sylhet (ZYL)',
    bullets: [
      'Ensure your passport has <strong>6+ months</strong> validity beyond arrival.',
      'Confirm your <strong>NVR seal</strong> or valid Bangladesh visa before check-in.',
      'Direct UK Biman arrivals land at <strong>Osmani Intl (ZYL)</strong> (~25 mins to city).',
      'If connecting via Dhaka (DAC) on separate tickets, leave <strong>3–4 hours</strong>.',
    ],
    helplineTitle: 'Bangladesh Arrival Support',
    helplineLine1: 'National Emergency: <strong class="text-dhaka-night">999</strong> (Police/Medical)',
    helplineLine2: 'Dhaka Hub (HSIA): <strong class="text-dhaka-night">13600</strong>',
    guideLinkText: 'Read Bangladesh Arrival Guides →',
    guideLinkHref: '/blog/?category=airport-safety',
  },
  CGP: {
    sidebarTitle: 'Landing at Chattogram (CGP)',
    bullets: [
      'Ensure your passport has <strong>6+ months</strong> validity beyond arrival.',
      'Confirm your <strong>NVR seal</strong> or valid visa prior to departure.',
      'Allow <strong>40–60+ minutes</strong> from Patenga to Agrabad or GEC Circle.',
      'If connecting via Dhaka (DAC) on separate tickets, allow <strong>3–4 hours</strong>.',
    ],
    helplineTitle: 'Bangladesh Arrival Support',
    helplineLine1: 'National Emergency: <strong class="text-dhaka-night">999</strong> (Police/Medical)',
    helplineLine2: 'Dhaka Hub (HSIA): <strong class="text-dhaka-night">13600</strong>',
    guideLinkText: 'Read Bangladesh Arrival Guides →',
    guideLinkHref: '/blog/?category=airport-safety',
  },
  CXB: {
    sidebarTitle: "Landing at Cox's Bazar (CXB)",
    bullets: [
      'Overseas flights connect via <strong>Dhaka (DAC)</strong>—leave 3–4 hours on separate tickets.',
      'Verify your <strong>NVR / visa</strong> and 6+ months passport validity before boarding.',
      'Carry BDT cash or mobile banking for airport-to-hotel transport.',
    ],
    helplineTitle: 'Bangladesh Arrival Support',
    helplineLine1: 'National Emergency: <strong class="text-dhaka-night">999</strong> (Police/Medical)',
    helplineLine2: 'Dhaka Hub Helpline: <strong class="text-dhaka-night">13600</strong>',
    guideLinkText: 'Read Bangladesh Arrival Guides →',
    guideLinkHref: '/blog/?category=airport-safety',
  },
};

export const getDestProfile = (destCode: string): DestProfile =>
  DEST_PROFILES[destCode.toUpperCase()] || DEST_PROFILES.DAC;

const COUNTRY_CURRENCY_MAP: Record<string, string> = {
  uk: 'GBP', 'united kingdom': 'GBP', gb: 'GBP', 'great britain': 'GBP', england: 'GBP', scotland: 'GBP',
  usa: 'USD', us: 'USD', 'united states': 'USD', 'united states of america': 'USD',
  canada: 'CAD', ca: 'CAD',
  italy: 'EUR', france: 'EUR', germany: 'EUR', spain: 'EUR', netherlands: 'EUR', portugal: 'EUR',
  belgium: 'EUR', austria: 'EUR', ireland: 'EUR', greece: 'EUR', europe: 'EUR',
  switzerland: 'CHF', ch: 'CHF',
  singapore: 'SGD', sg: 'SGD',
  malaysia: 'MYR', my: 'MYR',
  australia: 'AUD', au: 'AUD',
  'new zealand': 'NZD', nz: 'NZD',
  japan: 'JPY', jp: 'JPY',
  uae: 'AED', ae: 'AED', 'united arab emirates': 'AED',
  'saudi arabia': 'SAR', sa: 'SAR', ksa: 'SAR',
  qatar: 'QAR', qa: 'QAR',
};

const AIRPORT_CURRENCY_MAP: Record<string, string> = {
  LHR: 'GBP', MAN: 'GBP', BHX: 'GBP', EDI: 'GBP', LGW: 'GBP', STN: 'GBP',
  JFK: 'USD', EWR: 'USD', LAX: 'USD', SFO: 'USD', ORD: 'USD', IAD: 'USD', DTW: 'USD', DFW: 'USD', IAH: 'USD', BOS: 'USD',
  YYZ: 'CAD', YUL: 'CAD', YVR: 'CAD', YYC: 'CAD',
  FCO: 'EUR', MXP: 'EUR', VCE: 'EUR', CDG: 'EUR', FRA: 'EUR', AMS: 'EUR', MAD: 'EUR', LIS: 'EUR', BRU: 'EUR', VIE: 'EUR', DUB: 'EUR', ATH: 'EUR',
  ZRH: 'CHF', GVA: 'CHF',
  SIN: 'SGD', KUL: 'MYR',
  SYD: 'AUD', MEL: 'AUD', BNE: 'AUD', PER: 'AUD', ADL: 'AUD',
  AKL: 'NZD', WLG: 'NZD', CHC: 'NZD',
  NRT: 'JPY', HND: 'JPY', KIX: 'JPY',
  DXB: 'AED', AUH: 'AED', SHJ: 'AED',
  RUH: 'SAR', JED: 'SAR', DMM: 'SAR', MED: 'SAR',
  DOH: 'QAR',
};

export const resolveRouteCurrency = (
  explicitCurrency: string | null | undefined,
  originCode: string,
  originCountry: string
): string => {
  const explicit = String(explicitCurrency || '').trim().toUpperCase();
  return (
    explicit ||
    AIRPORT_CURRENCY_MAP[originCode.toUpperCase()] ||
    COUNTRY_CURRENCY_MAP[originCountry.trim().toLowerCase()] ||
    'USD'
  );
};

const AIRLINE_CODE_MAP: Record<string, string> = {
  biman: 'BG', 'biman bangladesh': 'BG', 'biman bangladesh airlines': 'BG',
  'us-bangla': 'BS', 'us-bangla airlines': 'BS',
  'qatar airways': 'QR', emirates: 'EK', 'turkish airlines': 'TK',
  'singapore airlines': 'SQ', saudia: 'SV', etihad: 'EY', 'etihad airways': 'EY',
  'british airways': 'BA', 'air canada': 'AC', 'ita airways': 'AZ',
  lufthansa: 'LH', 'air france': 'AF', klm: 'KL', swiss: 'LX',
  'austrian airlines': 'OS', 'malaysia airlines': 'MH', 'cathay pacific': 'CX',
  'thai airways': 'TG', 'china southern': 'CZ', 'china eastern': 'MU',
  'air india': 'AI', indigo: '6E', 'air arabia': 'G9', flydubai: 'FZ',
  'gulf air': 'GF', 'oman air': 'WY', 'kuwait airways': 'KU', 'jazeera airways': 'J9',
  pegasus: 'PC', 'pegasus airlines': 'PC', qantas: 'QF', scoot: 'TR',
  airasia: 'AK', 'airasia x': 'D7', 'srilankan airlines': 'UL',
  'ethiopian airlines': 'ET', egyptair: 'MS', 'royal jordanian': 'RJ',
};

export const buildAirlineRows = (opts: {
  airlineOptions?: AirlineRow[] | null;
  airlines?: string | null;
  direct: boolean;
  duration: string;
  originCode: string;
  destCode: string;
}): AirlineRow[] => {
  const validCms = (opts.airlineOptions ?? []).filter(
    (a): a is AirlineRow => Boolean(a?.code?.trim()) && Boolean(a?.name?.trim())
  );
  if (validCms.length > 0) return validCms;

  const fallbackList = (
    opts.airlines || 'Qatar Airways, Emirates, Turkish Airlines, Saudia'
  )
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return fallbackList.map((name, idx) => ({
    code: AIRLINE_CODE_MAP[name.toLowerCase()] || name.slice(0, 2).toUpperCase(),
    name,
    stops: idx === 0 && opts.direct ? 'Non-stop / Direct' : '1-stop connecting',
    duration: idx === 0 ? opts.duration : 'Varies by layover',
    baggage: 'Varies by ticket tier',
    note: `${opts.originCode} → ${opts.destCode} schedule`,
    badge: idx === 0 && opts.direct ? 'Direct' : null,
  }));
};

export const toSSRDDMM = (offsetDays: number): string => {
  const dateObj = new Date(Date.now() + offsetDays * 86400000);
  const iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(dateObj);
  const [, m, day] = iso.split('-');
  return `${day}${m}`;
};

export const buildRouteSearchLink = (
  whiteLabelUrl: string,
  orig: string,
  dest: string,
  cabin = ''
): string =>
  `${whiteLabelUrl}/?flightSearch=${encodeURIComponent(
    `${orig}${toSSRDDMM(10)}${dest}${toSSRDDMM(17)}${cabin}1`
  )}`;

export const buildMonthTrends = (opts: {
  originCode: string;
  destCode: string;
  whiteLabelUrl: string;
  cheapMonths?: string[] | null;
  peakMonths?: string[] | null;
}) => {
  const nowDhakaISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
  const [curY, curM, curD] = nowDhakaISO.split('-').map(Number);

  const buildMonthSearchUrl = (mIdx: number) => {
    const todayUTC = Date.UTC(curY, curM - 1, curD);
    const maxDepUTC = todayUTC + 322 * 86400000;
    let depUTC: number;

    if (mIdx === curM - 1) {
      const daysInMonth = new Date(Date.UTC(curY, curM, 0)).getUTCDate();
      if (curD < 8) {
        depUTC = Date.UTC(curY, mIdx, 10);
      } else if (curD + 3 <= daysInMonth) {
        depUTC = Date.UTC(curY, mIdx, curD + 3);
      } else if (curD < daysInMonth) {
        depUTC = Date.UTC(curY, mIdx, daysInMonth);
      } else {
        depUTC = todayUTC + 86400000;
      }
    } else {
      const targetY = mIdx < curM - 1 ? curY + 1 : curY;
      depUTC = Date.UTC(targetY, mIdx, 10);
      if (depUTC > maxDepUTC) {
        const firstOfMonthUTC = Date.UTC(targetY, mIdx, 1);
        depUTC = firstOfMonthUTC <= maxDepUTC ? firstOfMonthUTC : maxDepUTC;
      }
    }

    const depDate = new Date(depUTC);
    const retDate = new Date(depUTC + 7 * 86400000);
    const toDDMMDate = (dt: Date) =>
      `${String(dt.getUTCDate()).padStart(2, '0')}${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
    const fs = `${opts.originCode}${toDDMMDate(depDate)}${opts.destCode}${toDDMMDate(retDate)}1`;
    return `${opts.whiteLabelUrl}/?flightSearch=${encodeURIComponent(fs)}`;
  };

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const cheapSet = new Set(
    (opts.cheapMonths && opts.cheapMonths.length > 0 ? opts.cheapMonths : ['Feb', 'Mar', 'May', 'Sep', 'Oct', 'Nov']).map((m) =>
      m.slice(0, 3)
    )
  );
  const peakSet = new Set(
    (opts.peakMonths && opts.peakMonths.length > 0 ? opts.peakMonths : ['Jan', 'Jul', 'Aug', 'Dec']).map((m) =>
      m.slice(0, 3)
    )
  );

  const monthTrends = MONTHS.map((m, idx) => {
    const href = buildMonthSearchUrl(idx);
    if (cheapSet.has(m)) {
      return { month: m, idx, href, tier: 'Best Value', shortLabel: 'Low', y: 108, dotClass: 'bg-dhaka-green', textClass: 'text-dhaka-green' };
    }
    if (peakSet.has(m)) {
      return { month: m, idx, href, tier: 'Peak Season', shortLabel: 'Peak', y: 26, dotClass: 'bg-lalbagh', textClass: 'text-lalbagh' };
    }
    return { month: m, idx, href, tier: 'Moderate', shortLabel: 'Avg', y: 68, dotClass: 'bg-rickshaw-gold', textClass: 'text-rickshaw-gold-dark' };
  });

  const monthPoints: MonthTrendPoint[] = monthTrends.map((item, idx) => {
    const x = (idx + 0.5) * 100;
    const yPct = ((item.y / 140) * 100).toFixed(2);
    return { ...item, x, yPct };
  });

  let seasonLinePath = `M ${monthPoints[0].x} ${monthPoints[0].y}`;
  for (let i = 0; i < monthPoints.length - 1; i++) {
    const p1 = monthPoints[i];
    const p2 = monthPoints[i + 1];
    const midX = (p1.x + p2.x) / 2;
    seasonLinePath += ` C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`;
  }
  const seasonAreaPath = `${seasonLinePath} L ${monthPoints[monthPoints.length - 1].x} 140 L ${monthPoints[0].x} 140 Z`;

  return { nowDhakaISO, monthPoints, seasonLinePath, seasonAreaPath };
};

export const buildRouteSchema = (opts: {
  siteOrigin: string;
  pageUrl: string;
  title: string;
  description: string;
  nowDhakaISO: string;
  originAirport: string;
  originCode: string;
  originCity: string;
  destAirport: string;
  destCode: string;
  destCity: string;
  airlineRows: AirlineRow[];
  faqs: { q: string; a: string }[];
}) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': opts.pageUrl,
      url: opts.pageUrl,
      name: opts.title,
      description: opts.description,
      dateModified: opts.nowDhakaISO,
      isPartOf: { '@id': `${opts.siteOrigin}/#website` },
      publisher: {
        '@type': 'Organization',
        '@id': `${opts.siteOrigin}/#organization`,
        name: 'DhakaFlights.com',
        url: `${opts.siteOrigin}/`,
      },
      about: [
        { '@type': 'Airport', name: opts.originAirport, iataCode: opts.originCode },
        { '@type': 'Airport', name: opts.destAirport, iataCode: opts.destCode },
      ],
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${opts.siteOrigin}/` },
        { '@type': 'ListItem', position: 2, name: 'Flight Routes', item: `${opts.siteOrigin}/flights/` },
        {
          '@type': 'ListItem',
          position: 3,
          name: `Flights from ${opts.originCity} (${opts.originCode}) to ${opts.destCity} (${opts.destCode})`,
          item: opts.pageUrl,
        },
      ],
    },
    {
      '@type': 'ItemList',
      name: `Airlines flying from ${opts.originCity} (${opts.originCode}) to ${opts.destCity} (${opts.destCode})`,
      numberOfItems: opts.airlineRows.length,
      itemListElement: opts.airlineRows.map((airline, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Airline',
          name: airline.name,
          iataCode: airline.code.toUpperCase(),
        },
      })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: opts.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
});
