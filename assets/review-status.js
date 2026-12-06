/* Review status shown at the bottom of every portfolio page.
   Update lastReviewed (YYYY-MM-DD) after each regulatory review.
   pages: optional per-page override, keyed by file name. */
window.PORTFOLIO_REVIEW = {
  lastReviewed: '2026-12-04',
  cadence: '',
  pages: { 'ppo-compliance-readiness-calendar.html': '2026-12-05', 'ppo-three-lane-task-map.html': '2026-12-06', 'ppo-sb553-guard-at-client-site.html': '2026-12-06', 'pay-data-report-readiness-checker.html': '2026-12-06', 'ai-employment-decision-readiness.html': '2026-12-06' }
  pages: { 'ai-employment-decision-readiness.html': '2026-12-06' }
=======
  pages: { 'ppo-compliance-readiness-calendar.html': '2026-12-05', 'ppo-three-lane-task-map.html': '2026-12-06', 'ppo-sb553-guard-at-client-site.html': '2026-12-06', 'pay-data-report-readiness-checker.html': '2026-12-06' }
  pages: { 'pay-data-report-readiness-checker.html': '2026-12-06' }
=======
  pages: { 'ppo-compliance-readiness-calendar.html': '2026-12-05', 'ppo-three-lane-task-map.html': '2026-12-06', 'ppo-sb553-guard-at-client-site.html': '2026-12-06' }
  pages: { 'ppo-sb553-guard-at-client-site.html': '2026-12-06' }
=======
  pages: { 'ppo-compliance-readiness-calendar.html': '2026-12-05', 'ppo-three-lane-task-map.html': '2026-12-06' }
  pages: { 'ppo-three-lane-task-map.html': '2026-12-06' }
=======
  pages: { 'ppo-compliance-readiness-calendar.html': '2026-12-05' }
>>>>>>> origin/main
>>>>>>> origin/main
>>>>>>> origin/main
>>>>>>> origin/main
};
(function () {
  'use strict';
  var cfg = window.PORTFOLIO_REVIEW;
  var file = (location.pathname.split('/').pop() || 'index.html');
  var iso = cfg.pages[file] || cfg.lastReviewed;
  var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var p = iso.split('-');
  var nice = months[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0];
  var text = 'Rules and figures on this page last reviewed: ' + nice + '.';
  if (cfg.cadence) { text += ' Reviewed ' + cfg.cadence + '; any change gets human review before it is published.'; }
  function add() {
    var el = document.createElement('div');
    el.id = 'review-status';
    el.setAttribute('role', 'note');
    el.textContent = text;
    el.style.cssText = 'clear:both;margin:24px auto 16px;max-width:1100px;padding:10px 16px;border:1px solid #C9701A;border-radius:4px;background:#FFF8EF;color:#14202B;font:14px/1.5 "IBM Plex Sans","Segoe UI",sans-serif;text-align:center;position:relative;z-index:5;';
    if (document.getElementById('review-status')) { return; }
    var main = document.querySelector('main');
    var footer = main && main.querySelector('footer');
    if (footer && footer.parentNode) { footer.parentNode.insertBefore(el, footer); }
    else { document.body.appendChild(el); }
  }
  function start() {
    add();
    // Some pages redraw their content after loading; put the note back if it is removed.
    if (window.MutationObserver) {
      new MutationObserver(function () { if (!document.getElementById('review-status')) { add(); } })
        .observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
