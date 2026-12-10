// schema.org JSON-LD for the page head. Registered as Nunjucks filters in
// .eleventy.js; templates print the result with `| safe` inside
// <script type="application/ld+json">.

/** Absolute URL for a /-rooted path; http(s) URLs pass through. */
export function absoluteUrl(src, siteUrl) {
  if (!src) return undefined;
  if (/^https?:\/\//.test(src)) return src;
  return `${siteUrl.replace(/\/$/, '')}${src.startsWith('/') ? '' : '/'}${src}`;
}

/** JSON for a <script> body: `<` is escaped so content cannot close the tag. */
function toScriptJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function organizationId(siteUrl) {
  return `${absoluteUrl('/', siteUrl)}#organization`;
}

// "Omaha, NE" → { locality: "Omaha", region: "NE" }
function splitCityRegion(text) {
  const match = /^(.+?),\s*([A-Z]{2})\b/.exec(text ?? '');
  return match ? { locality: match[1].trim(), region: match[2] } : undefined;
}

// Office address is free text, one line per address line:
//   "11167 Mill Valley Rd\nOmaha, NE 68154"
function postalAddress(office) {
  const lines = (office.address ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
  const last = lines.length ? lines[lines.length - 1] : '';
  const cityLine = /^(.+?),\s*([A-Z]{2})\s+(\d{5}(?:-\d{4})?)$/.exec(last);
  const fromName = splitCityRegion(office.name);
  const address = { '@type': 'PostalAddress', addressCountry: 'US' };
  if (cityLine) {
    const street = lines.slice(0, -1).join(', ');
    if (street) address.streetAddress = street;
    address.addressLocality = cityLine[1].trim();
    address.addressRegion = cityLine[2];
    address.postalCode = cityLine[3];
  } else if (fromName) {
    address.addressLocality = fromName.locality;
    address.addressRegion = fromName.region;
  }
  return address;
}

/**
 * Organization plus one LocalBusiness per office.
 * @param {object} site    src/_data/site.js
 * @param {Array}  offices the `offices` list from src/content/offices.md
 */
export function organizationJsonLd(site, offices = []) {
  const orgId = organizationId(site.url);
  const organization = {
    '@type': 'Organization',
    '@id': orgId,
    name: site.name,
    url: absoluteUrl('/', site.url),
  };
  if (site.tagline) organization.alternateName = site.tagline;
  if (site.logo?.src) organization.logo = absoluteUrl(site.logo.src, site.url);
  const sameAs = (site.social ?? []).map((s) => s?.href ?? s?.url ?? s).filter((s) => typeof s === 'string' && s);
  if (sameAs.length) organization.sameAs = sameAs;

  const businesses = (Array.isArray(offices) ? offices : []).map((office) => {
    const city = splitCityRegion(office.name)?.locality ?? office.name;
    const business = {
      '@type': 'LocalBusiness',
      name: `${site.name} ${city}`,
      url: absoluteUrl('/offices/', site.url),
      parentOrganization: { '@id': orgId },
      address: postalAddress(office),
    };
    if (office.phone) business.telephone = office.phone;
    if (site.logo?.src) business.image = absoluteUrl(site.logo.src, site.url);
    return business;
  });

  return toScriptJson({ '@context': 'https://schema.org', '@graph': [organization, ...businesses] });
}

/**
 * CreativeWork for a portfolio project page.
 * @param {object} project { title, url, description?, location?, cardImage?, media? }
 * @param {object} site    src/_data/site.js
 */
export function projectJsonLd(project, site) {
  const images = [project.cardImage, ...(project.media ?? []).filter((m) => m?.type === 'image')]
    .map((img) => absoluteUrl(img?.src, site.url))
    .filter(Boolean);
  const work = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    url: absoluteUrl(project.url, site.url),
    creator: { '@id': organizationId(site.url) },
  };
  if (project.description) work.description = project.description;
  const uniqueImages = [...new Set(images)];
  if (uniqueImages.length) work.image = uniqueImages;
  if (project.location) {
    const place = { '@type': 'Place', name: project.location };
    const city = splitCityRegion(project.location);
    if (city) {
      place.address = {
        '@type': 'PostalAddress',
        addressLocality: city.locality,
        addressRegion: city.region,
        addressCountry: 'US',
      };
    }
    work.locationCreated = place;
  }
  return toScriptJson(work);
}
