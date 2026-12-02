import dns from 'node:dns/promises';
import net from 'node:net';

export const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'yahoo.co.in',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'aol.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
  'zoho.com',
  'mail.com',
  'gmx.com',
  'rediffmail.com',
  'yandex.com',
]);

export const TRUSTED_ATS_DOMAINS = [
  'greenhouse.io',
  'lever.co',
  'myworkdayjobs.com',
  'ashbyhq.com',
  'smartrecruiters.com',
  'icims.com',
  'workable.com',
  'bamboohr.com',
  'jobvite.com',
  'taleo.net',
  'successfactors.com',
  'wellfound.com',
  'linkedin.com',
  'naukri.com',
  'internshala.com',
];

export const UNOFFICIAL_LINK_PATTERNS = [
  'bit.ly',
  'tinyurl.com',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
  't.co',
  'goo.gl',
  'is.gd',
  'forms.gle',
  'docs.google.com',
  'typeform.com',
  'jotform.com',
  'wa.me',
  'chat.whatsapp.com',
  't.me',
  'telegram.me',
  'telegram.dog',
];

export const SUSPICIOUS_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'loan',
  'work',
  'gq',
  'tk',
  'ml',
  'cf',
  'ga',
  'buzz',
  'icu',
  'cfd',
  'sbs',
  'shop',
]);

/**
 * Extracts normalized hostname from a URL or domain string.
 */
export function extractHostname(input) {
  if (!input || typeof input !== 'string') return '';
  let trimmed = input.trim();
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * Computes approximate registrable root domain (e.g., careers.acme.co.in -> acme.co.in).
 */
export function getRootDomain(hostname) {
  if (!hostname) return '';
  const clean = hostname.toLowerCase().replace(/^www\./, '');
  if (net.isIP(clean)) return clean;
  const parts = clean.split('.').filter(Boolean);
  if (parts.length <= 2) return clean;
  const twoPartTlds = new Set(['co.in', 'co.uk', 'org.uk', 'com.au', 'co.jp', 'ac.in', 'edu.in', 'gov.in']);
  const lastTwo = parts.slice(-2).join('.');
  if (twoPartTlds.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return parts.slice(-2).join('.');
}

function isPrivateIp(ip) {
  if (!ip) return true;
  if (ip === '::1' || ip.startsWith('fe80:') || ip.startsWith('fc') || ip.startsWith('fd')) {
    return true;
  }
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some(Number.isNaN)) return false;
  if (parts[0] === 10) return true;
  if (parts[0] === 127) return true;
  if (parts[0] === 169 && parts[1] === 254) return true;
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  if (parts[0] === 192 && parts[1] === 168) return true;
  if (parts[0] === 0) return true;
  return false;
}

function isPublicSafeHostname(hostname) {
  if (!hostname) return false;
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower.endsWith('.local') || lower.endsWith('.internal')) {
    return false;
  }
  if (net.isIP(lower) && isPrivateIp(lower)) {
    return false;
  }
  return true;
}

async function resolveDnsInfo(hostname) {
  if (!hostname || !isPublicSafeHostname(hostname)) {
    return { reachable: false, error: 'Blocked or invalid hostname', addresses: [], mxRecords: [] };
  }
  const result = {
    hostname,
    addresses: [],
    mxRecords: [],
    dnsError: null,
  };

  try {
    const aRecords = await Promise.race([
      dns.resolve4(hostname),
      new Promise((_, reject) => setTimeout(() => reject(new Error('DNS timeout')), 3000)),
    ]);
    result.addresses = aRecords || [];
  } catch (err) {
    result.dnsError = err.code || err.message;
  }

  try {
    const mx = await Promise.race([
      dns.resolveMx(hostname),
      new Promise((_, reject) => setTimeout(() => reject(new Error('MX timeout')), 3000)),
    ]);
    result.mxRecords = (mx || []).map((r) => r.exchange);
  } catch {
    // MX may legitimately live on root domain or fail independently
  }

  return result;
}

