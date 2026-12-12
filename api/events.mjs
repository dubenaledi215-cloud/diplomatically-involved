const FETCH_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  Accept: 'application/json, application/rss+xml, application/xml, text/html, */*',
};

const GAUTENG_VENUES = [
  {
    keywords: ['or tambo international airport', 'ortia', 'acsa', 'jones road airport'],
    venueName: 'O.R. Tambo International Airport (Media / VIP Precinct)',
    fullStreetAddress: '1 Jones Road, O.R. Tambo International Airport, Kempton Park, 1632',
    city: 'Kempton Park',
  },
  {
    keywords: ['emperors palace', 'peermont', '64 jones'],
    venueName: 'Emperors Palace Convention Centre',
    fullStreetAddress: '64 Jones Road, Kempton Park, 1620',
    city: 'Kempton Park',
  },
  {
    keywords: ['or tambo sez', 'gidz', 'bonaero'],
    venueName: 'OR Tambo Special Economic Zone (GIDZ)',
    fullStreetAddress: "44 Cote D'Azur Avenue, Cnr Bonaero Drive, Bonaero Park, Kempton Park, 1622",
    city: 'Kempton Park',
  },
  {
    keywords: ['birchwood', 'viewpoint road', 'bartlett'],
    venueName: 'Birchwood Hotel & OR Tambo Conference Centre',
    fullStreetAddress: '44 Viewpoint Road, Bartlett, Boksburg',
    city: 'Ekurhuleni',
  },
  {
    keywords: ['gallagher', 'pan-african parliament', 'pan african parliament'],
    venueName: 'Gallagher Convention Centre / Pan-African Parliament',
    fullStreetAddress: '19 Richards Drive, Halfway House, Midrand, 1685',
    city: 'Midrand',
  },
  {
    keywords: ['dbsa', 'development bank of southern africa'],
    venueName: 'Development Bank of Southern Africa (DBSA)',
    fullStreetAddress: '1258 Lever Road, Headway Hill, Midrand, 1685',
    city: 'Midrand',
  },
  {
    keywords: ['sandton convention centre', 'maude street'],
    venueName: 'Sandton Convention Centre',
    fullStreetAddress: '161 Maude Street, Sandown, Sandton, 2196',
    city: 'Sandton',
  },
  {
    keywords: ['capital empire', 'empire place'],
    venueName: 'The Capital Empire Hotel',
    fullStreetAddress: '177 Empire Place, Cnr Rivonia Road, Sandhurst, Sandton, 2196',
    city: 'Sandton',
  },
  {
    keywords: ['maslow hotel', 'the maslow'],
    venueName: 'The Maslow Hotel, Sandton',
    fullStreetAddress: '146 Rivonia Road, Cnr Grayston Drive, Sandown, Sandton, 2146',
    city: 'Sandton',
  },
  {
    keywords: ['wits', 'chris seabrooke', 'east campus', 'saiia', 'jan smuts house'],
    venueName: 'Wits University / SAIIA (Braamfontein)',
    fullStreetAddress: '1 Jan Smuts Avenue, Braamfontein, Johannesburg, 2000',
    city: 'Johannesburg',
  },
  {
    keywords: ['dirco', 'or tambo building', 'soutpansberg'],
    venueName: 'DIRCO (OR Tambo Building)',
    fullStreetAddress: '460 Soutpansberg Road, Rietondale, Pretoria, 0084',
    city: 'Pretoria',
  },
  {
    keywords: ['union buildings', 'government avenue'],
    venueName: 'Union Buildings (The Presidency)',
    fullStreetAddress: 'Government Avenue, Arcadia, Pretoria, 0002',
    city: 'Pretoria',
  },
  {
    keywords: ['tshedimosetso', 'ronnie mamoepa', '1035 francis baard'],
    venueName: 'Tshedimosetso House (GCIS Press Room)',
    fullStreetAddress: '1035 Francis Baard Street, Hatfield, Pretoria, 0083',
    city: 'Pretoria',
  },
  {
    keywords: ['csir', 'brummeria'],
    venueName: 'CSIR International Convention Centre',
    fullStreetAddress: 'Meiring Naudé Road, Brummeria, Pretoria, 0184',
    city: 'Pretoria',
  },
];

const GAUTENG_TOWNS = [
  'kempton park', 'bonaero park', 'isando', 'edenvale', 'boksburg', 'benoni',
  'germiston', 'alberton', 'tembisa', 'ekurhuleni', 'johannesburg', 'sandton',
  'midrand', 'soweto', 'randburg', 'fourways', 'rosebank', 'braamfontein',
  'pretoria', 'tshwane', 'arcadia', 'hatfield', 'centurion', 'krugersdorp',
  'randfontein', 'vereeniging', 'vanderbijlpark', 'gauteng',
];

