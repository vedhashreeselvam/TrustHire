import { SCAM_RULES } from '../data/scamRules.js';
import { extractCompanyEntities, FREE_EMAIL_DOMAINS, getRootDomain } from './companyExtractor.js';

function collectRegexMatches(text, patterns) {
  const matches = [];
  for (const rawPattern of patterns) {
    const flags = rawPattern.flags.includes('g') ? rawPattern.flags : `${rawPattern.flags}g`;
    const regex = new RegExp(rawPattern.source, flags);
    let m;
    while ((m = regex.exec(text)) !== null) {
      if (m[0].length === 0) {
        regex.lastIndex += 1;
        continue;
      }
      matches.push({
        phrase: m[0].trim(),
        start: m.index,
        end: m.index + m[0].length,
      });
    }
  }
  return matches;
}

function deduplicateMatches(matches) {
  const seen = new Set();
  const unique = [];
  for (const item of matches) {
    const key = `${item.start}:${item.end}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }
  return unique;
}

/**
 * Merges overlapping highlight spans, preferring higher-risk rules or longer spans.
 */
function buildNonOverlappingSpans(rawSpans) {
  const rank = { high: 3, medium: 2, low: 1 };
  const sorted = [...rawSpans].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    const rankDiff = (rank[b.riskLevel] || 0) - (rank[a.riskLevel] || 0);
    if (rankDiff !== 0) return rankDiff;
    return b.end - a.end;
  });

  const resolved = [];
  for (const span of sorted) {
    const prev = resolved[resolved.length - 1];
    if (!prev || span.start >= prev.end) {
      resolved.push(span);
    } else if ((rank[span.riskLevel] || 0) > (rank[prev.riskLevel] || 0)) {
      resolved[resolved.length - 1] = span;
    }
  }
  return resolved;
}

function buildPersonalizedChecklist(indicators, entities) {
  const triggeredIds = new Set(indicators.map((i) => i.id));
  const hasFeeRisk =
    triggeredIds.has('registration_fees') ||
    triggeredIds.has('upfront_payment') ||
    triggeredIds.has('security_deposit') ||
    triggeredIds.has('training_fees');

  const hasEmailRisk = triggeredIds.has('suspicious_email');
  const hasLinkRisk = triggeredIds.has('unofficial_links');

  return [
    {
      id: 'check_website',
      question: 'Is the company website authentic?',
      hint: entities.websiteUrl
        ? `Check "${entities.websiteUrl}" independently via search engine and confirm HTTPS + real company history.`
        : 'No official website was found in the offer. Search the company name to find its real website.',
      status: 'unchecked',
    },
    {
      id: 'check_email',
      question: 'Is the recruiter using an official email?',
      hint: hasEmailRisk
        ? `Flagged: "${entities.recruiterEmail}" appears to be a free webmail address rather than a corporate domain.`
        : entities.recruiterEmail
          ? `Verify that "${entities.recruiterEmail}" matches the company’s official domain.`
          : 'No corporate recruiter email was provided—request communication from an official company email.',
      status: 'unchecked',
    },
    {
      id: 'check_careers',
      question: "Is the job listed on the company's careers page?",
      hint: entities.jobRole
        ? `Search the company's official careers page for "${entities.jobRole}" before responding.`
        : 'Confirm the exact role exists on the company’s official careers portal.',
      status: 'unchecked',
    },
    {
      id: 'check_link',
      question: 'Does the application link belong to the official company?',
      hint: hasLinkRisk
        ? `Caution: "${entities.applicationUrl || 'an unofficial link'}" uses a shortener, public form, or messaging app.`
        : entities.applicationUrl
          ? `Confirm "${entities.applicationUrl}" belongs to the official company or a verified ATS.`
          : 'Confirm how applications are collected and avoid unverified third-party forms.',
      status: 'unchecked',
    },
    {
      id: 'check_payment',
      question: 'Are any upfront payments requested?',
      hint: hasFeeRisk
        ? 'Warning: Payment, deposit, or fee language was detected in this offer. Legitimate jobs never charge fees.'
        : 'Verify that no registration, training, laptop, or security deposit payment is requested at any stage.',
      status: 'unchecked',
    },
  ];
}

