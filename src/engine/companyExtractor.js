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
  'rediffmail.com',
]);

const UNOFFICIAL_LINK_PATTERNS = [
  'bit.ly',
  'tinyurl.com',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
  'goo.gl',
  'is.gd',
  'forms.gle',
  'docs.google.com/forms',
  'typeform.com',
  'jotform.com',
  'wa.me',
  'chat.whatsapp.com',
  't.me',
  'telegram.me',
];

const TRUSTED_ATS_DOMAINS = [
  'greenhouse.io',
  'lever.co',
  'myworkdayjobs.com',
  'ashbyhq.com',
  'smartrecruiters.com',
  'icims.com',
  'workable.com',
  'bamboohr.com',
  'jobvite.com',
  'wellfound.com',
  'linkedin.com',
  'internshala.com',
];

export function extractHostname(input) {
  if (!input) return '';
  let target = input.trim();
  if (!/^https?:\/\//i.test(target)) {
    target = `https://${target}`;
  }
  try {
    return new URL(target).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function getRootDomain(hostname) {
  if (!hostname) return '';
  const clean = hostname.toLowerCase().replace(/^www\./, '');
  const parts = clean.split('.').filter(Boolean);
  if (parts.length <= 2) return clean;
  const twoPartTlds = new Set(['co.in', 'co.uk', 'org.uk', 'com.au', 'ac.in', 'edu.in']);
  if (twoPartTlds.has(parts.slice(-2).join('.')) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return parts.slice(-2).join('.');
}

function cleanCapturedValue(val) {
  return (val || '')
    .replace(/[.,;:!?)]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts structured recruitment entities from raw offer text.
 */
export function extractCompanyEntities(text) {
  if (!text || typeof text !== 'string') {
    return {
      companyName: '',
      recruiterEmail: '',
      websiteUrl: '',
      applicationUrl: '',
      careersPageUrl: '',
      jobRole: '',
      allUrls: [],
      allEmails: [],
    };
  }

  // 1. Emails
  const emailMatches =
    text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g) || [];
  const allEmails = [...new Set(emailMatches.map((e) => e.toLowerCase()))];
  const recruiterEmail = allEmails[0] || '';

  // 2. URLs
  const urlMatches =
    text.match(/https?:\/\/[^\s<>"')]+|(?:bit\.ly|tinyurl\.com|forms\.gle|wa\.me|t\.me)\/[^\s<>"')]+/gi) ||
    [];
  const allUrls = [...new Set(urlMatches.map((u) => cleanCapturedValue(u)))];

  let websiteUrl = '';
  let applicationUrl = '';
  let careersPageUrl = '';

  for (const raw of allUrls) {
    const lower = raw.toLowerCase();
    const isUnofficial = UNOFFICIAL_LINK_PATTERNS.some((p) => lower.includes(p));
    const host = extractHostname(raw);
    const isAts = TRUSTED_ATS_DOMAINS.some((a) => host === a || host.endsWith(`.${a}`));

    if (lower.includes('career') || lower.includes('/jobs')) {
      if (!careersPageUrl && !isUnofficial) careersPageUrl = raw;
    }

    if (isUnofficial || isAts || lower.includes('apply') || lower.includes('form') || lower.includes('register')) {
      if (!applicationUrl) applicationUrl = raw;
    } else if (!websiteUrl) {
      websiteUrl = raw;
    }
  }

  // Fallback: if we have an unofficial URL or ATS URL and no websiteUrl, see if another URL exists
  if (!websiteUrl && allUrls.length > 0) {
    const nonUnofficial = allUrls.find(
      (u) => !UNOFFICIAL_LINK_PATTERNS.some((p) => u.toLowerCase().includes(p))
    );
    if (nonUnofficial && nonUnofficial !== applicationUrl) {
      websiteUrl = nonUnofficial;
    }
  }

  // 3. Job or Internship Role
  let jobRole = '';
  const rolePatterns = [
    /\b(?:role|position|profile|designation|opening)\s*(?:of|for|:|-)\s*([A-Z][A-Za-z0-9/&+\- ]{3,55}?)(?=\s+(?:at|with|in|@)\b|[.,\n]|$)/i,
    /\bfor\s+(?:the\s+|a\s+|an\s+)?([A-Z][A-Za-z0-9/&+\- ]{2,45}?\b(?:Intern|Internship|Developer|Engineer|Analyst|Designer|Associate|Trainee|Executive|Manager|Specialist))\b(?=\s+(?:role|position|program|at|with)\b|[.,\n]|$)/,
    /\b([A-Z][A-Za-z0-9/&+\- ]{2,40}?\b(?:Intern|Internship|Developer|Engineer|Analyst|Designer|Trainee))\b/,
  ];

  for (const pat of rolePatterns) {
    const match = text.match(pat);
    if (match && match[1]) {
      const candidate = cleanCapturedValue(match[1]);
      if (candidate.length >= 4 && candidate.length <= 65) {
        jobRole = candidate;
        break;
      }
    }
  }

  // 4. Company Name
  let companyName = '';
  const companyPatterns = [
    /\b(?:Company|Organization|Organisation|Employer)\s*(?:Name)?\s*[:\-]\s*([A-Z][A-Za-z0-9&.,' \-]{2,55}?)(?=\n|$|[|;])/,
    /\b(?:at|with|from|join)\s+([A-Z][A-Za-z0-9&.'\-]+(?:\s+[A-Z][A-Za-z0-9&.'\-]+){0,3}\s+(?:Technologies|Tech|Labs|Solutions|Systems|Pvt\.?\s*Ltd\.?|Private\s+Limited|Inc\.?|LLC|Ltd\.?|Corp\.?|Corporation|Studios|Digital|Services|Infotech|Software))\b/,
    /\b([A-Z][A-Za-z0-9&.'\-]+(?:\s+[A-Z][A-Za-z0-9&.'\-]+){0,3}\s+(?:Technologies|Tech|Labs|Solutions|Systems|Pvt\.?\s*Ltd\.?|Private\s+Limited|Inc\.?|LLC|Ltd\.?|Corp\.?|Infotech|Software))\b/,
    /\b(?:position|role|internship|offer|selected|shortlisted)[^.\n]{0,35}\bat\s+([A-Z][A-Za-z0-9&.'\-]+(?:\s+[A-Z][A-Za-z0-9&.'\-]+){0,2})(?=\s*\(|\s*[.,\n]|$)/,
  ];

  for (const pat of companyPatterns) {
    const match = text.match(pat);
    if (match && match[1]) {
      const candidate = cleanCapturedValue(match[1]);
      if (candidate.length >= 2 && !/^(Work|Home|Remote|India|Office|WhatsApp|Telegram|Google)$/i.test(candidate)) {
        companyName = candidate;
        break;
      }
    }
  }

  // Infer from non-free corporate email domain if still missing
  if (!companyName && recruiterEmail) {
    const domain = recruiterEmail.split('@')[1] || '';
    const root = getRootDomain(domain);
    if (root && !FREE_EMAIL_DOMAINS.has(root)) {
      const label = root.split('.')[0];
      if (label && label.length > 2) {
        companyName = label.charAt(0).toUpperCase() + label.slice(1);
      }
    }
  }

  return {
    companyName,
    recruiterEmail,
    websiteUrl,
    applicationUrl,
    careersPageUrl,
    jobRole,
    allUrls,
    allEmails,
  };
}

/**
 * Local heuristic fallback used ONLY when the backend verification API is unreachable.
 * Clearly marks checks as Local Heuristic / Unable to Check and never fakes live verification.
 */
export function runLocalVerificationFallback(entities) {
  const {
    companyName = '',
    recruiterEmail = '',
    websiteUrl = '',
    applicationUrl = '',
    careersPageUrl = '',
  } = entities || {};

  const emailDomain = recruiterEmail.includes('@')
    ? recruiterEmail.split('@')[1].trim().toLowerCase()
    : '';
  const emailRoot = getRootDomain(emailDomain);
  const websiteRoot = getRootDomain(extractHostname(websiteUrl));
  const appHost = extractHostname(applicationUrl);
  const appRoot = getRootDomain(appHost);
  const careersRoot = getRootDomain(extractHostname(careersPageUrl));

  const officialDomain =
    websiteRoot ||
    careersRoot ||
    (emailRoot && !FREE_EMAIL_DOMAINS.has(emailRoot) ? emailRoot : '');

  const isUnofficialApp = UNOFFICIAL_LINK_PATTERNS.some((p) =>
    applicationUrl.toLowerCase().includes(p)
  );
  const isTrustedAts = TRUSTED_ATS_DOMAINS.some(
    (a) => appHost === a || appHost.endsWith(`.${a}`)
  );

  const checks = [
    {
      id: 'official_website',
      label: 'Official Company Website',
      status: officialDomain ? 'Unable to Check' : 'Not Verified',
      method: 'Local Heuristic (Backend Offline)',
      summary: officialDomain
        ? `Domain "${officialDomain}" was detected, but live DNS/HTTP reachability could not be checked because the verification backend is offline.`
        : companyName
          ? `No official website URL was found for "${companyName}".`
          : 'No company website URL was found in the offer.',
      details: 'Start the Express backend (`npm run dev:server`) for live DNS & HTTP checks.',
    },
    {
      id: 'recruiter_email',
      label: 'Recruiter Email Domain Match',
      status: !recruiterEmail
        ? 'Not Verified'
        : FREE_EMAIL_DOMAINS.has(emailDomain) || FREE_EMAIL_DOMAINS.has(emailRoot)
          ? 'Mismatch'
          : officialDomain && emailRoot === officialDomain
            ? 'Not Verified'
            : officialDomain && emailRoot !== officialDomain
              ? 'Mismatch'
              : 'Not Verified',
      method: 'Local Heuristic',
      summary: !recruiterEmail
        ? 'No recruiter email was detected in the message.'
        : FREE_EMAIL_DOMAINS.has(emailDomain) || FREE_EMAIL_DOMAINS.has(emailRoot)
          ? `Recruiter uses free webmail (${emailDomain}) rather than a corporate domain.`
          : officialDomain && emailRoot !== officialDomain
            ? `Email domain (${emailDomain}) does not match website domain (${officialDomain}).`
            : `Email uses "${emailDomain}". String matches locally, but live MX/DNS verification requires the backend.`,
      details: 'Local string comparison only — cannot confirm DNS MX records while backend is offline.',
    },
    {
      id: 'application_url',
      label: 'Application Link Domain Check',
      status: !applicationUrl
        ? 'Not Verified'
        : isUnofficialApp
          ? 'Mismatch'
          : (officialDomain && appRoot === officialDomain) || isTrustedAts
            ? 'Not Verified'
            : officialDomain && appRoot !== officialDomain
              ? 'Mismatch'
              : 'Not Verified',
      method: 'Local Heuristic',
      summary: !applicationUrl
        ? 'No application URL found in the message.'
        : isUnofficialApp
          ? `Application URL uses an unofficial shortener, form, or chat link (${applicationUrl}).`
          : isTrustedAts
            ? `Application URL points to an ATS domain (${appHost}); verify the company slug directly.`
            : officialDomain && appRoot !== officialDomain
              ? `Application link (${appHost}) does not match official domain (${officialDomain}).`
              : `Application URL (${appHost}) requires live verification or official domain comparison.`,
      details: 'Local URL inspection only.',
    },
    {
      id: 'careers_page',
      label: 'Official Careers Page Comparison',
      status: careersPageUrl ? 'Unable to Check' : 'Not Verified',
      method: 'Local Heuristic (Backend Offline)',
      summary: careersPageUrl
        ? 'Careers page comparison requires the verification backend to fetch the page.'
        : 'No official careers page URL provided for comparison.',
      details: 'Open the company’s official careers page manually in a new tab to confirm the listing.',
    },
    {
      id: 'url_patterns',
      label: 'Domain & URL Pattern Integrity',
      status: isUnofficialApp ? 'Mismatch' : 'Not Verified',
      method: 'Local Heuristic',
      summary: isUnofficialApp
        ? 'Unofficial redirect/form/chat URL pattern detected.'
        : 'Local syntax inspection complete; run with the verification backend for live domain checks.',
      details: 'Never rely solely on local pattern matching to trust an unfamiliar sender.',
    },
  ];

  return {
    source: 'local-fallback',
    checkedAt: new Date().toISOString(),
    resolvedOfficialDomain: officialDomain || null,
    checks,
  };
}