async function probeHttpUrl(rawUrl) {
  if (!rawUrl) return { checked: false, ok: false, reason: 'No URL provided' };
  let target = rawUrl.trim();
  if (!/^https?:\/\//i.test(target)) {
    target = `https://${target}`;
  }
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return { checked: false, ok: false, reason: 'Invalid URL format' };
  }
  if (!['http:', 'https:'].includes(parsed.protocol) || !isPublicSafeHostname(parsed.hostname)) {
    return { checked: false, ok: false, reason: 'Unsafe or non-HTTP URL' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'TrustHire-Verification-Bot/1.0 (+https://trusthire.local)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    const contentType = res.headers.get('content-type') || '';
    let title = '';
    let snippet = '';
    if (contentType.includes('text/html')) {
      const text = (await res.text()).slice(0, 24000);
      const titleMatch = text.match(/<title[^>]*>([^<]{1,140})<\/title>/i);
      if (titleMatch) {
        title = titleMatch[1].replace(/\s+/g, ' ').trim();
      }
      snippet = text
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 1200);
    }
    return {
      checked: true,
      ok: res.ok,
      status: res.status,
      finalUrl: res.url,
      finalHost: extractHostname(res.url),
      title,
      snippet,
      usesHttps: res.url.startsWith('https://'),
    };
  } catch (err) {
    return {
      checked: true,
      ok: false,
      reason: err.name === 'AbortError' ? 'Request timed out' : err.message || 'Network unavailable',
    };
  } finally {
    clearTimeout(timeout);
  }
}

function isUrlShortenerOrUnofficial(urlStr) {
  if (!urlStr) return null;
  const lower = urlStr.toLowerCase();
  return UNOFFICIAL_LINK_PATTERNS.find((pat) => lower.includes(pat)) || null;
}

function isTrustedAtsHost(host) {
  if (!host) return false;
  const root = getRootDomain(host);
  return TRUSTED_ATS_DOMAINS.some((ats) => host === ats || host.endsWith(`.${ats}`) || root === ats);
}

/**
 * Runs structured company & recruiter verification checks.
 * Each check returns status in: 'Verified' | 'Mismatch' | 'Not Verified' | 'Unable to Check'
 */
