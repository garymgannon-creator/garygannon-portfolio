/* Review status shown at the bottom of every portfolio page.
   Update lastReviewed (YYYY-MM-DD) after each regulatory review.
   pages: optional per-page override, keyed by file name. */
window.PORTFOLIO_REVIEW = {
  lastReviewed: '2026-12-04',
  cadence: '',
  pages: { 'ppo-compliance-readiness-calendar.html': '2026-12-05', 'ppo-three-lane-task-map.html': '2026-12-06', 'ppo-sb553-guard-at-client-site.html': '2026-12-06', 'pay-data-report-readiness-checker.html': '2026-12-06', 'ai-employment-decision-readiness.html': '2026-12-06', '2027-annual-payroll-notice-reset-tracker.html': '2026-12-10', 'ai-rework-tax-cost-recovery-calculator.html': '2026-12-10', 'ai-task-mapping-desire-capability-matrix.html': '2026-12-10', 'cpted-commercial-property-fleet-safety-walk.html': '2026-12-10', 'human-in-command-month-end-close-workbench.html': '2026-12-10', 'ppo-insurance-underwriting-contract-risk-record.html': '2026-12-10', 'sb1203-guard-training-overtime-cost-modeler.html': '2026-12-10', 'seven-step-post-incident-response-tracker.html': '2026-12-10', 'workplace-surveillance-privacy-boundary-checklist.html': '2026-12-10', 'si-rmf-2-draft-readiness-map.html': '2026-12-13', 'california-startup-people-readiness-dashboard.html': '2026-12-19' }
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