export function analyzeOffer(rawText) {
  const text = (rawText || '').trim();
  const entities = extractCompanyEntities(text);

  const detectedIndicators = [];
  const rawSpans = [];
  const ruleBreakdown = [];

  for (const rule of SCAM_RULES) {
    if (rule.id === 'missing_company_info') {
      const emailDomain = entities.recruiterEmail.split('@')[1] || '';
      const hasCorporateEmail =
        Boolean(emailDomain) && !FREE_EMAIL_DOMAINS.has(getRootDomain(emailDomain));
      const missingDetails = [];
      if (!entities.companyName) missingDetails.push('no verifiable company name');
      if (!entities.websiteUrl && !hasCorporateEmail) {
        missingDetails.push('no official website or corporate email domain');
      }

      if (missingDetails.length > 0) {
        const evidenceText = `Missing ${missingDetails.join(' and ')} in submitted text.`;
        detectedIndicators.push({
          id: rule.id,
          category: rule.category,
          title: rule.title,
          riskLevel: rule.riskLevel,
          weight: rule.weight,
          explanation: rule.explanation,
          evidence: [evidenceText],
          recommendedAction: rule.recommendedAction,
        });
        ruleBreakdown.push({
          id: rule.id,
          category: rule.category,
          riskLevel: rule.riskLevel,
          points: rule.weight,
          matchedCount: 1,
        });
      }
      continue;
    }

    const matches = deduplicateMatches(collectRegexMatches(text, rule.patterns));
    if (matches.length > 0) {
      const uniquePhrases = [...new Set(matches.map((m) => m.phrase))];
      detectedIndicators.push({
        id: rule.id,
        category: rule.category,
        title: rule.title,
        riskLevel: rule.riskLevel,
        weight: rule.weight,
        explanation: rule.explanation,
        evidence: uniquePhrases,
        recommendedAction: rule.recommendedAction,
      });

      ruleBreakdown.push({
        id: rule.id,
        category: rule.category,
        riskLevel: rule.riskLevel,
        points: rule.weight,
        matchedCount: matches.length,
      });

      for (const m of matches) {
        rawSpans.push({
          start: m.start,
          end: m.end,
          phrase: m.phrase,
          ruleId: rule.id,
          category: rule.category,
          title: rule.title,
          riskLevel: rule.riskLevel,
          explanation: rule.explanation,
        });
      }
    }
  }

  // Sort indicators by severity then weight descending
  const severityOrder = { high: 0, medium: 1, low: 2 };
  detectedIndicators.sort(
    (a, b) =>
      (severityOrder[a.riskLevel] ?? 3) - (severityOrder[b.riskLevel] ?? 3) ||
      b.weight - a.weight
  );

  const rawScore = detectedIndicators.reduce((sum, item) => sum + item.weight, 0);
  const riskScore = Math.min(100, rawScore);

  let outcome;
  if (riskScore >= 60) {
    outcome = {
      level: 'high',
      label: 'High Risk',
      summary: 'High Risk – Multiple serious suspicious indicators detected.',
    };
  } else if (riskScore >= 25) {
    outcome = {
      level: 'medium',
      label: 'Medium Risk',
      summary: 'Medium Risk – Some suspicious indicators require verification.',
    };
  } else {
    outcome = {
      level: 'low',
      label: 'Low Risk',
      summary: 'Low Risk – No obvious suspicious indicators found.',
    };
  }

  const highlightSpans = buildNonOverlappingSpans(rawSpans);
  const checklist = buildPersonalizedChecklist(detectedIndicators, entities);

  return {
    analyzedAt: new Date().toISOString(),
    text,
    riskScore,
    rawScore,
    outcome,
    indicators: detectedIndicators,
    ruleBreakdown,
    highlightSpans,
    entities,
    checklist,
    authenticityNotice:
      'TrustHire measures detected scam patterns—not proof of authenticity. Even a Low Risk message can still be fraudulent if the sender is impersonating a real company. Always verify independently.',
  };
}
