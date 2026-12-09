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
  // Checkbox selections use the same range format as the kiosk.
  function toggleSelectedPage(value, maximumPages, page, checked) {
    const max = Number(maximumPages);
    if (!Number.isInteger(max) || max < 1 || max > 5000 ||
        !Number.isInteger(page) || page < 1 || page > max) return null;
    const raw = String(value ?? '').trim();
    const current = raw ? expandPageRange(raw, max) : [];
    if (!current) return null;
    const selected = new Set(current);
    if (checked) selected.add(page); else selected.delete(page);
    const sorted = [...selected].sort((a, b) => a - b);
    const ranges = [];
    for (let i = 0; i < sorted.length; i++) {
      const first = sorted[i];
      let last = first;
      while (i + 1 < sorted.length && sorted[i + 1] === last + 1) last = sorted[++i];
      ranges.push(first === last ? String(first) : `${first}-${last}`);
    }
    const result = ranges.join(',');
    return result.length <= 200 ? result : null;
  }
  const rules = Object.freeze({ parsePageRange, expandPageRange, canReserve, toggleSelectedPage });
  if (typeof module !== 'undefined' && module.exports) module.exports = rules;
  if (typeof window !== 'undefined') window.PrintFairRules = rules;
})();
