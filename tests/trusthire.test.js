import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import http from 'node:http';
import { analyzeOffer } from '../src/engine/analysisEngine.js';
import { extractCompanyEntities, runLocalVerificationFallback } from '../src/engine/companyExtractor.js';
import { SAMPLE_OFFERS } from '../src/data/sampleOffers.js';
import { verifyCompanyDetails } from '../server/verifyService.js';
import { createApp } from '../server/index.js';

function invokeExpress(app, { method = 'GET', url = '/', body = null }) {
  return new Promise((resolve, reject) => {
    const rawBody = body ? JSON.stringify(body) : '';
    const socket = new EventEmitter();
    socket.remoteAddress = '127.0.0.1';
    socket.writable = true;
    socket._writableState = { corked: 0 };
    socket.destroy = () => {};
    socket.cork = () => {};
    socket.uncork = () => {};
    socket.write = () => true;
    socket.end = () => {};

    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = body
      ? { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(rawBody)) }
      : {};
    if (rawBody) req.push(rawBody);
    req.push(null);

    const chunks = [];
    const res = new http.ServerResponse(req);
    res.assignSocket(socket);
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return origWrite(chunk, encoding, cb);
    };
    res.end = (chunk, encoding, cb) => {
      if (chunk && typeof chunk !== 'function') {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      const bodyStart = raw.indexOf('\r\n\r\n');
      const payload = bodyStart >= 0 ? raw.slice(bodyStart + 4) : raw;
      origEnd(chunk, encoding, cb);
      resolve({
        status: res.statusCode,
        body: payload ? JSON.parse(payload) : null,
      });
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
      else resolve({ status: 404, body: null });
    });
  });
}

test('analyzeOffer detects high-risk scam indicators and builds non-overlapping highlight spans', () => {
  const highRiskSample = SAMPLE_OFFERS.find((s) => s.id === 'sample_high_risk').text;
  const result = analyzeOffer(highRiskSample);

  assert.equal(result.outcome.level, 'high');
  assert.equal(result.outcome.label, 'High Risk');
  assert.ok(result.riskScore >= 60 && result.riskScore <= 100);

  const ids = new Set(result.indicators.map((i) => i.id));
  assert.ok(ids.has('registration_fees'));
  assert.ok(ids.has('security_deposit'));
  assert.ok(ids.has('guaranteed_selection'));
  assert.ok(ids.has('urgent_pressure'));
  assert.ok(ids.has('suspicious_email'));
  assert.ok(ids.has('unofficial_links'));
  assert.ok(ids.has('sensitive_info_request'));

  // Verify highlight spans are strictly sorted and non-overlapping
  for (let i = 1; i < result.highlightSpans.length; i += 1) {
    assert.ok(result.highlightSpans[i].start >= result.highlightSpans[i - 1].end);
  }

  assert.equal(result.checklist.length, 5);
  assert.match(result.authenticityNotice, /not proof of authenticity/i);
});

test('analyzeOffer detects medium-risk unofficial form, email, and urgency sample', () => {
  const mediumSample = SAMPLE_OFFERS.find((s) => s.id === 'sample_medium_risk').text;
  const result = analyzeOffer(mediumSample);

  assert.equal(result.outcome.level, 'medium');
  assert.ok(result.riskScore >= 25 && result.riskScore < 60);
  const ids = new Set(result.indicators.map((i) => i.id));
  assert.ok(ids.has('urgent_pressure'));
  assert.ok(ids.has('unofficial_links'));
  assert.ok(ids.has('suspicious_email'));
});

test('analyzeOffer detects mandatory training fees and unrealistic salary promises', () => {
  const result = analyzeOffer(
    'Acme Labs offers ₹85,000/month stipend for freshers with mandatory training fee of ₹1,499. Visit https://acmelabs.example'
  );
  const ids = new Set(result.indicators.map((i) => i.id));
  assert.ok(ids.has('training_fees'));
  assert.ok(ids.has('unrealistic_salary'));
});

test('analyzeOffer returns Low Risk for clean format without claiming definite authenticity', () => {
  const lowSample = SAMPLE_OFFERS.find((s) => s.id === 'sample_low_risk').text;
  const result = analyzeOffer(lowSample);

  assert.equal(result.outcome.level, 'low');
  assert.ok(result.riskScore < 25);
  assert.match(result.outcome.summary, /No obvious suspicious indicators found/i);
  assert.match(result.authenticityNotice, /not proof of authenticity/i);
});

test('analyzeOffer flags missing company info when no company or domain is supplied', () => {
  const result = analyzeOffer('Hello, congrats you are selected for an internship! Reply now.');
  const ids = new Set(result.indicators.map((i) => i.id));
  assert.ok(ids.has('missing_company_info'));
});

test('extractCompanyEntities parses company, role, email, and URLs accurately', () => {
  const entities = extractCompanyEntities(
    'Offer for Software Engineering Intern at ApexCloud Technologies. Visit https://apexcloud.example and apply at https://bit.ly/apply-now. Contact hr@gmail.com'
  );
  assert.equal(entities.companyName, 'ApexCloud Technologies');
  assert.equal(entities.jobRole, 'Software Engineering Intern');
  assert.equal(entities.recruiterEmail, 'hr@gmail.com');
  assert.equal(entities.websiteUrl, 'https://apexcloud.example');
  assert.equal(entities.applicationUrl, 'https://bit.ly/apply-now');
});

test('local verification fallback marks checks honestly without faking verification', () => {
  const fallback = runLocalVerificationFallback({
    companyName: 'Acme Corp',
    recruiterEmail: 'hr@gmail.com',
    websiteUrl: 'https://acme.com',
    applicationUrl: 'https://bit.ly/acme',
    careersPageUrl: '',
  });
  assert.equal(fallback.source, 'local-fallback');
  const byId = Object.fromEntries(fallback.checks.map((c) => [c.id, c]));
  assert.equal(byId.official_website.status, 'Unable to Check');
  assert.equal(byId.recruiter_email.status, 'Mismatch');
  assert.equal(byId.application_url.status, 'Mismatch');
  assert.equal(byId.careers_page.status, 'Not Verified');
});

test('verifyCompanyDetails blocks private SSRF targets and detects domain mismatches', async () => {
  const result = await verifyCompanyDetails({
    companyName: 'Acme',
    recruiterEmail: 'hr@gmail.com',
    websiteUrl: 'http://127.0.0.1:8080/admin',
    applicationUrl: 'https://forms.gle/test123',
    careersPageUrl: '',
    jobRole: 'Intern',
  });

  assert.equal(result.source, 'backend');
  const byId = Object.fromEntries(result.checks.map((c) => [c.id, c]));
  assert.equal(byId.official_website.status, 'Unable to Check');
  assert.equal(byId.recruiter_email.status, 'Mismatch');
  assert.equal(byId.application_url.status, 'Mismatch');
  assert.equal(byId.url_patterns.status, 'Mismatch');
});

test('Express API /api/health and /api/verify-company respond cleanly', async () => {
  const app = createApp();

  const healthRes = await invokeExpress(app, { method: 'GET', url: '/api/health' });
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.body.status, 'ok');

  const verifyRes = await invokeExpress(app, {
    method: 'POST',
    url: '/api/verify-company',
    body: {
      companyName: 'Stripe',
      recruiterEmail: 'university-recruiting@stripe.com',
      websiteUrl: 'https://stripe.com',
      applicationUrl: 'https://boards.greenhouse.io/stripe',
    },
  });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.body.source, 'backend');
  assert.equal(verifyRes.body.checks.length, 5);
});
