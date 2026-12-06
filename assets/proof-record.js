/* "Document, document, document." Adds an optional, strongly suggested proof-record reminder
   (top and bottom of the page), a Print proof record button, and a Set a reminder button that
   downloads a calendar file (.ics) the person imports into their own calendar. Printing is never
   required: it is the organization's decision, with its counsel advising what to print, how often
   and where to keep it.
   The printed record carries the page title, the date and time printed, the reviewer's name
   and role, a short attestation, the page's own entries (checkboxes and fields print as set),
   and the limits of the record. Nothing is sent anywhere: the record exists only on paper or
   in a PDF the person saves. Fictional demonstration data only. */
(function () {
  'use strict';
  var file = (location.pathname.split('/').pop() || 'index.html');
  if (file === 'index.html' || file === '') { return; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function css() {
    var st = document.createElement('style');
    st.textContent =
      '#pr-btn{position:fixed;left:16px;bottom:16px;z-index:9998;background:#14202B;color:#fff;border:0;border-radius:4px;padding:10px 14px;font:600 14px/1.2 "IBM Plex Sans","Segoe UI",sans-serif;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.25)}' +
      '#pr-btn:focus{outline:3px solid #C9701A;outline-offset:2px}' +
      '#pr-dlg{position:fixed;inset:0;z-index:9999;background:rgba(20,32,43,.55);display:flex;align-items:center;justify-content:center}' +
      '#pr-dlg .pr-box{background:#fff;color:#14202B;max-width:520px;width:92%;border-radius:6px;padding:20px;font:15px/1.5 "IBM Plex Sans","Segoe UI",sans-serif}' +
      '#pr-dlg label{display:block;margin:10px 0 4px;font-weight:600}' +
      '#pr-dlg input,#pr-dlg textarea{width:100%;box-sizing:border-box;padding:8px;border:1px solid #6B7785;border-radius:4px;font:inherit}' +
      '#pr-dlg .pr-row{display:flex;gap:10px;justify-content:flex-end;margin-top:14px}' +
      '#pr-dlg button{padding:9px 14px;border-radius:4px;border:1px solid #14202B;font:600 14px "IBM Plex Sans","Segoe UI",sans-serif;cursor:pointer}' +
      '#pr-dlg .pr-go{background:#14202B;color:#fff}#pr-dlg .pr-cancel{background:#fff;color:#14202B}' +
      '#pr-head,#pr-foot{display:none}' +
      '.pr-note{border-left:4px solid #C9701A;background:#FBF4EC;color:#14202B;padding:10px 14px;margin:12px 0;font:14px/1.5 "IBM Plex Sans","Segoe UI",sans-serif;border-radius:3px}' +
      '.pr-note button{margin:6px 8px 0 0;padding:6px 10px;border-radius:4px;border:1px solid #14202B;background:#fff;color:#14202B;font:600 13px "IBM Plex Sans","Segoe UI",sans-serif;cursor:pointer}' +
      '.pr-note button:focus{outline:3px solid #C9701A;outline-offset:2px}' +
      '#pr-dlg select{width:100%;padding:8px;border:1px solid #6B7785;border-radius:4px;font:inherit}' +
      '@media print{#pr-btn,#pr-dlg,.pr-note{display:none!important}#pr-head,#pr-foot{display:block!important;border:2px solid #14202B;padding:10px 14px;margin:0 0 14px;font:12px/1.45 "IBM Plex Sans","Segoe UI",sans-serif;color:#000;page-break-inside:avoid}#pr-foot{margin:14px 0 0}#pr-head h2{font-size:15px;margin:0 0 6px}#pr-head table{border-collapse:collapse;width:100%}#pr-head td{border:1px solid #888;padding:3px 6px;vertical-align:top}}';
    document.head.appendChild(st);
  }
  function stamp() {
    var d = new Date();
    try { return d.toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' }); } catch (e) { return d.toString(); }
  }
  function reviewed() { var el = document.getElementById('review-status'); return el ? el.textContent : ''; }
  function build(name, role, note) {
    ['pr-head', 'pr-foot'].forEach(function (id) { var o = document.getElementById(id); if (o) { o.parentNode.removeChild(o); } });
    var title = (document.querySelector('h1') || {}).textContent || document.title;
    var head = document.createElement('div'); head.id = 'pr-head';
    head.innerHTML = '<h2>Proof record: ' + esc(title.trim()) + '</h2>' +
      '<table><tr><td style="width:32%">Printed</td><td>' + esc(stamp()) + '</td></tr>' +
      '<tr><td>Reviewed by (name)</td><td>' + esc(name || '________________________') + '</td></tr>' +
      '<tr><td>Role</td><td>' + esc(role || '________________________') + '</td></tr>' +
      '<tr><td>Notes and actions taken</td><td>' + (note ? esc(note) : '<br><br>') + '</td></tr>' +
      '<tr><td>Signature</td><td><br>______________________________ Date ____________</td></tr></table>' +
      '<p style="margin:6px 0 0">I reviewed the entries below. They reflect the checks and actions taken as of the date printed. Open items are listed as open.</p>';
    var foot = document.createElement('div'); foot.id = 'pr-foot';
    foot.innerHTML = '<strong>Keep this record.</strong> File it with the related plan, training or decision records and keep it for at least the period the governing rule requires (for example, Labor Code 6401.9(f) sets one to five years for workplace violence prevention records). ' +
      esc(reviewed()) + ' This record shows what was checked and by whom; it is not legal advice, not a compliance certification and not an audit. Questions about what a rule requires go to the organization\'s counsel. Portfolio prototype on fictional data: use it as a model for your own records.';
    var main = document.querySelector('main') || document.body;
    main.insertBefore(head, main.firstChild);
    main.appendChild(foot);
  }
  function open() {
    var dlg = document.createElement('div'); dlg.id = 'pr-dlg'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'pr-t');
    dlg.innerHTML = '<div class="pr-box"><h2 id="pr-t" style="margin:0 0 4px;font-size:18px">Print a proof record</h2>' +
      '<p style="margin:0">Your entries on this page print as you set them, with today\'s date and time. Nothing is saved or sent. Choose "Save as PDF" in the print window to keep a copy.</p>' +
      '<label for="pr-n">Reviewed by (name)</label><input id="pr-n" autocomplete="off">' +
      '<label for="pr-r">Role</label><input id="pr-r" autocomplete="off" placeholder="e.g., HR manager, site supervisor">' +
      '<label for="pr-x">Notes and actions taken (optional)</label><textarea id="pr-x" rows="3"></textarea>' +
      '<div class="pr-row"><button type="button" class="pr-cancel">Cancel</button><button type="button" class="pr-go">Print record</button></div></div>';
    document.body.appendChild(dlg);
    var n = dlg.querySelector('#pr-n'); n.focus();
    function close() { if (dlg.parentNode) { dlg.parentNode.removeChild(dlg); } document.getElementById('pr-btn').focus(); }
    dlg.querySelector('.pr-cancel').onclick = close;
    dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); } });
    dlg.querySelector('.pr-go').onclick = function () {
      build(n.value.trim(), dlg.querySelector('#pr-r').value.trim(), dlg.querySelector('#pr-x').value.trim());
      close();
      setTimeout(function () { window.print(); }, 50);
    };
  }
  function pageTitle() { return ((document.querySelector('h1') || {}).textContent || document.title).trim(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ics(freq) {
    var d = new Date(); d.setDate(d.getDate() + 1);
    var day = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    var now = new Date(), stampUtc = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
    var rule = { weekly: 'FREQ=WEEKLY', monthly: 'FREQ=MONTHLY', quarterly: 'FREQ=MONTHLY;INTERVAL=3', annually: 'FREQ=YEARLY' }[freq] || 'FREQ=MONTHLY';
    var t = pageTitle().replace(/[,;\\]/g, ' ');
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Portfolio prototype//Proof record reminder//EN', 'BEGIN:VEVENT',
      'UID:' + now.getTime() + '-proof-record', 'DTSTAMP:' + stampUtc, 'DTSTART;VALUE=DATE:' + day, 'RRULE:' + rule,
      'SUMMARY:Print and file proof record: ' + t,
      'DESCRIPTION:Open the page\\, complete the checks\\, print a dated proof record\\, sign it and file it where your counsel advised. Optional reminder. Your organization decides what to keep.',
      'BEGIN:VALARM', 'TRIGGER:PT9H', 'ACTION:DISPLAY', 'DESCRIPTION:Proof record reminder', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    var blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'proof-record-reminder.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); }, 500);
  }
  function remind(from) {
    var dlg = document.createElement('div'); dlg.id = 'pr-dlg'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'pr-rt');
    dlg.innerHTML = '<div class="pr-box"><h2 id="pr-rt" style="margin:0 0 4px;font-size:18px">Set a proof-record reminder</h2>' +
      '<p style="margin:0">This downloads a calendar file you open in Outlook, Google Calendar or Apple Calendar. It repeats until you delete it. Nothing is sent or stored here. Ask your counsel how often records should be made.</p>' +
      '<label for="pr-f">How often</label><select id="pr-f"><option value="weekly">Weekly</option><option value="monthly" selected>Monthly</option><option value="quarterly">Quarterly</option><option value="annually">Annually</option></select>' +
      '<div class="pr-row"><button type="button" class="pr-cancel">Cancel</button><button type="button" class="pr-go">Download reminder</button></div></div>';
    document.body.appendChild(dlg);
    var f = dlg.querySelector('#pr-f'); f.focus();
    function close() { if (dlg.parentNode) { dlg.parentNode.removeChild(dlg); } if (from) { from.focus(); } }
    dlg.querySelector('.pr-cancel').onclick = close;
    dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); } });
    dlg.querySelector('.pr-go').onclick = function () { ics(f.value); close(); };
  }
  function note(where) {
    var n = document.createElement('aside'); n.className = 'pr-note'; n.setAttribute('aria-label', 'Record-keeping suggestion');
    n.innerHTML = '<strong>Recommended: keep proof of what was done.</strong> ' +
      (where === 'top'
        ? 'If a claim, inspection or question ever comes, the strongest answer is a dated record that shows the training given, the checks made and the actions people took. Printing is optional and your organization\'s decision. Ask your counsel which items to print, how often, and where to keep them.'
        : 'Before you leave this page, consider printing a dated, signed record of the entries above and filing it where your counsel advised. Optional; your decision.') +
      '<br><button type="button" class="pr-p">Print proof record</button><button type="button" class="pr-rm">Set a reminder</button>';
    n.querySelector('.pr-p').onclick = open;
    n.querySelector('.pr-rm').onclick = function () { remind(this); };
    return n;
  }
  function start() {
    if (document.getElementById('pr-btn')) { return; }
    css();
    var m = document.querySelector('main') || document.body;
    var h1 = m.querySelector('h1');
    var top = note('top');
    if (h1 && h1.parentNode) { h1.parentNode.insertBefore(top, h1.nextSibling); } else { m.insertBefore(top, m.firstChild); }
    m.appendChild(note('bottom'));
    var b = document.createElement('button'); b.id = 'pr-btn'; b.type = 'button'; b.textContent = 'Print proof record';
    b.setAttribute('aria-label', 'Print a dated proof record of this page');
    b.onclick = open; document.body.appendChild(b);
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