export async function verifyCompanyDetails(payload) {
  const {
    companyName = '',
    recruiterEmail = '',
    websiteUrl = '',
    applicationUrl = '',
    careersPageUrl = '',
    jobRole = '',
  } = payload || {};

  const emailDomain = recruiterEmail.includes('@')
    ? recruiterEmail.split('@')[1].trim().toLowerCase()
    : '';
  const emailRoot = getRootDomain(emailDomain);

  const websiteHost = extractHostname(websiteUrl);
  const websiteRoot = getRootDomain(websiteHost);

  const appHost = extractHostname(applicationUrl);
  const appRoot = getRootDomain(appHost);

  const careersHost = extractHostname(careersPageUrl);
  const careersRoot = getRootDomain(careersHost);

  // Candidate official domain: explicit website > careers page > non-free email domain
  const officialDomain =
    websiteRoot ||
    careersRoot ||
    (emailRoot && !FREE_EMAIL_DOMAINS.has(emailRoot) ? emailRoot : '');

  const [officialDns, emailDns, websiteHttp, careersHttp, appHttp] = await Promise.all([
    officialDomain ? resolveDnsInfo(officialDomain) : Promise.resolve(null),
    emailDomain && emailDomain !== officialDomain ? resolveDnsInfo(emailDomain) : Promise.resolve(null),
    websiteUrl ? probeHttpUrl(websiteUrl) : officialDomain ? probeHttpUrl(`https://${officialDomain}`) : Promise.resolve(null),
    careersPageUrl ? probeHttpUrl(careersPageUrl) : Promise.resolve(null),
    applicationUrl ? probeHttpUrl(applicationUrl) : Promise.resolve(null),
  ]);

  const effectiveOfficialDns = officialDns;
  const effectiveEmailDns = emailDomain === officialDomain ? officialDns : emailDns;

  // Check 1: Official company website identification
  let websiteCheck;
  if (!officialDomain) {
    websiteCheck = {
      id: 'official_website',
      label: 'Official Company Website',
      status: 'Not Verified',
      method: 'Live Backend Check',
      summary: companyName
        ? `No official website URL was found in the offer for "${companyName}". Enter the company's official website to verify.`
        : 'No company name or official website URL could be extracted from the message.',
      details: 'Without a verifiable official domain, anyone can impersonate a company name.',
    };
  } else if (websiteHttp && websiteHttp.checked && websiteHttp.ok) {
    const dnsNote = effectiveOfficialDns?.addresses?.length
      ? `DNS resolved (${effectiveOfficialDns.addresses[0]})`
      : 'HTTP responded';
    websiteCheck = {
      id: 'official_website',
      label: 'Official Company Website',
      status: 'Verified',
      method: 'Live Backend Check',
      summary: `Domain "${officialDomain}" is reachable over ${websiteHttp.usesHttps ? 'HTTPS' : 'HTTP'} (HTTP ${websiteHttp.status}).`,
      details: `${dnsNote}${websiteHttp.title ? ` • Page title: "${websiteHttp.title}"` : ''}. Confirm this matches the real company "${companyName || officialDomain}".`,
    };
  } else if (effectiveOfficialDns && effectiveOfficialDns.addresses.length > 0) {
    websiteCheck = {
      id: 'official_website',
      label: 'Official Company Website',
      status: 'Verified',
      method: 'Live Backend Check',
      summary: `Domain "${officialDomain}" has valid DNS records (${effectiveOfficialDns.addresses[0]}).`,
      details: websiteHttp?.reason
        ? `Direct HTTP fetch was blocked or timed out (${websiteHttp.reason}), which some firewalls enforce.`
        : 'DNS A record confirmed.',
    };
  } else {
    websiteCheck = {
      id: 'official_website',
      label: 'Official Company Website',
      status: 'Unable to Check',
      method: 'Live Backend Check',
      summary: `Could not reach or resolve "${officialDomain}" from this environment.`,
      details: websiteHttp?.reason || effectiveOfficialDns?.dnsError || 'Network/DNS lookup unavailable or domain does not exist.',
    };
  }

  // Check 2: Recruiter email domain vs official company domain
  let emailCheck;
  if (!recruiterEmail) {
    emailCheck = {
      id: 'recruiter_email',
      label: 'Recruiter Email Domain Match',
      status: 'Not Verified',
      method: 'Live Backend + Domain Check',
      summary: 'No recruiter email address was found in the offer text.',
      details: 'Legitimate recruiters typically communicate from a corporate email address.',
    };
  } else if (FREE_EMAIL_DOMAINS.has(emailDomain) || FREE_EMAIL_DOMAINS.has(emailRoot)) {
    emailCheck = {
      id: 'recruiter_email',
      label: 'Recruiter Email Domain Match',
      status: 'Mismatch',
      method: 'Domain & Pattern Check',
      summary: `Recruiter uses free webmail "${emailDomain}" instead of an official corporate domain.`,
      details: companyName
        ? `Real HR teams at "${companyName}" rarely send official offer letters from ${emailDomain}.`
        : 'Free email providers are heavily abused in recruitment scams.',
    };
  } else if (officialDomain && emailRoot === officialDomain) {
    const hasMx = (effectiveEmailDns?.mxRecords?.length || 0) > 0;
    emailCheck = {
      id: 'recruiter_email',
      label: 'Recruiter Email Domain Match',
      status: 'Verified',
      method: hasMx ? 'Live Backend DNS/MX Check' : 'Domain Match Check',
      summary: `Recruiter email domain (${emailDomain}) matches the company domain (${officialDomain}).`,
      details: hasMx
        ? `Mail exchange (MX) records verified (${effectiveEmailDns.mxRecords[0]}). Remember email headers in screenshots can still be spoofed.`
        : 'Domain string matches; MX records could not be confirmed from this environment.',
    };
  } else if (officialDomain && emailRoot !== officialDomain) {
    emailCheck = {
      id: 'recruiter_email',
      label: 'Recruiter Email Domain Match',
      status: 'Mismatch',
      method: 'Domain Comparison Check',
      summary: `Recruiter email domain (${emailDomain}) does NOT match the company domain (${officialDomain}).`,
      details: 'Domain mismatch is a major impersonation indicator unless the sender is a verified recruiting agency.',
    };
  } else {
    emailCheck = {
      id: 'recruiter_email',
      label: 'Recruiter Email Domain Match',
      status: 'Not Verified',
      method: 'Live Backend Check',
      summary: `Recruiter uses custom domain "${emailDomain}", but no official company website was supplied to compare against.`,
      details: effectiveEmailDns?.mxRecords?.length
        ? `MX records exist for ${emailDomain}. Provide the official company website above to verify a match.`
        : 'Supply the expected official company website to verify whether this domain belongs to the real company.',
    };
  }

  // Check 3: Application URL domain check
  let applicationCheck;
  const unofficialPattern = isUrlShortenerOrUnofficial(applicationUrl);
  if (!applicationUrl) {
    applicationCheck = {
      id: 'application_url',
      label: 'Application Link Domain Check',
      status: 'Not Verified',
      method: 'URL Pattern Check',
      summary: 'No explicit application URL was detected in the submitted message.',
      details: 'Ask how applications are submitted—official roles use the company domain or known ATS portals.',
    };
  } else if (unofficialPattern) {
    applicationCheck = {
      id: 'application_url',
      label: 'Application Link Domain Check',
      status: 'Mismatch',
      method: 'URL Pattern Check',
      summary: `Application link uses an unofficial form, messaging channel, or URL shortener ("${unofficialPattern}").`,
      details: 'Scammers use Google Forms, WhatsApp/Telegram links, or bit.ly shorteners to bypass company domain verification.',
    };
  } else if (officialDomain && appRoot === officialDomain) {
    applicationCheck = {
      id: 'application_url',
      label: 'Application Link Domain Check',
      status: 'Verified',
      method: appHttp?.checked ? 'Live Backend + Domain Check' : 'Domain Comparison Check',
      summary: `Application URL host (${appHost}) matches the official company domain (${officialDomain}).`,
      details: appHttp?.ok
        ? `HTTPS/HTTP check returned status ${appHttp.status}.`
        : 'Domain matches official domain.',
    };
  } else if (isTrustedAtsHost(appHost)) {
    applicationCheck = {
      id: 'application_url',
      label: 'Application Link Domain Check',
      status: 'Verified',
      method: 'ATS Registry + Domain Check',
      summary: `Application URL points to a recognized Applicant Tracking System (${appHost}).`,
      details: 'Verify that the company slug/path inside the ATS URL genuinely corresponds to the hiring company.',
    };
  } else if (officialDomain && appRoot && appRoot !== officialDomain) {
    applicationCheck = {
      id: 'application_url',
      label: 'Application Link Domain Check',
      status: 'Mismatch',
      method: 'Domain Comparison Check',
      summary: `Application URL domain (${appHost}) does NOT match the company domain (${officialDomain}).`,
      details: 'Applying on an unrelated third-party website increases credential harvesting and fee-scam risk.',
    };
  } else {
    applicationCheck = {
      id: 'application_url',
      label: 'Application Link Domain Check',
      status: 'Not Verified',
      method: 'Local URL Check',
      summary: `Found application URL (${appHost || applicationUrl}), but could not confirm ownership without an official company domain.`,
      details: 'Provide the company’s official website to compare domains.',
    };
  }

  // Check 4: Careers page comparison
  let careersCheck;
  if (!careersPageUrl) {
    careersCheck = {
      id: 'careers_page',
      label: 'Official Careers Page Comparison',
      status: 'Not Verified',
      method: 'Manual / Optional URL Check',
      summary: 'No official careers page URL was provided or extracted for live job-listing comparison.',
      details: jobRole
        ? `Paste the company's official careers page URL above to check if "${jobRole}" appears on their site, or verify manually on their website.`
        : 'Paste the company’s official careers page URL above to check accessibility and role keywords.',
    };
  } else if (careersHttp && careersHttp.checked && careersHttp.ok) {
    const roleTokens = (jobRole || '')
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 3);
    const matchedTokens = roleTokens.filter((t) => careersHttp.snippet.includes(t));
    const hasRoleMatch = roleTokens.length > 0 && matchedTokens.length >= Math.min(2, roleTokens.length);

    if (officialDomain && careersRoot && careersRoot !== officialDomain) {
      careersCheck = {
        id: 'careers_page',
        label: 'Official Careers Page Comparison',
        status: 'Mismatch',
        method: 'Live Backend HTTP Check',
        summary: `Provided careers URL (${careersHost}) does not match the official domain (${officialDomain}).`,
        details: 'Ensure you are comparing against the company’s genuine careers portal.',
      };
    } else if (hasRoleMatch) {
      careersCheck = {
        id: 'careers_page',
        label: 'Official Careers Page Comparison',
        status: 'Verified',
        method: 'Live Backend HTTP Check',
        summary: `Careers page (${careersHost}) is live and contains role keywords (${matchedTokens.join(', ')}).`,
        details: 'Still confirm the exact role ID, location, and application steps directly on the page.',
      };
    } else {
      careersCheck = {
        id: 'careers_page',
        label: 'Official Careers Page Comparison',
        status: 'Not Verified',
        method: 'Live Backend HTTP Check',
        summary: `Careers page (${careersHost}) loaded (HTTP ${careersHttp.status}), but the role "${jobRole || 'listed in offer'}" was not directly detected in static HTML.`,
        details: 'Many modern career portals load listings dynamically via JavaScript. Open the careers page directly in your browser to confirm.',
      };
    }
  } else {
    careersCheck = {
      id: 'careers_page',
      label: 'Official Careers Page Comparison',
      status: 'Unable to Check',
      method: 'Live Backend HTTP Check',
      summary: `Could not fetch careers page "${careersPageUrl}" from the server.`,
      details: careersHttp?.reason || 'The site may block automated requests or be unreachable. Open it directly in your browser.',
    };
  }

  // Check 5: Domain mismatches & suspicious URL patterns
  const urlChecks = [websiteUrl, applicationUrl, careersPageUrl].filter(Boolean);
  const suspiciousFindings = [];

  for (const raw of urlChecks) {
    const host = extractHostname(raw);
    if (!host) continue;
    if (net.isIP(host)) {
      suspiciousFindings.push(`Uses raw IP address instead of domain (${host})`);
    }
    const tld = host.split('.').pop();
    if (tld && SUSPICIOUS_TLDS.has(tld)) {
      suspiciousFindings.push(`Uses high-risk / low-reputation TLD (.${tld}) on ${host}`);
    }
    if (/^http:\/\//i.test(raw.trim())) {
      suspiciousFindings.push(`Uses unencrypted HTTP instead of HTTPS (${raw})`);
    }
    const shortener = isUrlShortenerOrUnofficial(raw);
    if (shortener) {
      suspiciousFindings.push(`Contains unofficial redirect/form/chat domain (${shortener})`);
    }
    if (host.includes('--') || (host.match(/-/g) || []).length >= 3) {
      suspiciousFindings.push(`Excessive hyphens in domain (${host}), common in lookalike domains`);
    }
  }

  if (
    officialDomain &&
    emailRoot &&
    !FREE_EMAIL_DOMAINS.has(emailRoot) &&
    emailRoot !== officialDomain
  ) {
    suspiciousFindings.push(`Email domain (${emailRoot}) differs from website domain (${officialDomain})`);
  }

  let patternCheck;
  if (suspiciousFindings.length > 0) {
    patternCheck = {
      id: 'url_patterns',
      label: 'Domain & URL Pattern Integrity',
      status: 'Mismatch',
      method: 'Live + Heuristic Pattern Check',
      summary: `${suspiciousFindings.length} suspicious domain or URL pattern(s) detected.`,
      details: suspiciousFindings.join(' • '),
    };
  } else if (urlChecks.length === 0 && !emailDomain) {
    patternCheck = {
      id: 'url_patterns',
      label: 'Domain & URL Pattern Integrity',
      status: 'Not Verified',
      method: 'Heuristic Pattern Check',
      summary: 'No URLs or email domains were present to inspect for lookalike or suspicious patterns.',
      details: 'Offers sent solely via screenshots or plain chat without links require manual verification.',
    };
  } else if (websiteHttp?.ok || effectiveOfficialDns?.addresses?.length) {
    patternCheck = {
      id: 'url_patterns',
      label: 'Domain & URL Pattern Integrity',
      status: 'Verified',
      method: 'Live + Heuristic Pattern Check',
      summary: 'No URL shorteners, IP links, suspicious TLDs, or cross-domain conflicts detected in provided links.',
      details: 'Always inspect spelling character-by-character (e.g., paypa1 vs paypal) before entering credentials.',
    };
  } else {
    patternCheck = {
      id: 'url_patterns',
      label: 'Domain & URL Pattern Integrity',
      status: 'Not Verified',
      method: 'Heuristic Pattern Check',
      summary: 'No obvious URL shortener or suspicious TLD patterns found locally, but live domain verification is incomplete.',
      details: 'Confirm the official company domain independently via a search engine.',
    };
  }

  return {
    source: 'backend',
    checkedAt: new Date().toISOString(),
    resolvedOfficialDomain: officialDomain || null,
    checks: [websiteCheck, emailCheck, applicationCheck, careersCheck, patternCheck],
  };
}
