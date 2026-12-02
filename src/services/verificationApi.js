import { runLocalVerificationFallback } from '../engine/companyExtractor.js';

export async function verifyCompanyWithBackend(entities) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch('/api/verify-company', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entities),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch {
    return runLocalVerificationFallback(entities);
  } finally {
    clearTimeout(timeout);
  }
}
