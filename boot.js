'use strict';
/* ================= Старт ================= */
{ const h = location.hash.slice(1); if (VIEWS[h]) view = h; }
S.lastOpen = Date.now(); save();
render();
demoUpgrade();
if (!S.setupDone) openWizard(false);
else gameTick();
setInterval(() => checkReminders(), 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { S.lastOpen = Date.now(); save(); checkReminders(); if (view === 'home' && !$('#sheet').classList.contains('on')) render(); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => S.ui.theme === 'auto' && applyVisual());
if (navigator.storage?.persist) navigator.storage.persist();
if (S.accounts.some(a => a.currency !== S.currency) && Date.now() - (S.ratesAt || 0) > 864e5 && navigator.onLine) refreshRates(true);
