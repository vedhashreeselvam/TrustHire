const HISTORY_KEY = 'trusthire_scan_history_v1';
const MAX_HISTORY_ITEMS = 25;

export function loadScanHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScanRecord(record) {
  const history = loadScanHistory();
  const updated = [record, ...history.filter((item) => item.id !== record.id)].slice(
    0,
    MAX_HISTORY_ITEMS
  );
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return updated;
}

export function updateScanChecklist(scanId, checklist) {
  const history = loadScanHistory();
  const updated = history.map((item) =>
    item.id === scanId ? { ...item, checklist } : item
  );
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return updated;
}

export function deleteScanRecord(scanId) {
  const history = loadScanHistory().filter((item) => item.id !== scanId);
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Ignore
  }
  return history;
}

export function clearScanHistory() {
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
  return [];
}
