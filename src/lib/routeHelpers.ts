// src/lib/routeHelpers.ts — Route Page Helpers for DubaiFares.com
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
  DXB: {
    sidebarTitle: 'Landing at Dubai (DXB)',
    bullets: [
      'Ensure your passport has <strong>6+ months</strong> validity beyond your arrival date.',
      'Check whether you qualify for <strong>UAE Visa-on-Arrival</strong> or need a pre-arranged e-visa.',
      'Verify your <strong>DXB Terminal</strong>: Emirates (T3), flydubai (T2/T3), most global carriers (T1).',
      'Use <strong>Dubai Metro Red Line</strong> (T1 & T3) or official RTA taxis outside Arrivals.',
    ],
    helplineTitle: 'Official Dubai (DXB) Contacts',
    helplineLine1:
      'Dubai Airports 24/7: <strong class="text-dubai-night">+971 4 224 5555</strong>',
    helplineLine2:
      'RTA Taxi/Metro: <strong class="text-dubai-night">800 9090</strong> · Emergency: <strong class="text-dubai-night">999</strong>',
    guideLinkText: 'Read DXB Arrival & Blog Guides →',
    guideLinkHref: '/blog/',
  },
  DWC: {
    sidebarTitle: 'Landing at Al Maktoum (DWC)',
    bullets: [
      'Ensure your passport has <strong>6+ months</strong> validity beyond travel.',
      'Confirm UAE entry visa / Visa-on-Arrival eligibility before check-in.',
      'Located in <strong>Dubai South</strong> (~35–45 mins south of Downtown Dubai by taxi).',
      'Allow <strong>3–4 hours</strong> if connecting separately onto a DXB flight.',
    ],
    helplineTitle: 'Official Dubai Airports Support',
    helplineLine1:
      'Dubai Airports 24/7: <strong class="text-dubai-night">+971 4 224 5555</strong>',
    helplineLine2: 'UAE Emergency (Police/Medical): <strong class="text-dubai-night">999</strong>',
    guideLinkText: 'Read Dubai Travel Guides →',
    guideLinkHref: '/blog/',
  },
  AUH: {
    sidebarTitle: 'Landing at Abu Dhabi (AUH)',
    bullets: [
      'Ensure your passport has <strong>6+ months</strong> validity beyond arrival.',
      'Confirm UAE visa-on-arrival or tourist visa requirements prior to departure.',
      'Located ~<strong>75 minutes</strong> south of Dubai via E11 highway or express airport coach.',
      'Etihad passengers can check complimentary or paid express coach transfers to Dubai.',
    ],
    helplineTitle: 'UAE Arrival Support',
    helplineLine1: 'UAE Emergency: <strong class="text-dubai-night">999</strong> (Police/Medical)',
    helplineLine2: 'Dubai RTA Helpline: <strong class="text-dubai-night">800 9090</strong>',
    guideLinkText: 'Read UAE Travel Guides →',
    guideLinkHref: '/blog/',
  },
  SHJ: {
    sidebarTitle: 'Landing at Sharjah (SHJ)',
    bullets: [
      'Ensure your passport has <strong>6+ months</strong> validity beyond arrival.',
      'Confirm UAE entry visa or Visa-on-Arrival rules before boarding.',
      'Located ~<strong>25–45 minutes</strong> from Deira and North Dubai depending on traffic.',
      'Check Air Arabia / carrier baggage tier carefully before airport check-in.',
    ],
    helplineTitle: 'UAE Arrival Support',
    helplineLine1: 'UAE Emergency: <strong class="text-dubai-night">999</strong> (Police/Medical)',
    helplineLine2: 'Dubai Airports Info: <strong class="text-dubai-night">+971 4 224 5555</strong>',
    guideLinkText: 'Read UAE Travel Guides →',
    guideLinkHref: '/blog/',
  },
};

export const getDestProfile = (destCode: string): DestProfile =>
  DEST_PROFILES[destCode.toUpperCase()] || DEST_PROFILES.DXB;