const DIPLOMATIC_KEYWORDS = [
  'dirco', 'media invite', 'media advisory', 'media briefing', 'international relations',
  'embassy', 'high commission', 'state visit', 'working visit', 'sadc', 'brics',
  'african union', 'united nations', 'g20', 'ambassador', 'bilateral', 'summit',
  'trade mission', 'investment forum', 'consular', 'foreign policy', 'the dtic', 'saiia',
];

function stripCdataAndHtml(html) {
  return String(html || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>|<\/div>|<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8211;|&ndash;/g, '-')
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&#038;/g, '&')
    .replace(/\s+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function getSastTodayStartMs() {
  // South Africa Standard Time is UTC+2
  const nowSast = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const yyyy = nowSast.getUTCFullYear();
  const mm = String(nowSast.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(nowSast.getUTCDate()).padStart(2, '0');
  return new Date(`${yyyy}-${mm}-${dd}T00:00:00+02:00`).getTime();
}

function parseEventDateInfo(body, fallbackDateStr) {
  let displayDate = '';
  let parsedMs = null;

  const labelMatch = body.match(/Date\s*:\s*\n?\s*([^\n.;]{5,65})/i);
  const fullSentenceMatch = body.match(
    /(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+202\d/i
  );
  const dmyMatch = body.match(
    /\d{1,2}(?:\s*(?:and|to|-|–)\s*\d{1,2})?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+202\d/i
  );

  if (labelMatch && /\d/.test(labelMatch[1])) {
    displayDate = labelMatch[1].trim();
  } else if (fullSentenceMatch) {
    displayDate = fullSentenceMatch[0].trim();
  } else if (dmyMatch) {
    displayDate = dmyMatch[0].trim();
  }

  if (displayDate) {
    // Extract the last day + month + year for multi-day ranges like "16 and 17 August 2026"
    const cleanMatch = displayDate.match(
      /(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(202\d)/i
    );
    if (cleanMatch) {
      const ts = Date.parse(`${cleanMatch[1]} ${cleanMatch[2]} ${cleanMatch[3]} 00:00:00 GMT+0200`);
      if (!isNaN(ts)) parsedMs = ts;
    }
  }

  if (!displayDate) {
    const pub = new Date(fallbackDateStr);
    if (!isNaN(pub.getTime())) {
      displayDate =
        'Posted ' +
        pub.toLocaleDateString('en-ZA', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
      parsedMs = pub.getTime();
    } else {
      displayDate = 'Check source website';
    }
  }

  const todayStart = getSastTodayStartMs();
  const oneDayMs = 24 * 60 * 60 * 1000;

  let timingStatus = 'UPCOMING';
  let daysAwayLabel = 'Upcoming';

  if (parsedMs !== null) {
    const diffDays = Math.floor((parsedMs - todayStart) / oneDayMs);
    if (diffDays === 0) {
      timingStatus = 'TODAY';
      daysAwayLabel = 'Happening Today';
    } else if (diffDays > 0) {
      timingStatus = 'UPCOMING';
      daysAwayLabel = diffDays === 1 ? 'Tomorrow' : `In ${diffDays} days`;
    } else {
      timingStatus = 'PAST';
      daysAwayLabel = Math.abs(diffDays) === 1 ? 'Yesterday' : `${Math.abs(diffDays)} days ago`;
    }
  }

  return { displayDate, parsedMs: parsedMs || Date.now(), timingStatus, daysAwayLabel };
}

function detectCity(text) {
  const l = text.toLowerCase();
  if (l.includes('kempton park') || l.includes('or tambo international') || l.includes('bonaero')) return 'Kempton Park';
  if (l.includes('boksburg') || l.includes('ekurhuleni') || l.includes('benoni') || l.includes('germiston') || l.includes('edenvale')) return 'Ekurhuleni';
  if (l.includes('sandton') || l.includes('sandhurst') || l.includes('sandown')) return 'Sandton';
  if (l.includes('midrand') || l.includes('gallagher') || l.includes('dbsa')) return 'Midrand';
  if (l.includes('pretoria') || l.includes('tshwane') || l.includes('hatfield') || l.includes('arcadia') || l.includes('rietondale') || l.includes('dirco')) return 'Pretoria';
  if (l.includes('johannesburg') || l.includes('braamfontein') || l.includes('soweto') || l.includes('saiia') || l.includes('wits')) return 'Johannesburg';
  return 'Other';
}

function resolveLocation(text) {
  const venueMatch = text.match(/(?:Venue|Location|Place)\s*:\s*\n?\s*([^\n]+)/i);
  const rawVenue = venueMatch ? venueMatch[1].trim() : '';
  const combined = `${rawVenue} ${text.slice(0, 700)}`.toLowerCase();

  const known = GAUTENG_VENUES.find((v) => v.keywords.some((kw) => combined.includes(kw)));
  if (known) {
    return {
      venueName: rawVenue || known.venueName,
      fullStreetAddress: known.fullStreetAddress,
      city: known.city,
      isGautengPriority: true,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(known.fullStreetAddress)}`,
    };
  }

  const isGauteng = GAUTENG_TOWNS.some((t) => combined.includes(t));
  const city = detectCity(combined);
  const address = rawVenue || (isGauteng ? `${city}, Gauteng, South Africa` : 'See source website for venue');

  return {
    venueName: rawVenue || 'Official Diplomatic Venue',
    fullStreetAddress: address,
    city,
    isGautengPriority: isGauteng,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
  };
}

function extractRsvpAndLinks(rawHtmlOrText, cleanText, sourceUrl) {
  // Look for registration links in BOTH raw HTML hrefs and plain text
  const urlCandidates = Array.from(
    new Set((rawHtmlOrText.match(/https?:\/\/[^\s"'<>)]+/gi) || []))
  );

  const registrationUrl =
    urlCandidates.find((u) =>
      /mrs\.gcis\.gov\.za|docs\.google\.com\/forms|forms\.gle|zoom\.us|teams\.microsoft|eventbrite|register|accreditation|rsvp/i.test(u)
    ) || sourceUrl;

  const blockMatch = cleanText.match(/(RSVP|Media accreditation|Registration|Enquiries)\s*:?([\s\S]{0,450})/i);
  const block = blockMatch ? blockMatch[0] : cleanText;

  const emails = Array.from(new Set(block.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/gi) || []));
  const phones = Array.from(new Set(block.match(/(\+27|0)\s*\(?\d{1,2}\)?[\s-]?\d{3}[\s-]?\d{4}/g) || []));
  const arrivalMatch = cleanText.match(/media\s+to\s+arrive\s+(?:at|by)\s+([0-9h:apm\s]+)/i);
  const deadlineMatch = cleanText.match(/(?:RSVP|accreditation|registration)[^.\n]*?\bby\s+([^.\n]+)/i);

  const steps = [];
  if (registrationUrl && registrationUrl !== sourceUrl) {
    steps.push(`Register directly at: ${registrationUrl}.`);
  }
  if (emails.length > 0) {
    steps.push(`Email Full Name, Media House, Press Card/ID No., and Mobile to ${emails.join(' and ')}.`);
  }
  if (phones.length > 0) {
    steps.push(`Confirm via phone/WhatsApp on ${phones[0]}.`);
  }
  if (steps.length === 0) {
    steps.push(`Open the Registration / Source Website button below to register or RSVP online.`);
  }
  if (deadlineMatch) steps.push(`Deadline: ${deadlineMatch[1].trim()}.`);
  if (arrivalMatch) steps.push(`Media arrival: ${arrivalMatch[1].trim()}.`);

  return {
    emails,
    phones,
    registrationUrl,
    sourceUrl,
    instructions: steps.join(' '),
    accreditationNotes: 'Carry a valid Press Card and SA ID or Passport for security access.',
  };
}

function buildEvent(id, title, rawContent, dateStr, sourceUrl, host, forceInclude = false) {
  const cleanTitle = stripCdataAndHtml(title);
  const cleanBody = stripCdataAndHtml(rawContent);
  const combined = `${cleanTitle}\n${cleanBody}`;
  const lower = combined.toLowerCase();

  const isInvite = /media\s+(invite|advisory|alert|accreditation|briefing)|members of the media|register|seminar|symposium|dialogue|venue\s*:|rsvp\s*:/i.test(
    combined
  );
  const isDiplo = DIPLOMATIC_KEYWORDS.some((kw) => lower.includes(kw));
  if (!forceInclude && !isInvite && !isDiplo) return null;

  const timeMatch = cleanBody.match(/Time\s*:\s*\n?\s*([^\n]+)/i);
  const dateInfo = parseEventDateInfo(cleanBody, dateStr);
  const location = resolveLocation(combined);
  const rsvp = extractRsvpAndLinks(rawContent, cleanBody, sourceUrl);

  return {
    id,
    title: cleanTitle,
    hostOrganisation: host,
    countriesInvolved: ['South Africa', 'International Partners'],
    date: dateInfo.displayDate,
    eventTimestamp: dateInfo.parsedMs,
    timingStatus: dateInfo.timingStatus,
    daysAwayLabel: dateInfo.daysAwayLabel,
    startTime: timeMatch ? timeMatch[1].trim() : 'See source website',
    isLiveSource: true,
    location,
    rsvp,
    sourceUrl,
    constructiveBrief: {
      whyItMatters:
        cleanBody.split('\n').find((l) => l.length > 55)?.slice(0, 220) + '...' ||
        'Official South African diplomatic engagement.',
      questionsForMedia: ['What trade, visa, or fellowship outcomes benefit Gauteng youth and SMMEs?'],
    },
  };
}

async function fetchRssFeed(feedUrl, label, forceInclude = true) {
  try {
    const res = await fetch(feedUrl, { headers: FETCH_HEADERS, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
    const events = [];

    for (const item of items.slice(0, 12)) {
      const title = (item.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || label;
      const link = stripCdataAndHtml((item.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || feedUrl);
      const pubDate = (item.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || new Date().toISOString();
      const content =
        (item.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/i) || [])[1] ||
        (item.match(/<description>([\s\S]*?)<\/description>/i) || [])[1] ||
        '';

      const ev = buildEvent(`rss-${link.slice(-16)}`, title, content, pubDate, link, label, forceInclude);
      if (ev) events.push(ev);
    }
    return events;
  } catch {
    return [];
  }
}

async function fetchDircoApi() {
  try {
    const res = await fetch('https://dirco.gov.za/wp-json/wp/v2/posts?per_page=20&_fields=id,date,link,title,content', {
      headers: FETCH_HEADERS,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const posts = await res.json();
    return posts
      .map((p) => buildEvent(`dirco-${p.id}`, p.title?.rendered || '', p.content?.rendered || '', p.date, p.link, 'DIRCO (Live)'))
      .filter(Boolean);
  } catch {
    return [];
  }
}

async function fetchGovZa() {
  try {
    const res = await fetch('https://www.gov.za/newsroom/media-advisories', {
      headers: FETCH_HEADERS,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const html = await res.text();
    const matches = Array.from(html.matchAll(/href="(\/newsroom\/media-advisories\/[^"]+)"[^>]*>([^<]+)</gi)).slice(0, 15);
    const out = [];
    for (const [, path, rawTitle] of matches) {
      if (!DIPLOMATIC_KEYWORDS.some((kw) => rawTitle.toLowerCase().includes(kw))) continue;
      const url = `https://www.gov.za${path}`;
      const pageRes = await fetch(url, { headers: FETCH_HEADERS, signal: AbortSignal.timeout(6000) });
      if (!pageRes.ok) continue;
      const ev = buildEvent(`gov-${path.slice(-12)}`, rawTitle, await pageRes.text(), new Date().toISOString(), url, 'Gov.za (Live)');
      if (ev) out.push(ev);
    }
    return out;
  } catch {
    return [];
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const [invitesRss, advisoriesRss, dircoEventsRss, saiiaEventsRss, dircoApi, govza] = await Promise.all([
    fetchRssFeed('https://dirco.gov.za/category/media-invite/feed/', 'DIRCO Media Invite', true),
    fetchRssFeed('https://dirco.gov.za/category/media-advisory/feed/', 'DIRCO Media Advisory', true),
    fetchRssFeed('https://dirco.gov.za/events/feed/', 'DIRCO Events Calendar', true),
    fetchRssFeed('https://saiia.org.za/events/feed/', 'SAIIA Events (Joburg)', true),
    fetchDircoApi(),
    fetchGovZa(),
  ]);

  const seen = new Set();
  const unique = [];
  for (const ev of [...invitesRss, ...advisoriesRss, ...dircoEventsRss, ...saiiaEventsRss, ...dircoApi, ...govza]) {
    const key = ev.title.toLowerCase().slice(0, 55);
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(ev);
    }
  }

  // STRICT SORT:
  // 1. TODAY first
  // 2. UPCOMING soonest-first (tomorrow before next month)
  // 3. PAST most-recent-first at the bottom
  const statusWeight = { TODAY: 1, UPCOMING: 2, ONGOING: 3, PAST: 4 };
  unique.sort((a, b) => {
    const wA = statusWeight[a.timingStatus] || 3;
    const wB = statusWeight[b.timingStatus] || 3;
    if (wA !== wB) return wA - wB;

    if (a.timingStatus === 'UPCOMING') {
      // Soonest upcoming date first!
      return a.eventTimestamp - b.eventTimestamp;
    }
    // Past events: most recent first
    return b.eventTimestamp - a.eventTimestamp;
  });

  res.status(200).json({
    appName: 'Diplomatically Involved',
    syncedAt: new Date().toISOString(),
    upcomingCount: unique.filter((e) => e.timingStatus === 'TODAY' || e.timingStatus === 'UPCOMING').length,
    totalCount: unique.length,
    events: unique,
  });
}
