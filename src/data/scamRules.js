export const SCAM_RULES = [
  {
    id: 'registration_fees',
    category: 'Registration Fees',
    title: 'Registration or Application Fee Requested',
    riskLevel: 'high',
    weight: 28,
    explanation:
      'Legitimate employers never ask candidates to pay a registration, application, or onboarding fee to be considered for a job or internship.',
    recommendedAction:
      'Do not send any money. Stop communicating with the sender if payment is required to apply or proceed.',
    patterns: [
      /(?:pay|deposit|send|transfer|remit|fee|charge)[^.\n]{0,45}\b(?:registration|enrollment|enrolment|application|processing|onboarding|portal|verification)\s*(?:fee|charge|cost|amount)s?\b/gi,
      /\b(?:registration|application|processing|onboarding)\s*(?:fee|charge|cost)s?\s*(?:of|:|-)?\s*(?:₹|rs\.?|inr|\$|usd|eur|€|£)?\s*\d+/gi,
      /\b(?:₹|rs\.?|inr|\$|usd)\s*\d[\d,]*(?:\.\d+)?\s*(?:for|as|towards)?\s*(?:registration|application|processing|seat\s*booking)\b/gi,
    ],
  },
  {
    id: 'upfront_payment',
    category: 'Upfront Payment Requests',
    title: 'Upfront Payment, Kit Cost, or Laptop Fee',
    riskLevel: 'high',
    weight: 28,
    explanation:
      'Requests to pay upfront for equipment, ID cards, uniforms, background checks, or refundable fees via UPI, gift cards, or crypto are classic advance-fee scams.',
    recommendedAction:
      'Never transfer money or pay via UPI, QR codes, crypto, or gift cards for job equipment or onboarding.',
    patterns: [
      /(?:pay|transfer|send|deposit)[^.\n]{0,45}\b(?:upfront|advance|via\s*upi|upi\s*id|qr\s*code|gpay|phonepe|paytm|gift\s*card|crypto|usdt|bitcoin)\b/gi,
      /\b(?:laptop|equipment|id\s*card|uniform|kit|software|background\s*check|documentation)\s*(?:fee|charge|cost|deposit)s?\b/gi,
      /\b(?:pay|paying)\s*(?:₹|rs\.?|inr|\$|usd)\s*\d[\d,]*/gi,
      /\b(?:₹|rs\.?|inr|\$|usd)\s*\d[\d,]+\s*(?:refundable|upfront|fee|charge)\b/gi,
    ],
  },
  {
    id: 'security_deposit',
    category: 'Security Deposits',
    title: 'Refundable Security Deposit or Caution Money',
    riskLevel: 'high',
    weight: 26,
    explanation:
      'Scammers often promise a "100% refundable security deposit" for laptops, company assets, or seat confirmation, then vanish as soon as you pay.',
    recommendedAction:
      'Refuse any offer requiring a refundable deposit. Real companies issue equipment or absorb onboarding costs themselves.',
    patterns: [
      /\b(?:refundable|caution|security)\s*(?:deposit|money|bond|fee|amount)\b/gi,
      /\bdeposit\s*(?:of|:)?\s*(?:₹|rs\.?|inr|\$|usd)\s*\d[\d,]*/gi,
      /\b(?:100%|fully)\s*refundable\s*(?:after|upon|post)\s*(?:joining|completion|training|internship)\b/gi,
    ],
  },
  {
    id: 'training_fees',
    category: 'Training Fees',
    title: 'Paid Mandatory Training or Certification',
    riskLevel: 'high',
    weight: 22,
    explanation:
      'Fake internships frequently disguise paid courses or certificates as job offers, forcing you to buy training before you can "start working."',
    recommendedAction:
      'Verify whether the role is genuinely paid employment or a disguised course. Real internships pay you or train you for free.',
    patterns: [
      /\b(?:mandatory|compulsory|paid)?\s*(?:training|certification|bootcamp|skill\s*development|internship)\s*(?:fee|charge|cost|program\s*fee)s?\b/gi,
      /\b(?:pay|buy|purchase)\s*(?:for|the)?\s*(?:training|certificate|certification|course|module)\b/gi,
      /\b(?:certificate|training)\s*(?:charges|fee)\s*(?:of|:)?\s*(?:₹|rs\.?|inr|\$|usd)?\s*\d+/gi,
    ],
  },
  {
    id: 'unrealistic_salary',
    category: 'Unrealistic Salary Promises',
    title: 'Unrealistic Pay or Effortless Income Claims',
    riskLevel: 'medium',
    weight: 16,
    explanation:
      'Promises of unusually high stipends or weekly payouts for minimal effort (e.g., 1–2 hours/day data entry) are designed to lure students into paying fees or completing tasks unpaid.',
    recommendedAction:
      'Benchmark the salary or stipend against standard industry rates for entry-level or internship roles.',
    patterns: [
      /\b(?:earn|make|get)\s*(?:up\s*to\s*)?(?:₹|rs\.?|inr|\$|usd)\s*(?:\d{2,3},?\d{3}|\d+k)\s*(?:per|a|\/)\s*(?:day|week)\b/gi,
      /\b(?:100%\s*work\s*from\s*home|part[\s-]*time)[^.\n]{0,40}\b(?:₹|rs\.?|inr|\$|usd)\s*\d[\d,]+\s*(?:daily|weekly|per\s*day|per\s*week)\b/gi,
      /\b(?:no\s*experience\s*(?:needed|required)|no\s*skills?\s*required)[^.\n]{0,50}\b(?:high\s*(?:pay|salary|stipend)|earn\s*(?:lakhs?|thousands?)|₹\s*\d{5,}|\$\s*\d{3,})\b/gi,
      /\b(?:stipend|salary)\s*(?:of|:)?\s*(?:₹|rs\.?|inr)\s*(?:[6-9]\d,\d{3}|\d{3},\d{3})\s*(?:\/|\s*per)?\s*month\s*(?:for\s*(?:freshers?|interns?|part[\s-]*time|data\s*entry))?/gi,
      /(?:₹|rs\.?|inr)\s*(?:[6-9]\d,\d{3}|\d{3},\d{3})\s*(?:\/|\s*per)?\s*month\s*(?:stipend|salary)\s*(?:for\s*(?:freshers?|interns?|part[\s-]*time|data\s*entry))?/gi,
    ],
  },
  {
    id: 'guaranteed_selection',
    category: 'Guaranteed Job Selection',
    title: 'Guaranteed Selection or Offer Without Interview',
    riskLevel: 'high',
    weight: 22,
    explanation:
      'Legitimate employers evaluate candidates through interviews or assessments before extending offers. "Guaranteed selection" or "selected without interview" is a strong scam signal.',
    recommendedAction:
      'Question why you were selected without applying or interviewing. Confirm the process directly via the company’s official careers team.',
    patterns: [
      /\b(?:100%\s*)?(?:guaranteed|assured|confirmed)\s*(?:job|placement|internship|selection|hiring|offer)\b/gi,
      /\b(?:direct\s*joining|selected\s*without\s*(?:an?\s*)?interview|no\s*interview\s*(?:required|needed)|skip\s*the\s*interview)\b/gi,
      /\byou\s*(?:have\s*been|are)\s*(?:directly\s*)?selected\s*(?:for|as)\b/gi,
    ],
  },
  {
    id: 'urgent_pressure',
    category: 'Urgent Application Pressure',
    title: 'Artificial Urgency or Countdown Pressure',
    riskLevel: 'medium',
    weight: 14,
    explanation:
      'Scammers create artificial deadlines ("within 10 minutes", "today only", "only 2 slots left") so you act emotionally before checking the company.',
    recommendedAction:
      'Slow down. Reputable companies give candidates reasonable time (typically several days) to review and respond to offers.',
    patterns: [
      /\b(?:apply|respond|reply|pay|confirm|register|join)[^.\n]{0,95}\b(?:within|in\s*the\s*next)\s*\d+\s*(?:min(?:ute)?s?|hours?|hrs?)\b/gi,
      /\bwithin\s+(?:the\s+next\s+)?\d+\s*(?:min(?:ute)?s?|hours?|hrs?)\b/gi,
      /\b(?:last\s*chance|urgent(?:ly)?\s*(?:required|hiring|action)|limited\s*(?:seats?|slots?|vacancies?)\s*(?:left|remaining)|only\s*\d+\s*(?:seats?|slots?)\s*left)\b/gi,
      /\b(?:offer\s*(?:expires?|valid\s*(?:only\s*)?(?:till|until|for))\s*(?:today|tonight|\d+\s*(?:hours?|hrs?|min(?:ute)?s?))|immediate\s*payment)\b/gi,
    ],
  },
  {
    id: 'suspicious_email',
    category: 'Suspicious Email Addresses',
    title: 'Free Webmail or Non-Corporate Recruiter Email',
    riskLevel: 'medium',
    weight: 16,
    explanation:
      'Official recruiters normally email from their company domain (e.g., hr@company.com), not free webmail accounts like Gmail, Yahoo, or Outlook.',
    recommendedAction:
      'Never rely solely on a Gmail/Yahoo/Outlook address claiming to represent a well-known company. Contact the company through its official website.',
    patterns: [
      /\b[A-Za-z0-9._%+-]+@(?:gmail\.com|yahoo\.com|yahoo\.co\.in|outlook\.com|hotmail\.com|live\.com|proton\.me|protonmail\.com|rediffmail\.com|mail\.com)\b/gi,
    ],
  },
  {
    id: 'unofficial_links',
    category: 'Unofficial Application Links',
    title: 'URL Shorteners, Public Forms, or Chat-App Links',
    riskLevel: 'medium',
    weight: 16,
    explanation:
      'Using URL shorteners (bit.ly, tinyurl), Google Forms, WhatsApp groups, or Telegram handles instead of an official ATS or company portal hides the real destination.',
    recommendedAction:
      'Avoid clicking shortened links or submitting personal documents into unverified Google Forms or Telegram bots.',
    patterns: [
      /https?:\/\/(?:bit\.ly|tinyurl\.com|rb\.gy|cutt\.ly|shorturl\.at|goo\.gl|is\.gd|forms\.gle|docs\.google\.com\/forms|wa\.me|chat\.whatsapp\.com|t\.me|telegram\.me)[^\s)>]*/gi,
      /\b(?:bit\.ly|tinyurl\.com|forms\.gle|wa\.me|t\.me)\/[^\s)>]+/gi,
    ],
  },
  {
    id: 'sensitive_info_request',
    category: 'Requests for Sensitive Personal Information',
    title: 'Premature Request for Government ID, Bank, or OTP Details',
    riskLevel: 'high',
    weight: 24,
    explanation:
      'Asking for Aadhaar, PAN, SSN, passport scans, bank account details, credit card numbers, or OTPs during initial outreach exposes you to identity theft and financial fraud.',
    recommendedAction:
      'Do not share government IDs, bank details, or OTPs before verifying the employer and signing an authentic, verified offer.',
    patterns: [
      /\b(?:aadhaar|aadhar|pan\s*card|social\s*security|ssn|passport\s*(?:copy|number)|bank\s*(?:account|details|passbook)|ifsc|cvv|otp|pin\s*number|credit\s*card|debit\s*card)\b/gi,
      /\b(?:share|send|upload|submit)\s*(?:your\s*)?(?:kyc|id\s*proof|bank\s*details|aadhaar|pan|ssn)\b/gi,
    ],
  },
  {
    id: 'missing_company_info',
    category: 'Missing Company Information',
    title: 'Missing Verifiable Company Identity or Website',
    riskLevel: 'low',
    weight: 10,
    explanation:
      'The message lacks clear company identification—such as a verifiable company name, official website, or corporate contact channel.',
    recommendedAction:
      'Ask for the full legal company name, official website, and job posting link before proceeding.',
    // Evaluated structurally in analysisEngine.js
    patterns: [],
  },
  {
    id: 'suspicious_communication',
    category: 'Suspicious Communication Patterns',
    title: 'WhatsApp/Telegram-Only Hiring or High-Pressure Templates',
    riskLevel: 'medium',
    weight: 12,
    explanation:
      'Conducting interviews exclusively over WhatsApp/Telegram text chat, using generic greetings ("Dear Candidate"), or overly aggressive formatting ("CONGRATULATIONS!!!") are common scam traits.',
    recommendedAction:
      'Insist on a video/phone interview scheduled via an official corporate calendar and verify the interviewer on LinkedIn.',
    patterns: [
      /\b(?:interview|selection|hiring|onboarding)\s*(?:will\s*be\s*)?(?:on|via|through)\s*(?:whatsapp|telegram)\b/gi,
      /\b(?:ping|message|dm|contact)\s*(?:us|hr|sir|madam)?\s*(?:on|via)\s*(?:whatsapp|telegram)\b/gi,
      /\b(?:congratulations!{2,}|dear\s*candidate,?\s*your\s*resume\s*(?:has\s*been|is)\s*(?:shortlisted|selected))\b/gi,
      /\bkindly\s*(?:pay|transfer|send\s*the\s*fee|do\s*the\s*needful\s*urgently)\b/gi,
    ],
  },
];

