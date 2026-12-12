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
    keywords: ['wits', 'chris seabrooke', 'east campus'],
    venueName: 'Wits University (East Campus)',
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
  'trade mission', 'investment forum', 'consular', 'foreign policy', 'the dtic',
];

function stripHtml(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8211;|&ndash;/g, '-')
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/\s+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function detectCity(text) {
  const l = text.toLowerCase();
  if (l.includes('kempton park') || l.includes('or tambo international') || l.includes('bonaero')) return 'Kempton Park';
  if (l.includes('boksburg') || l.includes('ekurhuleni') || l.includes('benoni') || l.includes('germiston') || l.includes('edenvale')) return 'Ekurhuleni';
  if (l.includes('sandton') || l.includes('sandhurst') || l.includes('sandown')) return 'Sandton';
  if (l.includes('midrand') || l.includes('gallagher') || l.includes('dbsa')) return 'Midrand';
  if (l.includes('pretoria') || l.includes('tshwane') || l.includes('hatfield') || l.includes('arcadia') || l.includes('dirco')) return 'Pretoria';
  if (l.includes('johannesburg') || l.includes('braamfontein') || l.includes('soweto')) return 'Johannesburg';
  return 'Other';
}

function resolveLocation(text) {
  const venueMatch = text.match(/(?:Venue|Location|Place)\s*:\s*([^\n]+)/i);
  const rawVenue = venueMatch ? venueMatch[1].trim() : '';
  const combined = `${rawVenue} ${text.slice(0, 600)}`.toLowerCase();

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
  const address = rawVenue || (isGauteng ? `${city}, Gauteng, South Africa` : 'See official advisory link');

  return {
    venueName: rawVenue || 'Official Diplomatic Venue',
    fullStreetAddress: address,
    city,
    isGautengPriority: isGauteng,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
  };
}

function extractRsvp(rawText, sourceUrl) {
  const blockMatch = rawText.match(/(RSVP|Media accreditation|Enquiries)\s*:?([\s\S]{0,450})/i);
  const block = blockMatch ? blockMatch[0] : rawText;

  const emails = Array.from(new Set(block.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/gi) || []));
  const phones = Array.from(new Set(block.match(/(\+27|0)\s*\(?\d{1,2}\)?[\s-]?\d{3}[\s-]?\d{4}/g) || []));
  const portalMatch = block.match(/https?:\/\/mrs\.gcis\.gov\.za[^\s)]+|https?:\/\/[^\s)]+/i);
  const portalUrl = portalMatch ? portalMatch[0] : undefined;
  const arrivalMatch = rawText.match(/media\s+to\s+arrive\s+(?:at|by)\s+([0-9h:apm\s]+)/i);
  const deadlineMatch = rawText.match(/(?:RSVP|accreditation)[^.\n]*?\bby\s+([^.\n]+)/i);

  const steps = [];
  if (portalUrl) steps.push(`Submit accreditation on portal: ${portalUrl}.`);
  if (emails.length > 0) steps.push(`Email Full Name, Media House, Press Card/ID No., and Mobile to ${emails.join(' and ')}.`);
  if (phones.length > 0) steps.push(`Confirm via phone/WhatsApp on ${phones[0]}.`);
  if (steps.length === 0) {
    steps.push(`Check the official advisory (${sourceUrl}) or email DIRCO Media Liaison with your Full Name, Media House, and ID/Press Card.`);
  }
  if (deadlineMatch) steps.push(`Deadline: ${deadlineMatch[1].trim()}.`);
  if (arrivalMatch) steps.push(`Media arrival: ${arrivalMatch[1].trim()}.`);

  return {
    emails: emails.length > 0 ? emails : ['media@dirco.gov.za'],
    phones,
    portalUrl,
    instructions: steps.join(' '),
    accreditationNotes: 'Bring a valid Press Card and SA ID or Passport for security screening.',
  };
}

function buildEvent(id, title, body, dateStr, sourceUrl, host) {
  const combined = `${title}\n${body}`;
  const lower = combined.toLowerCase();
  const isInvite = /media\s+(invite|advisory|alert|accreditation|briefing)|members of the media|venue\s*:|rsvp\s*:/i.test(combined);
  const isDiplo = DIPLOMATIC_KEYWORDS.some((kw) => lower.includes(kw));
  if (!isInvite && !isDiplo) return null;

  const dateMatch = body.match(/Date\s*:\s*([^\n]+)/i);
  const timeMatch = body.match(/Time\s*:\s*([^\n]+)/i);
  const location = resolveLocation(combined);

  return {
    id,
    title: stripHtml(title),
    hostOrganisation: host,
    countriesInvolved: ['South Africa', 'International Partners'],
    category: lower.includes('trade') || lower.includes('business') ? 'Trade & Business' : lower.includes('state visit') ? 'State Visit' : 'Media Invite',
    date: dateMatch ? dateMatch[1].trim() : new Date(dateStr).toDateString(),
    startTime: timeMatch ? timeMatch[1].trim() : 'See advisory details',
    isLiveSource: true,
    location,
    rsvp: extractRsvp(body, sourceUrl),
    sourceUrl,
    constructiveBrief: {
      whyItMatters: body.split('\n').find((l) => l.length > 60)?.slice(0, 220) + '...' || 'Official South African diplomatic engagement.',
      questionsForMedia: ['What trade, visa, or fellowship outcomes benefit Gauteng youth and SMMEs?'],
    },
  };
}

async function fetchDirco() {
  try {
    const res = await fetch('https://dirco.gov.za/wp-json/wp/v2/posts?per_page=20&_fields=id,date,link,title,content');
    if (!res.ok) return [];
    const posts = await res.json();
    return posts.map((p) => buildEvent(`dirco-${p.id}`, p.title?.rendered || 'DIRCO Advisory', stripHtml(p.content?.rendered || ''), p.date, p.link, 'DIRCO (Live)')).filter(Boolean);
  } catch {
    return [];
  }
}

async function fetchGovZa() {
  try {
    const res = await fetch('https://www.gov.za/newsroom/media-advisories');
    if (!res.ok) return [];
    const html = await res.text();
    const matches = Array.from(html.matchAll(/href="(\/newsroom\/media-advisories\/[^"]+)"[^>]*>([^<]+)</gi)).slice(0, 15);
    const out = [];
    for (const [, path, rawTitle] of matches) {
      if (!DIPLOMATIC_KEYWORDS.some((kw) => rawTitle.toLowerCase().includes(kw))) continue;
      const url = `https://www.gov.za${path}`;
      const pageRes = await fetch(url);
      if (!pageRes.ok) continue;
      const ev = buildEvent(`gov-${path.slice(-10)}`, rawTitle, stripHtml(await pageRes.text()), new Date().toISOString(), url, 'Gov.za (Live)');
      if (ev) out.push(ev);
    }
    return out;
  } catch {
    return [];
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const [dirco, govza] = await Promise.all([fetchDirco(), fetchGovZa()]);
  const combined = [...dirco, ...govza].sort((a, b) => {
    const score = (e) => (e.location.city === 'Kempton Park' ? 100 : e.location.city === 'Ekurhuleni' ? 90 : e.location.isGautengPriority ? 80 : 20);
    return score(b) - score(a);
  });

  res.status(200).json({
    appName: 'Diplomatically Involved',
    syncedAt: new Date().toISOString(),
    events: combined,
  });
}
