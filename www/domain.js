/* Shared, dependency-free validation rules used by the app and kiosk. */
(() => {
  'use strict';
  function expandPageRange(value, maximumPages) {
    const max = Number(maximumPages);
    if (!Number.isInteger(max) || max < 1 || max > 5000) return null;
    const input = String(value ?? '').trim();
    if (!input || input.length > 200) return null;
    const selected = [];
    const seen = new Set();
    for (const part of input.split(',')) {
      const match = part.match(/^\s*(\d{1,4})\s*(?:-\s*(\d{1,4})\s*)?$/);
      if (!match) return null;
      const first = Number(match[1]), last = Number(match[2] ?? match[1]);
      if (first < 1 || last < first || last > max) return null;
      for (let page = first; page <= last; page++) {
        if (!seen.has(page)) { seen.add(page); selected.push(page); }
      }
    }
    return selected.length ? selected : null;
  }
  function parsePageRange(value, maximumPages) {
    return expandPageRange(value, maximumPages)?.length ?? null;
  }
  function canReserve(remainingPages, requestedPages) {
    const remaining = Number(remainingPages);
    const requested = Number(requestedPages);
    return Number.isInteger(remaining) && Number.isInteger(requested) && requested > 0 && requested <= remaining;
  }
  const rules = Object.freeze({ parsePageRange, expandPageRange, canReserve });
  if (typeof module !== 'undefined' && module.exports) module.exports = rules;
  if (typeof window !== 'undefined') window.PrintFairRules = rules;
})();
