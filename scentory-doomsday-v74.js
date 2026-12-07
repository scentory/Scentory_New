/* SCENTORY V74 — date-controlled temporary theme (Bangladesh time). */
(() => {
  'use strict';
  const START = '2026-12-07';
  const END = '2026-12-30';
  const TIME_ZONE = 'Asia/Dhaka';
  function dhakaParts() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date());
      const out = {};
      for (const p of parts) if (p.type !== 'literal') out[p.type] = p.value;
      return out;
    } catch (_) {
      const shifted = new Date(Date.now() + 6 * 60 * 60 * 1000);
      return { year: String(shifted.getUTCFullYear()), month: String(shifted.getUTCMonth()+1).padStart(2,'0'), day: String(shifted.getUTCDate()).padStart(2,'0') };
    }
  }
  function todayDhaka() {
    const p = dhakaParts();
    return `${p.year}-${p.month}-${p.day}`;
  }
  function applyTheme() {
    const active = todayDhaka() >= START && todayDhaka() <= END;
    document.body?.classList.toggle('scentory-doomsday', active);
    document.documentElement?.setAttribute('data-scentory-theme', active ? 'doomsday' : 'original');
    document.documentElement?.setAttribute('data-scentory-theme-expiry', '2026-12-30T23:59:59+06:00');
  }
  function scheduleDhakaMidnightRefresh() {
    const p = dhakaParts();
    const nextDayUtc = Date.UTC(Number(p.year), Number(p.month)-1, Number(p.day)+1, 0, 0, 0) - 6*60*60*1000;
    const delay = Math.max(1000, nextDayUtc - Date.now() + 250);
    window.setTimeout(() => { applyTheme(); scheduleDhakaMidnightRefresh(); }, Math.min(delay, 2147480000));
  }
  applyTheme();
  scheduleDhakaMidnightRefresh();
})();