const COUNTRY_CURRENCY_MAP: Record<string, string> = {
  uk: 'GBP', 'united kingdom': 'GBP', gb: 'GBP', 'great britain': 'GBP', england: 'GBP', scotland: 'GBP',
  usa: 'USD', us: 'USD', 'united states': 'USD', 'united states of america': 'USD',
  canada: 'CAD', ca: 'CAD',
  india: 'INR', in: 'INR',
  pakistan: 'PKR', pk: 'PKR',
  bangladesh: 'BDT', bd: 'BDT',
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
  BOM: 'INR', DEL: 'INR', COK: 'INR', BLR: 'INR', HYD: 'INR', MAA: 'INR', AMD: 'INR', CCU: 'INR',
  KHI: 'PKR', LHE: 'PKR', ISB: 'PKR',
  DAC: 'BDT', CGP: 'BDT', ZYL: 'BDT',
  FCO: 'EUR', MXP: 'EUR', VCE: 'EUR', CDG: 'EUR', FRA: 'EUR', AMS: 'EUR', MAD: 'EUR', LIS: 'EUR', BRU: 'EUR', VIE: 'EUR', DUB: 'EUR', ATH: 'EUR',
  ZRH: 'CHF', GVA: 'CHF',
  SIN: 'SGD', KUL: 'MYR',
  SYD: 'AUD', MEL: 'AUD', BNE: 'AUD', PER: 'AUD', ADL: 'AUD',
  AKL: 'NZD', WLG: 'NZD', CHC: 'NZD',
  NRT: 'JPY', HND: 'JPY', KIX: 'JPY',
  DXB: 'AED', DWC: 'AED', AUH: 'AED', SHJ: 'AED',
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
  emirates: 'EK', flydubai: 'FZ', 'etihad airways': 'EY', etihad: 'EY',
  'air arabia': 'G9', 'british airways': 'BA', 'virgin atlantic': 'VS',
  'qatar airways': 'QR', 'turkish airlines': 'TK', 'air india': 'AI',
  indigo: '6E', 'air india express': 'IX', saudia: 'SV',
  lufthansa: 'LH', 'air france': 'AF', klm: 'KL', swiss: 'LX',
  'air canada': 'AC', 'united airlines': 'UA', 'singapore airlines': 'SQ',
  qantas: 'QF', biman: 'BG', 'biman bangladesh airlines': 'BG', pia: 'PK',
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
    opts.airlines || 'Emirates, flydubai, British Airways, Qatar Airways'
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
  const iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(dateObj);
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
  const nowDubaiISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(new Date());
  const [curY, curM, curD] = nowDubaiISO.split('-').map(Number);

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

  const normalizeMonths = (arr: string[] | null | undefined, fallback: string[]) =>
    new Set(
      (arr && arr.length > 0 ? arr : fallback).map((m) => m.trim().slice(0, 3).toLowerCase())
    );

  // Dubai off-peak summer deals: May-Sep | Winter peak: Nov-Feb
  const cheapSet = normalizeMonths(opts.cheapMonths, ['May', 'Jun', 'Jul', 'Aug', 'Sep']);
  const peakSet = normalizeMonths(opts.peakMonths, ['Nov', 'Dec', 'Jan', 'Feb']);

  const monthTrends = MONTHS.map((m, idx) => {
    const key = m.toLowerCase();
    const href = buildMonthSearchUrl(idx);

    if (peakSet.has(key)) {
      return { month: m, idx, href, tier: 'Peak Season', shortLabel: 'Peak', y: 26, dotClass: 'bg-dubai-amber', textClass: 'text-dubai-amber' };
    }
    if (cheapSet.has(key)) {
      return { month: m, idx, href, tier: 'Best Value', shortLabel: 'Low', y: 108, dotClass: 'bg-emerald-600', textClass: 'text-emerald-700' };
    }
    return { month: m, idx, href, tier: 'Moderate', shortLabel: 'Avg', y: 68, dotClass: 'bg-camel-gold', textClass: 'text-camel-gold-dark' };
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

  return { nowDubaiISO, nowDhakaISO: nowDubaiISO, monthPoints, seasonLinePath, seasonAreaPath };
};

export const buildRouteSchema = (opts: {
  siteOrigin: string;
  pageUrl: string;
  title: string;
  description: string;
  nowDubaiISO?: string;
  nowDhakaISO?: string;
  updatedAtISO?: string;
  originAirport: string;
  originCode: string;
  originCity: string;
  destAirport: string;
  destCode: string;
  destCity: string;
  airlineRows: AirlineRow[];
  faqs: { q: string; a: string }[];
}) => {
  const modifiedDate = opts.updatedAtISO || opts.nowDubaiISO || opts.nowDhakaISO;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': opts.pageUrl,
        url: opts.pageUrl,
        name: opts.title,
        description: opts.description,
        ...(modifiedDate ? { dateModified: modifiedDate } : {}),
        isPartOf: { '@id': `${opts.siteOrigin}/#website` },
        publisher: {
          '@type': 'Organization',
          '@id': `${opts.siteOrigin}/#organization`,
          name: 'DubaiFares.com',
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
      ...(opts.airlineRows.length > 0
        ? [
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
          ]
        : []),
      ...(opts.faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: opts.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
          ]
        : []),
    ],
  };
};
