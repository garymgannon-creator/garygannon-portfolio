/* Guided walkthrough engine for portfolio prototypes.
   Front-end only. No data saved, no network calls, no tracking.
   A page defines window.WALKTHROUGH = {title, minutes, steps:[...]} before loading this file.
   Step fields: target (CSS selector of the section to show), title, text,
   checks (array of strings that must all be ticked), catchIt (optional planted-error check:
   {prompt, draft, options:[{t, correct, why}]}), gate (optional string: a human-approval line),
   before (optional function run when the step opens, e.g. to switch a tab or screen),
   requires (optional {test: function returning true when the user has done the action, hint}).
   Page-level options: launchAfter (selector for the launcher strip), launchInto (prepend the strip inside this element), onStart (function), minutes, summary. */
(function () {
  "use strict";
  var W = window.WALKTHROUGH;
  if (!W || !W.steps || !W.steps.length) return;

  var css = [
    ".wt-launch{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;background:#E8EEF4;border:2px solid #C9701A;border-radius:10px;padding:14px 18px;margin:20px auto 0;max-width:1120px}",
    ".wt-launch p{margin:0;flex:1 1 320px;font-size:1rem;color:#14202B}",
    ".wt-btn{font:inherit;font-weight:600;border-radius:6px;padding:8px 14px;min-height:40px;cursor:pointer;border:1px solid #1B3A5C;background:#1B3A5C;color:#fff}",
    ".wt-btn.ghost{background:#fff;color:#14202B;border-color:#CBD4DC}",
    ".wt-btn[disabled]{opacity:.45;cursor:not-allowed}",
    ".wt-panel{position:fixed;right:16px;bottom:16px;width:min(400px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;background:#fff;color:#14202B;border:2px solid #1B3A5C;border-radius:12px;box-shadow:0 10px 30px rgba(20,32,43,.25);z-index:1000;font:16px/1.5 'IBM Plex Sans',system-ui,sans-serif}",
    ".wt-head{background:#1B3A5C;color:#fff;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px;position:sticky;top:0}",
    ".wt-head b{font-size:.9rem;letter-spacing:.03em}",
    ".wt-close{background:transparent;border:1px solid #fff;color:#fff;border-radius:6px;padding:2px 10px;min-height:32px;font:inherit;cursor:pointer}",
    ".wt-prog{height:6px;background:#EDF1F5}.wt-prog i{display:block;height:100%;background:#C9701A;transition:width .2s}",
    ".wt-body{padding:12px 14px}",
    ".wt-body h2{font-family:'Source Serif 4',Georgia,serif;font-size:1.15rem;margin:0 0 6px}",
    ".wt-body p{margin:0 0 10px}",
    ".wt-chk{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px dashed #CBD4DC;font-size:.95rem}",
    ".wt-chk input{width:20px;height:20px;flex:none;margin-top:2px}",
    ".wt-catch{border:2px solid #A15C00;background:#FFF0D6;border-radius:8px;padding:10px 12px;margin:10px 0}",
    ".wt-catch .draft{background:#fff;border:1px solid #CBD4DC;border-radius:6px;padding:8px 10px;margin:6px 0;font-size:.95rem}",
    ".wt-opt{display:block;width:100%;text-align:left;margin:6px 0;background:#fff;color:#14202B;border:1px solid #CBD4DC;font-weight:400}",
    ".wt-opt.right{background:#E3F1E8;border-color:#1E6B3A}.wt-opt.wrong{background:#FBE6E4;border-color:#B3261E}",
    ".wt-msg{font-size:.95rem;margin:6px 0 0}",
    ".wt-gate{border:2px solid #1E6B3A;background:#E3F1E8;border-radius:8px;padding:8px 12px;margin:10px 0}",
    ".wt-gate .lbl{font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#1E6B3A}",
    ".wt-nav{display:flex;gap:8px;justify-content:space-between;align-items:center;padding:10px 14px;border-top:1px solid #CBD4DC;position:sticky;bottom:0;background:#fff}",
    ".wt-kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}",
    ".wt-kpi div{background:#EDF1F5;border:1px solid #CBD4DC;border-radius:8px;padding:8px;text-align:center}",
    ".wt-kpi b{display:block;font-size:1.4rem}.wt-kpi span{font-size:.75rem;color:#3D4C5A}",
    ".wt-focus{outline:4px solid #C9701A!important;outline-offset:4px;scroll-margin-top:16px}",
    ".wt-note{font-size:.8rem;color:#3D4C5A;margin-top:8px}",
    "@media(min-width:1100px){body.wt-open{padding-right:430px}}",
    "@media(max-width:700px){.wt-panel{left:8px;right:8px;bottom:8px;width:auto;max-height:58vh}}",
    "@media print{.wt-panel,.wt-launch{display:none!important}}"
  ].join("\n");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var i = 0, started = 0, focused = null, panel = null;
  var state = W.steps.map(function () { return { checks: {}, caught: false, misses: 0, gate: false }; });

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  // Launcher strip under the page header
  var launch = el("div", "wt-launch noprint");
  launch.setAttribute("role", "region");
  launch.setAttribute("aria-label", "Guided walkthrough");
  launch.appendChild(el("p", null, "<strong>Guided walkthrough:</strong> " + W.steps.length + " short steps, about " + (W.minutes || 10) + " minutes. Each step points to one part of this page, asks you to confirm what it shows, and one step hides a planted error for you to catch. Fictional data; nothing is saved."));
  var go = el("button", "wt-btn", "Start guided walkthrough");
  go.type = "button";
  go.addEventListener("click", start);
  launch.appendChild(go);
  var into = W.launchInto && document.querySelector(W.launchInto);
  var hdr = document.querySelector(W.launchAfter || "header");
  if (into) into.insertBefore(launch, into.firstChild);
  else if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(launch, hdr.nextSibling);
  else document.body.insertBefore(launch, document.body.firstChild);

  function start() {
    i = 0; started = Date.now();
    state = W.steps.map(function () { return { checks: {}, caught: false, misses: 0, gate: false }; });
    if (!panel) build();
    panel.hidden = false;
    document.body.classList.add("wt-open");
    if (W.onStart) safe(W.onStart);
    render();
  }

  function build() {
    panel = el("div", "wt-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-label", "Guided walkthrough: " + W.title);
    document.body.appendChild(panel);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel && !panel.hidden) stop(); });
  }

  function stop() {
    panel.hidden = true;
    document.body.classList.remove("wt-open");
    unfocus();
    go.focus();
  }

  function unfocus() { if (focused) { focused.classList.remove("wt-focus"); focused = null; } }

  function show(sel) {
    unfocus();
    if (!sel) return;
    var t = document.querySelector(sel);
    if (!t) return;
    var sec = t.closest("section") || t;
    sec.classList.add("wt-focus");
    focused = sec;
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function ready(k) {
    var s = W.steps[k], x = state[k];
    var checksDone = (s.checks || []).every(function (_, n) { return x.checks[n]; });
    var catchDone = !s.catchIt || x.caught;
    var gateDone = !s.gate || x.gate;
    var actDone = !s.requires || !!safe(s.requires.test);
    return checksDone && catchDone && gateDone && actDone;
  }

  function safe(fn) { try { return fn(); } catch (e) { return false; } }

  function counts() {
    var gates = 0, gatesDone = 0, caught = 0, catches = 0;
    W.steps.forEach(function (s, k) {
      if (s.gate) { gates++; if (state[k].gate) gatesDone++; }
      if (s.catchIt) { catches++; if (state[k].caught) caught++; }
    });
    return { gates: gates, gatesDone: gatesDone, caught: caught, catches: catches };
  }

  function render() {
    var n = W.steps.length;
    panel.innerHTML = "";
    var head = el("div", "wt-head");
    head.appendChild(el("b", null, i < n ? "Step " + (i + 1) + " of " + n : "Walkthrough complete"));
    var x = el("button", "wt-close", "Stop");
    x.type = "button";
    x.setAttribute("aria-label", "Stop walkthrough");
    x.addEventListener("click", stop);
    head.appendChild(x);
    panel.appendChild(head);
    var prog = el("div", "wt-prog");
    prog.appendChild(el("i"));
    prog.firstChild.style.width = Math.round((Math.min(i, n) / n) * 100) + "%";
    panel.appendChild(prog);
    var body = el("div", "wt-body");
    body.setAttribute("aria-live", "polite");
    panel.appendChild(body);

    if (i >= n) { finish(body); return; }

    var s = W.steps[i], stt = state[i];
    if (s.before) safe(s.before);
    show(s.target);
    body.appendChild(el("h2", null, s.title));
    body.appendChild(el("p", null, s.text));

    (s.checks || []).forEach(function (c, k) {
      var lab = el("label", "wt-chk");
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = !!stt.checks[k];
      cb.addEventListener("change", function () { stt.checks[k] = cb.checked; nav(); });
      lab.appendChild(cb);
      lab.appendChild(el("span", null, c));
      body.appendChild(lab);
    });

    if (s.catchIt) {
      var box = el("div", "wt-catch");
      box.appendChild(el("p", null, "<strong>Catch the error.</strong> " + s.catchIt.prompt));
      if (s.catchIt.draft) box.appendChild(el("div", "draft", s.catchIt.draft));
      var msg = el("p", "wt-msg");
      msg.setAttribute("role", "status");
      s.catchIt.options.forEach(function (o) {
        var b = el("button", "wt-btn wt-opt", o.t);
        b.type = "button";
        if (stt.caught && o.correct) b.classList.add("right");
        b.addEventListener("click", function () {
          if (stt.caught) return;
          if (o.correct) {
            stt.caught = true;
            b.classList.add("right");
            msg.innerHTML = "<strong>Good catch.</strong> " + o.why;
          } else {
            stt.misses++;
            b.classList.add("wrong");
            msg.innerHTML = "Not this one. " + o.why + " Try again.";
          }
          nav();
        });
        box.appendChild(b);
      });
      if (stt.caught) {
        var ok = s.catchIt.options.filter(function (o) { return o.correct; })[0];
        msg.innerHTML = "<strong>Good catch.</strong> " + ok.why;
      }
      box.appendChild(msg);
      body.appendChild(box);
    }

    if (s.gate) {
      var g = el("div", "wt-gate");
      g.appendChild(el("div", "lbl", "Human review gate"));
      var gl = el("label", "wt-chk");
      gl.style.borderBottom = "0";
      var gc = document.createElement("input");
      gc.type = "checkbox";
      gc.checked = stt.gate;
      gc.addEventListener("change", function () { stt.gate = gc.checked; nav(); });
      gl.appendChild(gc);
      gl.appendChild(el("span", null, s.gate));
      g.appendChild(gl);
      body.appendChild(g);
    }

    var navbar = el("div", "wt-nav");
    var back = el("button", "wt-btn ghost", "Back");
    back.type = "button";
    back.disabled = i === 0;
    back.addEventListener("click", function () { i--; render(); });
    var next = el("button", "wt-btn", i === n - 1 ? "Finish" : "Next");
    next.type = "button";
    next.id = "wtNext";
    next.addEventListener("click", function () { if (ready(i)) { i++; render(); } });
    var hint = el("span", "wt-note");
    hint.id = "wtHint";
    navbar.appendChild(back);
    navbar.appendChild(hint);
    navbar.appendChild(next);
    panel.appendChild(navbar);
    nav();

    function nav() {
      var r = ready(i);
      next.disabled = !r;
      hint.textContent = r ? "" : (s.requires && !safe(s.requires.test) ? s.requires.hint : "Complete this step to continue");
    }
    if (s.requires) {
      var poll = setInterval(function () {
        if (!panel || panel.hidden || !document.body.contains(next)) { clearInterval(poll); return; }
        nav();
      }, 500);
    }
  }

  function finish(body) {
    unfocus();
    var c = counts();
    var mins = Math.max(1, Math.round((Date.now() - started) / 60000));
    body.appendChild(el("h2", null, "You walked the whole process"));
    var k = el("div", "wt-kpi");
    k.innerHTML = "<div><b>" + W.steps.length + "</b><span>steps completed</span></div>" +
      "<div><b>" + c.gatesDone + "/" + c.gates + "</b><span>human gates approved</span></div>" +
      "<div><b>" + c.caught + "</b><span>planted error" + (c.caught === 1 ? "" : "s") + " caught</span></div>";
    body.appendChild(k);
    body.appendChild(el("p", null, (W.summary || "") + " Time on the walkthrough: about " + mins + " minute" + (mins === 1 ? "" : "s") + "."));
    body.appendChild(el("p", "wt-note", "Fictional data only. Nothing you clicked was saved or sent anywhere. Not legal advice, not a compliance determination."));
    var navbar = el("div", "wt-nav");
    var again = el("button", "wt-btn ghost", "Start over");
    again.type = "button";
    again.addEventListener("click", start);
    var close = el("button", "wt-btn", "Close");
    close.type = "button";
    close.addEventListener("click", stop);
    navbar.appendChild(again);
    navbar.appendChild(close);
    panel.appendChild(navbar);
    close.focus();
  }

  if (/[?&]walkthrough=1\b/.test(location.search)) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})();