export const EDUCATIONAL_SCAM_GUIDE = [
  {
    type: 'Advance-Fee / Registration Scam',
    severity: 'High Risk',
    tactics: [
      'Asks for ₹499–₹5,000 for "registration", "ID card", "portal access", or "refundable laptop deposit".',
      'Often uses UPI IDs or personal QR codes.',
    ],
    howToSpot: 'No genuine employer charges candidates to apply, interview, or join.',
  },
  {
    type: 'Disguised Paid Internship / Course Scam',
    severity: 'High Risk',
    tactics: [
      'Promises an internship at a big-name company, then asks you to pay for a "mandatory 4-week training certificate".',
      'Uses vague wording like "stipend performance-based after training fee".',
    ],
    howToSpot: 'Check whether you are being hired as an intern or sold a paid training course.',
  },
  {
    type: 'Brand Impersonation & Lookalike Domains',
    severity: 'High Risk',
    tactics: [
      'Uses names of well-known companies (Infosys, TCS, Google, Amazon) while emailing from @gmail.com or domains like company-careers-hr.xyz.',
      'Links to Google Forms or bit.ly URLs instead of the company’s official ATS.',
    ],
    howToSpot: 'Compare the sender email domain and application link character-by-character against the company’s official website.',
  },
  {
    type: 'Identity Theft & KYC Harvesting',
    severity: 'High Risk',
    tactics: [
      'Asks immediately for Aadhaar, PAN, SSN, bank passbook, or selfie with ID before any real interview.',
    ],
    howToSpot: 'Sensitive tax/bank documents are only collected securely after a verified offer is accepted.',
  },
  {
    type: 'Task / Crypto / Telegram Money-Mule Scams',
    severity: 'High Risk',
    tactics: [
      'Promises ₹3,000–₹8,000/day for liking videos, rating hotels, or data entry via Telegram.',
      'Initially pays small amounts, then asks you to deposit money to "unlock higher-commission tasks".',
    ],
    howToSpot: 'Unrealistic daily pay for trivial tasks over Telegram or WhatsApp is always fraudulent.',
  },
];
