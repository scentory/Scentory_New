(() => {
  'use strict';

  const key = 'scentory-new-year-prices-visit-v75';
  const sameSiteReferrer = (() => {
    try { return !!document.referrer && new URL(document.referrer).origin === location.origin; }
    catch (_) { return false; }
  })();
  const isReload = (() => {
    try { return performance.getEntriesByType('navigation')[0]?.type === 'reload'; }
    catch (_) { return false; }
  })();

  // A new direct/external entry or reload counts as opening the site. Internal
  // page changes in the same tab do not interrupt the customer repeatedly.
  try {
    if (sameSiteReferrer && !isReload && sessionStorage.getItem(key) === 'shown') return;
    sessionStorage.setItem(key, 'shown');
  } catch (_) {
    if (sameSiteReferrer && !isReload) return;
  }

  function show() {
    if (!document.body || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'scentory-price-popup';
    dialog.setAttribute('aria-label', 'Scentory updated prices announcement');
    dialog.innerHTML = `
      <button class="scentory-price-popup__close" type="button" aria-label="Close announcement">&times;</button>
      <img class="scentory-price-popup__image" src="scentory-new-year-price-popup-v75.webp" width="1536" height="1536" alt="Scentory New Year, New Prices announcement" decoding="async">
      <div class="scentory-price-popup__footer"><a class="scentory-price-popup__link" href="shop.html#priceList">Explore prices</a></div>`;
    document.body.appendChild(dialog);
    dialog.querySelector('.scentory-price-popup__close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    dialog.showModal();
    dialog.querySelector('.scentory-price-popup__close').focus();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show, { once: true });
  else show();
})();
