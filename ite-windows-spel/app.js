/* Beheerder van dienst · IT Essentials les 3 · spelmotor (vanilla JS, hash-routes) */
(function () {
  "use strict";
  var D = window.W3;
  var app = document.getElementById("app");
  var crumb = document.getElementById("crumb");
  var P = "itew.";
  var tick = null;

  /* ---------- hulpfuncties ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (k === "html") n.innerHTML = v;
      else if (k === "text") n.textContent = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function clear() { stopTimer(); app.innerHTML = ""; window.scrollTo(0, 0); }
  function wrap() { var w = el("div", { class: "wrap" }); app.appendChild(w); return w; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(P + k)); localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) { return null; } }
  function fb(ok, title, html) { return el("div", { class: "fb " + (ok ? "ok" : "bad"), role: "status" }, [el("b", { text: title }), el("span", { html: html })]); }
  function floatText(txt, color) { var f = el("div", { class: "float", text: txt, style: "color:" + (color || "#2f7d32") }); document.body.appendChild(f); setTimeout(function () { f.remove(); }, 950); }
  function stars(r) { return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.4 ? 1 : 0; }
  function starHtml(n) { var s = ""; for (var i = 0; i < 3; i++) s += "<span class='" + (i < n ? "on" : "") + "'>★</span>"; return s; }
  function stopTimer() { if (tick) { clearInterval(tick); tick = null; } }
  function timer(host, secs, onEnd) {
    stopTimer();
    var bar = el("div", { class: "timer" }, [el("i", { style: "width:100%" })]);
    host.appendChild(bar);
    var t0 = Date.now(), ms = secs * 1000;
    tick = setInterval(function () {
      var left = Math.max(0, ms - (Date.now() - t0));
      bar.firstChild.style.width = (100 * left / ms) + "%";
      bar.classList.toggle("low", left < ms * 0.3);
      if (left <= 0) { stopTimer(); onEnd(); }
    }, 100);
    return function () { stopTimer(); return Math.round((ms - (Date.now() - t0)) / 1000); };
  }
  function hud(o) {
    var h = el("div", { class: "hud" });
    function draw() {
      h.innerHTML = "";
      h.appendChild(el("span", { text: o.label + " " + Math.min(o.i + 1, o.n) + "/" + o.n }));
      if (o.hearts !== undefined) h.appendChild(el("span", { class: "hearts", text: "❤️".repeat(Math.max(0, o.hearts)) + "🖤".repeat(Math.max(0, o.maxH - o.hearts)) }));
      if (o.combo > 1) h.appendChild(el("span", { class: "combo", text: "combo ×" + o.combo }));
      h.appendChild(el("span", { class: "sp" }));
      h.appendChild(el("span", { class: "pts", text: o.pts + " pt" }));
    }
    o.draw = draw; draw();
    return h;
  }
  function intro(w, ico, title, lines, onStart, best) {
    w.appendChild(el("h1", { text: ico + " " + title }));
    var c = el("div", { class: "card" });
    lines.forEach(function (l) { c.appendChild(el("p", { html: l })); });
    if (best) c.appendChild(el("p", { class: "muted", html: "Jouw beste resultaat: <b>" + best.pts + " pt</b> · " + starHtml(best.st) }));
    w.appendChild(c);
    w.appendChild(el("button", { class: "btn olive", onclick: onStart }, ["Start de dienst"]));
    w.appendChild(el("button", { class: "btn sec mt", onclick: function () { openInfo(); } }, ["ⓘ Info bekijken"]));
    w.appendChild(back());
  }
  function back() { return el("a", { href: "#/", class: "btn sec mt", style: "display:block;text-align:center;text-decoration:none" }, ["Terug naar de werkdag"]); }
  function finish(key, title, pts, ratio, mistakes, again) {
    clear();
    var w = wrap();
    var st = stars(ratio);
    var best = store("best." + key) || { pts: 0, st: 0 };
    var nb = { pts: Math.max(best.pts, pts), st: Math.max(best.st, st) };
    store("best." + key, nb);
    var c = el("div", { class: "card end" }, [
      el("div", { class: "muted", text: title + " afgelopen" }),
      el("div", { class: "big", text: pts + " pt" }),
      el("div", { class: "stars", html: starHtml(st) }),
      el("p", { text: st === 3 ? "Topdienst! De zaak kan op je rekenen." : st === 2 ? "Goed bezig. Bekijk hieronder je fouten nog even." : st === 1 ? "Het systeem draait, maar er liep wat mis. Lees de uitleg en probeer opnieuw." : "Zware dienst. Neem ⓘ Info door en probeer opnieuw." })
    ]);
    if (pts > best.pts && best.pts > 0) c.appendChild(el("p", { html: "<b>Nieuw record!</b>" }));
    w.appendChild(c);
    if (mistakes.length) {
      w.appendChild(el("h2", { text: "Nog eens bekijken" }));
      mistakes.forEach(function (m) { w.appendChild(el("div", { class: "card" }, [el("div", { html: m })])); });
    }
    w.appendChild(el("button", { class: "btn olive", onclick: again }, ["Nog een keer"]));
    w.appendChild(back());
  }

  /* ---------- Info ---------- */
  function openInfo(id) {
    var old = document.querySelector(".sheet"); if (old) old.remove();
    var nav = el("nav", null, D.info.map(function (c) { return el("a", { href: "#", onclick: function (e) { e.preventDefault(); var t = document.getElementById("cs-" + c.id); if (t) t.scrollIntoView({ behavior: "smooth" }); } }, [c.t]); }));
    var body = el("div", { class: "wrap" }, [nav].concat(D.info.map(function (c) { return el("section", { id: "cs-" + c.id, class: "card" }, [el("h2", { text: c.t, style: "margin-top:0" }), el("div", { html: c.h })]); })));
    var s;
    var closeBtn = el("button", { type: "button", onclick: function () { s.remove(); document.getElementById("infoBtn").focus(); } }, ["Sluiten"]);
    s = el("div", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-label": "Info" }, [el("div", { class: "bar" }, [el("b", { text: "ⓘ Info · Windows-basis en lokaal beheer" }), closeBtn]), body]);
    document.body.appendChild(s);
    closeBtn.focus();
    if (id) setTimeout(function () { var t = document.getElementById("cs-" + id); if (t) t.scrollIntoView(); }, 50);
  }
  document.getElementById("infoBtn").addEventListener("click", function () { openInfo(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var s = document.querySelector(".sheet"); if (s) s.remove(); } });

  /* ---------- Startpagina ---------- */
  var SHIFTS = [
    { k: "tools", tm: "08.00", ico: "🧰", t: "Gereedschapskist", s: "Tickets stromen binnen. Kies snel de juiste beheertool.", f: playTools },
    { k: "poort", tm: "09.30", ico: "🚪", t: "Poortwachter", s: "Wie mag de map in? Reken de effectieve NTFS-toegang uit.", f: playPoort },
    { k: "uac", tm: "11.00", ico: "🪟", t: "Twee vensters", s: "Gewoon venster of als administrator? Least privilege onder tijdsdruk.", f: playUac },
    { k: "svc", tm: "13.30", ico: "🔁", t: "Herstartroulette", s: "Opstarttypes en afhankelijkheden: wat draait er na de herstart?", f: playSvc },
    { k: "log", tm: "15.30", ico: "🔎", t: "Logdetective", s: "Vind in Event Viewer het bewijs bij elke klacht.", f: playLog }
  ];
  function home() {
    clear(); crumb.textContent = "";
    var w = wrap();
    var tot = 0; SHIFTS.forEach(function (s) { var b = store("best." + s.k); if (b) tot += b.st; });
    w.appendChild(el("div", { class: "hero" }, [
      el("div", { class: "sub", text: "IT Essentials · les 3 · Windows-basis en lokaal beheer" }),
      el("h1", { text: "Beheerder van dienst" }),
      el("p", { html: "Je bent vandaag de beheerder van <b>PC01</b>, de gedeelde Windows 11-werkpost van een klein bedrijf. Vijf diensten, van 08.00 tot 17.00 u. Elke dienst verdient tot 3 sterren. Haal 15 sterren en de zaak vertrouwt je de sleutels toe." }),
      el("div", { class: "muted", style: "color:#ccc", html: "Vertrouwen: <b>" + tot + " / 15 ★</b>" }),
      el("div", { class: "meter" }, [el("i", { style: "width:" + Math.round(100 * tot / 15) + "%" })])
    ]));
    var lv = el("div", { class: "levels" });
    SHIFTS.forEach(function (s, i) {
      var b = store("best." + s.k);
      lv.appendChild(el("a", { class: "lvl", href: "#/dienst/" + (i + 1) }, [
        el("span", { class: "ico", text: s.ico }),
        el("span", null, [el("span", { class: "tm", text: s.tm + " u. · dienst " + (i + 1) }), el("b", { text: s.t }), el("small", { text: s.s })]),
        el("span", { class: "st", html: starHtml(b ? b.st : 0) + (b ? "<br><small style='font-size:12px;color:#5a5a5a;letter-spacing:0'>" + b.pts + " pt</small>" : "") })
      ]));
    });
    w.appendChild(lv);
    w.appendChild(el("p", { class: "muted mt", html: "Twijfel je? Rechtsboven zit <b>ⓘ Info</b> met de theorie van de les. Opzoeken hoort bij het vak. Je resultaten blijven alleen op dit toestel." }));
    w.appendChild(el("button", { class: "btn sec mt", onclick: function () {
      if (!window.confirm("Al je sterren en records van dit spel wissen?")) return;
      try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(P) === 0) localStorage.removeItem(k); }); } catch (e) {}
      home();
    } }, ["Mijn resultaten wissen"]));
  }

  /* ---------- Dienst 1: Gereedschapskist ---------- */
  function playTools(started) {
    clear(); crumb.textContent = "Dienst 1 · Gereedschapskist";
    var w = wrap();
    if (!started) return intro(w, "🧰", "Gereedschapskist", [
      "Het is 08.00 u. en de tickets stromen binnen. Lees elke vraag en tik op de <b>tool</b> die de beheerder opent.",
      "Snel antwoorden geeft bonuspunten, en wie meerdere keren na elkaar juist zit, bouwt een <b>combo</b> op. Je hebt 20 seconden per ticket.",
      "Soms zijn twee tools goed (bv. een snap-in apart of in Computer Management)."
    ], function () { playTools(true); }, store("best.tools"));
    var list = shuffle(D.tickets).slice(0, 10);
    var o = { label: "Ticket", i: 0, n: list.length, pts: 0, combo: 1 }, good = 0, miss = [];
    var H = hud(o); w.appendChild(H);
    var area = el("div"); w.appendChild(area);
    function show() {
      area.innerHTML = ""; o.draw();
      var tk = list[o.i];
      area.appendChild(el("div", { class: "bubble pop" }, [el("div", { class: "who", text: "🎫 " + tk.who }), el("div", { html: tk.m })]));
      var others = shuffle(D.tools.filter(function (t) { return tk.ok.indexOf(t.id) < 0; })).slice(0, 6 - Math.min(tk.ok.length, 2));
      var opts = shuffle(D.tools.filter(function (t) { return tk.ok.indexOf(t.id) >= 0; }).concat(others));
      var stop = timer(area, 20, function () { answer(null); });
      var grid = el("div", { class: "tools" });
      var btns = opts.map(function (t) {
        var b = el("button", { class: "tool", onclick: function () { answer(t.id, b); } }, [el("span", { class: "i", text: t.i }), el("b", { text: t.n }), el("small", { text: t.k })]);
        b.dataset.id = t.id; grid.appendChild(b); return b;
      });
      area.appendChild(grid);
      function answer(id, b) {
        var left = stop();
        btns.forEach(function (x) { x.disabled = true; if (tk.ok.indexOf(x.dataset.id) >= 0) x.classList.add("ok"); });
        var ok = id && tk.ok.indexOf(id) >= 0;
        if (ok) {
          var gain = Math.round((100 + left * 5) * o.combo); o.pts += gain; good++; floatText("+" + gain);
          o.combo = Math.min(o.combo + 1, 4);
          area.appendChild(fb(true, "Juist!", tk.e));
        } else {
          if (b) b.classList.add("bad");
          o.combo = 1; area.classList.add("shake"); setTimeout(function () { area.classList.remove("shake"); }, 400);
          var chosen = id ? D.tools.filter(function (t) { return t.id === id; })[0] : null;
          var why = chosen ? "Je koos <b>" + chosen.n + "</b>. " + toolWhy(chosen.id) + " " : "De tijd was om. ";
          area.appendChild(fb(false, id ? "Niet de juiste tool" : "Te laat", why + tk.e));
          miss.push("<b>🎫 " + tk.m + "</b><br>" + tk.e);
        }
        o.draw();
        area.appendChild(el("button", { class: "btn mt", onclick: function () { o.i++; if (o.i < o.n) show(); else finish("tools", "Dienst 1", o.pts, good / o.n, miss, function () { playTools(true); }); } }, [o.i + 1 < o.n ? "Volgend ticket" : "Einde dienst"]));
      }
    }
    show();
  }
  function toolWhy(id) {
    return ({ settings: "Settings is voor dagelijkse instellingen en Windows Security.", control: "Control Panel bevat klassieke instellingen zoals Programs and Features.", compmgmt: "Computer Management bundelt gebruikers, Event Viewer en Services, maar geen beleid, processen of register.", lusrmgr: "Local Users and Groups beheert alleen accounts en groepen.", services: "Services toont status en opstarttype van achtergronddiensten.", eventvwr: "Event Viewer toont wat er gebeurd ís, niet waar je iets instelt.", taskmgr: "Taakbeheer toont wat er nu draait en het verbruik.", regedit: "Met regedit wijzig je ruwe registerwaarden: alleen als het niet anders kan.", secpol: "Local Security Policy bevat beveiligingsregels zoals wachtwoordbeleid en audit.", terminal: "De Terminal is ideaal om op te vragen of te herhalen, maar hier is er een gerichtere tool." })[id] || "";
  }

  /* ---------- Dienst 2: Poortwachter ---------- */
  function genVisitor(r) {
    var tier = r < 3 ? 1 : r < 6 ? 2 : r < 9 ? 3 : 4;
    var name = pick(D.names), folder = pick(D.folders);
    var gs = shuffle(D.groups);
    var vg = ["Users"].concat(gs.slice(0, 1 + rnd(2)));
    var other = gs.filter(function (g) { return vg.indexOf(g) < 0; });
    var acl = [{ w: "Administrators", t: "A", l: "F", pre: "BUILTIN" }, { w: "SYSTEM", t: "A", l: "F", pre: "NT AUTHORITY" }];
    var lv = ["R", "RX", "M", "W", "F"];
    var mine = vg.slice(1);
    if (tier === 1) {
      acl.push({ w: Math.random() < 0.75 ? pick(mine) : pick(other), t: "A", l: pick(lv) });
    } else {
      var two = shuffle(vg).slice(0, 2);
      var l1 = pick(["R", "RX", "W"]), l2 = pick(["M", "F", "RX", "W"]);
      if (l2 === l1) l2 = "M";
      acl.push({ w: two[0], t: "A", l: l1 }); acl.push({ w: two[1], t: "A", l: l2 });
      if (Math.random() < 0.4 && other.length) acl.push({ w: pick(other), t: "A", l: pick(["M", "F"]) });
      if (tier >= 3) acl.push({ w: Math.random() < 0.7 ? pick(vg) : (other[0] || "Stagiairs"), t: "D", l: pick(["W", "W", "F", "M"]) });
    }
    var icacls = tier === 4 || (tier === 3 && Math.random() < 0.3);
    if (tier === 4 && Math.random() < 0.5) {
      folder = pick(["C:\\Rapporten", "C:\\Scans", "C:\\Export"]);
      acl = [{ w: "Administrators", t: "A", l: "F", pre: "BUILTIN", inh: 1 }, { w: "SYSTEM", t: "A", l: "F", pre: "NT AUTHORITY", inh: 1 }, { w: "Users", t: "A", l: "RX", pre: "BUILTIN", inh: 1 }, { w: "Authenticated Users", t: "A", l: "M", pre: "NT AUTHORITY", inh: 1 }];
      if (Math.random() < 0.5) acl.push({ w: pick(mine), t: "A", l: "R" });
    } else if (tier === 4) {
      acl.forEach(function (a) { if (a.w === "Administrators" || a.w === "SYSTEM") a.inh = 1; });
    }
    // effectieve rechten
    var member = vg.concat(["Authenticated Users"]);
    var allow = {}, deny = {}, why = [];
    acl.forEach(function (a) {
      if (member.indexOf(a.w) < 0) return;
      var caps = D.levels[a.l].c;
      if (a.t === "A") { caps.forEach(function (c) { allow[c] = 1; }); why.push(a.w + " → " + D.levels[a.l].n + (a.inh ? " (overgenomen)" : "")); }
      else {
        var dc = a.l === "W" ? ["W"] : caps; dc.forEach(function (c) { deny[c] = 1; });
        why.push("<b style='color:#A6090F'>" + a.w + " → Weigeren " + D.levels[a.l].n + "</b>");
      }
    });
    var hasDeny = acl.some(function (a) { return a.t === "D" && member.indexOf(a.w) >= 0; });
    var capsAll = hasDeny ? ["R", "W"] : ["R", "X", "W", "D", "P"];
    function eff(c) { return !!allow[c] && !deny[c]; }
    var want = Math.random() < 0.5;
    var cands = capsAll.filter(function (c) { return eff(c) === want; });
    if (!cands.length) cands = capsAll;
    var cap = pick(cands);
    return { name: name, folder: folder, vg: vg, acl: acl, icacls: icacls, cap: cap, ok: eff(cap), allow: allow, deny: deny, why: why, tier: tier };
  }
  function aclRows(v) {
    var t = el("table");
    v.acl.forEach(function (a) {
      var row;
      if (v.icacls) {
        var pre = a.pre || "PC01";
        var txt = pre + "\\" + a.w + ":" + (a.inh ? "(I)" : "") + "(OI)(CI)" + (a.t === "D" ? "(DENY)" : "") + "(" + a.l + ")";
        row = el("tr", null, [el("td", { class: a.t === "D" ? "deny" : "", text: txt })]);
      } else {
        row = el("tr", null, [el("td", { text: a.w }), el("td", { class: a.t === "D" ? "deny" : "", text: a.t === "D" ? "Weigeren" : "Toestaan" }), el("td", { text: D.levels[a.l].n + (a.inh ? " ·(I)" : "") })]);
      }
      t.appendChild(row);
    });
    return t;
  }
  function playPoort(started) {
    clear(); crumb.textContent = "Dienst 2 · Poortwachter";
    var w = wrap();
    if (!started) return intro(w, "🚪", "Poortwachter", [
      "Je bewaakt de mappen van PC01. Bij elke deur hangt het <b>naambordje</b> met de NTFS-machtigingen. Elke bezoeker toont een <b>badge</b> met de eigen groepen en zegt wat er moet gebeuren.",
      "Tik op <b>Binnenlaten</b> als NTFS het toelaat, anders op <b>Tegenhouden</b>. Onterecht binnenlaten = beveiligingsincident, onterecht tegenhouden = klacht. Elke fout kost een ❤️; bij drie fouten is je dienst voorbij.",
      "De regels: toestaan telt op over al je groepen · <b>Weigeren wint</b> · niets toegestaan = geen toegang. Elke aangemelde gebruiker zit ook in <i>Authenticated Users</i>. Het wordt moeilijker naarmate de dag vordert: Weigeren, overname en <code>icacls</code>-notatie."
    ], function () { playPoort(true); }, store("best.poort"));
    var o = { label: "Bezoeker", i: 0, n: 12, pts: 0, combo: 1, hearts: 3, maxH: 3 }, good = 0, miss = [];
    var H = hud(o); w.appendChild(H);
    var area = el("div"); w.appendChild(area);
    function show() {
      area.innerHTML = ""; o.draw();
      var v = genVisitor(o.i);
      var door = el("div", { class: "door" }, [el("div", { class: "plate" }, [el("div", { class: "path", text: "📁 " + v.folder }), aclRows(v)])]);
      var badge = el("div", { class: "badge pop" }, [
        el("div", { class: "muted", text: "Badge" }),
        el("div", { class: "nm", text: v.name }),
        el("div", { class: "grp" }, v.vg.map(function (g) { return el("span", { text: g }); })),
        el("div", { class: "muted small", text: "Aangemeld, dus ook in Authenticated Users · geen lid van Administrators" }),
        el("div", { class: "wil mt", html: v.name + " " + D.acts[v.cap] + "." })
      ]);
      area.appendChild(el("div", { class: "gate" }, [badge, door]));
      var stop = timer(area, 30, function () { answer(null); });
      var bIn = el("button", { class: "btn", style: "background:#2f7d32", onclick: function () { answer(true); } }, ["✅ Binnenlaten"]);
      var bOut = el("button", { class: "btn", style: "background:#A6090F", onclick: function () { answer(false); } }, ["⛔ Tegenhouden"]);
      area.appendChild(el("div", { class: "choice2" }, [bIn, bOut]));
      function answer(a) {
        var left = stop(); bIn.disabled = bOut.disabled = true;
        if (a === true) bIn.classList.add("chosen"); if (a === false) bOut.classList.add("chosen");
        door.classList.add(v.ok ? "open" : "shut");
        var sum = Object.keys(v.allow).filter(function (c) { return !v.deny[c]; }).map(function (c) { return D.capName[c]; });
        var expl = "Overeenkomende regels: " + (v.why.length ? v.why.join(" · ") : "<b>geen enkele</b> (" + v.name + " en de groepen op de badge staan niet in de lijst)") +
          ".<br>Effectief mag " + v.name + ": " + (sum.length ? sum.join(", ") : "niets") + ".<br>Nodig om te " + D.capName[v.cap] + ": " + D.needs[v.cap] +
          (v.deny[v.cap] ? ", maar <b>Weigeren wint</b>." : ".") + " → <b>" + (v.ok ? "binnenlaten" : "tegenhouden") + "</b>.";
        if (a === v.ok) {
          var gain = Math.round((100 + left * 3) * o.combo); o.pts += gain; good++; floatText("+" + gain); o.combo = Math.min(o.combo + 1, 4);
          area.appendChild(fb(true, v.ok ? "Terecht binnengelaten" : "Terecht tegengehouden", expl));
        } else {
          o.hearts--; o.combo = 1; area.classList.add("shake"); setTimeout(function () { area.classList.remove("shake"); }, 400);
          var t = a === null ? "Te laat: de bezoeker wachtte niet" : (a ? "Beveiligingsincident: " + v.name + " mocht dit niet" : "Klacht: " + v.name + " mocht dit wél");
          area.appendChild(fb(false, t, expl));
          miss.push("<b>" + v.name + "</b> (" + v.vg.join(", ") + ") " + D.acts[v.cap] + " in <code>" + v.folder + "</code>.<br>" + expl);
        }
        o.draw();
        var end = o.hearts <= 0 || o.i + 1 >= o.n;
        area.appendChild(el("button", { class: "btn mt", onclick: function () { o.i++; if (!end) show(); else finish("poort", "Dienst 2", o.pts, good / o.n, miss, function () { playPoort(true); }); } }, [end ? (o.hearts <= 0 ? "Dienst voorbij: drie fouten" : "Einde dienst") : "Volgende bezoeker"]));
      }
    }
    show();
  }

  /* ---------- Dienst 3: Twee vensters ---------- */
  function playUac(started) {
    clear(); crumb.textContent = "Dienst 3 · Twee vensters";
    var w = wrap();
    if (!started) return intro(w, "🪟", "Twee vensters", [
      "Je bent <b>Lotte</b>, lid van <b>Administrators</b>. Op je scherm staan twee vensters: een <b>gewoon venster</b> en een venster dat je via <i>Run as administrator</i> opende.",
      "Elke taak stuur je naar het juiste venster. Het gewone venster als het kan (<b>least privilege</b>), het venster als administrator alleen als het moet. Een taak in het gewone venster die beheerdersrechten nodig heeft, eindigt in <i>Access is denied</i>; een taak die onnodig als administrator draait, kost je punten voor least privilege.",
      "Tussendoor: vragen over UAC en de uitvoer van <code>whoami /groups</code>. 15 seconden per taak."
    ], function () { playUac(true); }, store("best.uac"));
    var deck = shuffle(D.tasks).slice(0, 8).map(function (t) { return { k: "task", d: t }; })
      .concat(shuffle(D.uac).slice(0, 2).map(function (t) { return { k: "uac", d: t }; }))
      .concat(shuffle(D.whoami).slice(0, 2).map(function (t) { return { k: "who", d: t }; }));
    deck = shuffle(deck);
    var o = { label: "Taak", i: 0, n: deck.length, pts: 0, combo: 1 }, good = 0, miss = [];
    w.appendChild(hud(o));
    var area = el("div"); w.appendChild(area);
    function next(ok, title, e, missTxt) {
      if (ok) { var gain = 100 * o.combo; o.pts += gain; good++; floatText("+" + gain); o.combo = Math.min(o.combo + 1, 4); }
      else { o.combo = 1; area.classList.add("shake"); setTimeout(function () { area.classList.remove("shake"); }, 400); miss.push(missTxt + "<br>" + e); }
      area.appendChild(fb(ok, title, e)); o.draw();
      area.appendChild(el("button", { class: "btn mt", onclick: function () { o.i++; if (o.i < o.n) show(); else finish("uac", "Dienst 3", o.pts, good / o.n, miss, function () { playUac(true); }); } }, [o.i + 1 < o.n ? "Volgende" : "Einde dienst"]));
    }
    function wins(onPick, labels) {
      var b1 = el("button", { class: "win user", onclick: function () { onPick(0); } }, [el("span", { class: "tb", text: "Windows PowerShell" }), el("span", { class: "bd", text: labels ? labels[0] : "PS C:\\Users\\lotte>" })]);
      var b2 = el("button", { class: "win adm", onclick: function () { onPick(1); } }, [el("span", { class: "tb", text: "Administrator: Windows PowerShell" }), el("span", { class: "bd", text: labels ? labels[1] : "PS C:\\Windows\\system32>" })]);
      return { box: el("div", { class: "wins" }, [b1, b2]), b: [b1, b2] };
    }
    function show() {
      area.innerHTML = ""; o.draw();
      var c = deck[o.i];
      if (c.k === "task") {
        area.appendChild(el("div", { class: "task pop", html: "<div class='muted'>Taak</div>" + c.d.t }));
        var W = wins(function (x) { done(x); }); area.appendChild(W.box);
        var stop = timer(area, 15, function () { done(null); });
        var done = function (x) {
          stop(); W.b.forEach(function (b) { b.disabled = true; }); if (x !== null) W.b[x].classList.add("chosen");
          var ok = x === c.d.a;
          var t = ok ? (c.d.a ? "Juist: dit vraagt beheerdersrechten" : "Juist: least privilege") : x === null ? "Te laat" : (c.d.a ? "Access is denied" : "Werkt, maar onnodig als administrator");
          next(ok, t, c.d.e, "<b>Taak:</b> " + c.d.t + " → " + (c.d.a ? "venster als administrator" : "gewoon venster"));
        };
      } else if (c.k === "who") {
        area.appendChild(el("div", { class: "task pop", html: "<div class='muted'>Welk venster gaf deze uitvoer van <code>whoami /groups</code>?</div>" }));
        area.appendChild(el("pre", { text: c.d.o }));
        var W2 = wins(function (x) { W2.b.forEach(function (b) { b.disabled = true; }); next(x === c.d.a, x === c.d.a ? "Juist" : "Niet juist", c.d.e, "<b>whoami /groups</b><pre>" + c.d.o.replace(/</g, "&lt;") + "</pre>"); });
        area.appendChild(W2.box);
      } else {
        area.appendChild(el("div", { class: "situ pop", html: "<b class='k'>Situatie</b>" + c.d.s }));
        area.appendChild(el("p", { html: "<b>" + c.d.q + "</b>" }));
        var opts = el("div", { class: "opts" });
        var order = shuffle(c.d.o.map(function (t, i) { return i; }));
        var bs = order.map(function (i) {
          var b = el("button", { class: "opt", html: c.d.o[i], onclick: function () {
            bs.forEach(function (x) { x.disabled = true; if (+x.dataset.i === c.d.a) x.classList.add("ok"); });
            if (i !== c.d.a) b.classList.add("bad");
            next(i === c.d.a, i === c.d.a ? "Juist" : "Niet juist", (i !== c.d.a ? "Je koos: <i>" + c.d.o[i] + "</i>. " : "") + c.d.e, c.d.s + " <b>" + c.d.q + "</b> → " + c.d.o[c.d.a]);
          } });
          b.dataset.i = i; opts.appendChild(b); return b;
        });
        area.appendChild(opts);
      }
    }
    show();
  }

  /* ---------- Dienst 4: Herstartroulette ---------- */
  function simulate(types, req) {
    var run = {}, log = [];
    function start(s, why) {
      if (run[s]) return true;
      if (types[s] === "Disabled") { log.push("✖ " + D.svcInfo[s].n + " kan niet starten: opstarttype Disabled"); return false; }
      var deps = D.deps[s] || [];
      for (var i = 0; i < deps.length; i++) {
        if (types[deps[i]] === undefined) continue;
        if (!start(deps[i], "nodig voor " + D.svcInfo[s].n)) { log.push("✖ " + D.svcInfo[s].n + " kan niet starten: afhankelijkheid " + D.svcInfo[deps[i]].n + " start niet"); return false; }
      }
      run[s] = true; log.push("▶ " + D.svcInfo[s].n + " start (" + why + ")"); return true;
    }
    log.push("⟳ Herstart van PC01…");
    Object.keys(types).forEach(function (s) { if (types[s] === "Automatic") start(s, "Automatic"); });
    Object.keys(types).forEach(function (s) { if (types[s] === "Automatic (Delayed Start)") start(s, "Automatic (Delayed Start), kort na het opstarten"); });
    var boot = JSON.parse(JSON.stringify(run));
    req.forEach(function (r) { log.push("10.00 u. · een programma vraagt om " + D.svcInfo[r].n); start(r, "op vraag"); });
    Object.keys(types).forEach(function (s) { if (!run[s]) log.push("■ " + D.svcInfo[s].n + " blijft gestopt" + (types[s] === "Manual" ? " (Manual, niemand vroeg erom)" : "")); });
    return { boot: boot, run: run, log: log };
  }
  function playSvc(started) {
    clear(); crumb.textContent = "Dienst 4 · Herstartroulette";
    var w = wrap();
    if (!started) return intro(w, "🔁", "Herstartroulette", [
      "Na de middag moeten de services van PC01 precies doen wat de zaakvoerder vraagt, ook na een herstart.",
      "Twee soorten opdrachten: <b>Voorspel</b> welke services draaien na de herstart, of <b>Stel in</b>: kies de opstarttypes en druk op <b>Herstart</b>. Juist bij de eerste poging = 100 pt.",
      "Let op <b>afhankelijkheden</b>: Fax heeft Print Spooler nodig. Start Windows een service, dan start het eerst wat die service nodig heeft."
    ], function () { playSvc(true); }, store("best.svc"));
    var list = D.puzzles.slice();
    var o = { label: "Opdracht", i: 0, n: list.length, pts: 0, combo: 1 }, good = 0, miss = [];
    w.appendChild(hud(o));
    var area = el("div"); w.appendChild(area);
    function show() {
      area.innerHTML = ""; o.draw();
      var pz = list[o.i], tries = 0;
      var names = Object.keys(pz.svc);
      var types = {}, pred = {};
      names.forEach(function (s) { types[s] = pz.svc[s][1]; pred[s] = false; });
      area.appendChild(el("h2", { text: (pz.k === "voorspel" ? "Voorspel · " : "Stel in · ") + pz.t }));
      area.appendChild(el("div", { class: "situ", html: "<b class='k'>Situatie</b>" + pz.s + (pz.req.length ? "<br><small>Na de herstart vraagt om 10.00 u. een programma om: <b>" + pz.req.map(function (r) { return D.svcInfo[r].n; }).join(", ") + "</b>.</small>" : "") }));
      var box = el("div", { class: "svcs" });
      var rows = {};
      names.forEach(function (s) {
        var st = pz.svc[s][0];
        var typeBtn = el("button", { class: "pill " + (types[s] === "Disabled" ? "dis" : ""), text: types[s], disabled: !(pz.edit && pz.edit.indexOf(s) >= 0) });
        if (!typeBtn.disabled) {
          typeBtn.title = "Tik om het opstarttype te wijzigen";
          typeBtn.textContent = "✎ " + types[s];
          typeBtn.addEventListener("click", function () { var i = D.types.indexOf(types[s]); types[s] = D.types[(i + 1) % D.types.length]; typeBtn.textContent = "✎ " + types[s]; typeBtn.className = "pill " + (types[s] === "Disabled" ? "dis" : "sel"); });
        }
        var third;
        if (pz.k === "voorspel") {
          third = el("button", { class: "pill stop", text: "Na herstart: gestopt", onclick: function () { pred[s] = !pred[s]; third.textContent = "Na herstart: " + (pred[s] ? "draait" : "gestopt"); third.className = "pill " + (pred[s] ? "run" : "stop"); } });
        } else {
          third = el("span", { class: "pill " + (st === "Running" ? "run" : "stop"), text: "Nu: " + (st === "Running" ? "draait" : "gestopt") });
        }
        var row = el("div", { class: "svc" }, [el("div", { class: "n" }, [el("b", { text: D.svcInfo[s].n }), el("small", { text: D.svcInfo[s].d + (pz.k === "voorspel" ? " · nu: " + (st === "Running" ? "draait" : "gestopt") : "") })]), typeBtn, third]);
        rows[s] = row; box.appendChild(row);
      });
      area.appendChild(box);
      var tl = el("div", { class: "timeline", text: "Klaar voor de herstart." });
      var go = el("button", { class: "btn olive mt", text: pz.k === "voorspel" ? "Controleer: herstart!" : "Herstart PC01" });
      area.appendChild(go); area.appendChild(tl);
      var fbBox = el("div"); area.appendChild(fbBox);
      go.addEventListener("click", function () {
        tries++;
        var r = simulate(types, pz.req);
        tl.textContent = ""; var k = 0;
        (function line() { if (k < r.log.length) { tl.textContent += (k ? "\n" : "") + r.log[k++]; setTimeout(line, 220); } })();
        names.forEach(function (s) { rows[s].classList.remove("anim"); void rows[s].offsetWidth; rows[s].classList.add("anim"); });
        var ok, msg;
        if (pz.k === "voorspel") {
          ok = names.every(function (s) { return !!pred[s] === !!r.run[s]; });
          var wrong = names.filter(function (s) { return !!pred[s] !== !!r.run[s]; }).map(function (s) { return D.svcInfo[s].n + " " + (r.run[s] ? "draait wél" : "draait níet"); });
          msg = (ok ? "" : "Niet juist: " + wrong.join(", ") + ". ") + pz.e;
        } else {
          var probs = [];
          Object.keys(pz.goal).forEach(function (s) { if (!!r.run[s] !== pz.goal[s]) probs.push(D.svcInfo[s].n + (pz.goal[s] ? " draait niet" : " draait toch")); });
          if (pz.goalBoot) Object.keys(pz.goalBoot).forEach(function (s) { if (!!r.boot[s] !== pz.goalBoot[s]) probs.push(D.svcInfo[s].n + (pz.goalBoot[s] ? " start niet meteen mee" : " start al mee bij het opstarten")); });
          if (pz.need) Object.keys(pz.need).forEach(function (s) { if (types[s] !== pz.need[s]) probs.push(D.svcInfo[s].n + " doet het, maar niet op de gevraagde manier"); });
          ok = !probs.length;
          msg = ok ? pz.e : "Nog niet: " + probs.join(", ") + ". Pas aan en herstart opnieuw.";
        }
        fbBox.innerHTML = "";
        if (ok || pz.k === "voorspel" || tries >= 3) {
          go.disabled = true;
          area.querySelectorAll(".pill").forEach(function (b) { b.disabled = true; });
          var first = ok && tries === 1;
          if (first) { o.pts += 100; good++; floatText("+100"); }
          else if (ok) { o.pts += 40; floatText("+40", "#EB6008"); miss.push("<b>" + pz.t + "</b> (pas na " + tries + " pogingen)<br>" + pz.e); }
          else miss.push("<b>" + pz.t + "</b><br>" + pz.s + "<br>" + pz.e);
          fbBox.appendChild(fb(ok, ok ? (first ? "Juist bij de eerste poging" : "Gelukt") : "Niet juist", ok ? msg : msg.indexOf("Nog niet") === 0 ? pz.e : msg));
          o.draw();
          fbBox.appendChild(el("button", { class: "btn mt", onclick: function () { o.i++; if (o.i < o.n) show(); else finish("svc", "Dienst 4", o.pts, good / o.n, miss, function () { playSvc(true); }); } }, [o.i + 1 < o.n ? "Volgende opdracht" : "Einde dienst"]));
        } else {
          fbBox.appendChild(fb(false, "Poging " + tries + " van 3", msg));
        }
      });
    }
    show();
  }

  /* ---------- Dienst 5: Logdetective ---------- */
  function tsec(t) { var p = t.split(":"); return +p[0] * 3600 + +p[1] * 60 + +(p[2] || 0); }
  function tstr(s) { function z(n) { return (n < 10 ? "0" : "") + n; } return z(Math.floor(s / 3600)) + ":" + z(Math.floor(s / 60) % 60) + ":" + z(s % 60); }
  function buildLogs(cs) {
    var logs = { Application: [], Security: [], Setup: [], System: [] };
    var evT = tsec(cs.ev.t);
    Object.keys(logs).forEach(function (L) {
      var n = L === "Setup" ? 6 : 26;
      for (var i = 0; i < n; i++) {
        var nz = pick(D.noise[L]);
        if (L === "System" && (nz[0] === 6005 || nz[0] === 6006)) continue;
        var t = 7 * 3600 + 300 + rnd(5 * 3600 - 400);
        if (L === cs.log && nz[0] === cs.ev.id && Math.abs(t - evT) < 1500) continue;
        logs[L].push({ t: t, lv: nz[1], id: nz[0], src: D.srcOf[nz[0]] || "", g: nz[2] });
      }
    });
    logs.System.push({ t: 7 * 3600 + 62, lv: "Information", id: 6005, src: "EventLog", g: "The Event log service was started." });
    logs[cs.log].push({ t: evT, lv: cs.ev.lv, id: cs.ev.id, src: cs.ev.src, g: cs.ev.g, hit: 1 });
    if (cs.alt) logs[cs.log].push({ t: evT + 99, lv: "Information", id: 6005, src: "EventLog", g: "The Event log service was started.", hit: 1 });
    Object.keys(logs).forEach(function (L) { logs[L].sort(function (a, b) { return b.t - a.t; }); });
    return logs;
  }
  function playLog(started) {
    clear(); crumb.textContent = "Dienst 5 · Logdetective";
    var w = wrap();
    if (!started) return intro(w, "🔎", "Logdetective", [
      "Laatste dienst. Collega's melden problemen van vandaag. Zoek in de nagebouwde <b>Event Viewer</b> van PC01 de gebeurtenis die het probleem bewijst, en klik op <b>Dit is mijn bewijs</b>.",
      "Werk zoals een beheerder: <b>1</b> tijdstip, <b>2</b> juiste logboek, <b>3</b> filter op tijd, niveau en Event ID, <b>4</b> lees de beschrijving. Bewijs bij de eerste poging = 200 pt, bij de tweede 100 pt. Daarna nog een vraag over wat je vond (100 pt).",
      "Per logboek staan er tientallen gebeurtenissen. Zonder filter zoek je lang."
    ], function () { playLog(true); }, store("best.log"));
    var list = shuffle(D.cases).slice(0, 4);
    var o = { label: "Klacht", i: 0, n: list.length, pts: 0, combo: 1 }, got = 0, miss = [];
    w.appendChild(hud(o));
    var area = el("div"); w.appendChild(area);
    function show() {
      area.innerHTML = ""; o.draw();
      var cs = list[o.i], logs = buildLogs(cs), tries = 0, cur = "Application", sel = null;
      var lvls = { "Critical": 1, "Error": 1, "Warning": 1, "Information": 1, "Audit Success": 1, "Audit Failure": 1 };
      area.appendChild(el("div", { class: "bubble pop" }, [el("div", { class: "who", text: "☎️ " + cs.tk.who + " · " + cs.tk.t + " u." }), el("div", { text: cs.tk.m })]));
      var ev = el("div", { class: "ev" });
      var tabs = el("div", { class: "logs" });
      ["Application", "Security", "Setup", "System"].forEach(function (L) {
        var b = el("button", { text: "Windows Logs › " + L, onclick: function () { cur = L; sel = null; draw(); } }); b.dataset.l = L; tabs.appendChild(b);
      });
      var idIn = el("input", { type: "text", placeholder: "bv. 4625", "aria-label": "Event ID", oninput: function () { draw(); } });
      var hr = el("select", { "aria-label": "Tijdvenster", onchange: function () { draw(); } }, [el("option", { value: "", text: "Logged: hele dag" })].concat([7, 8, 9, 10, 11].map(function (h) { return el("option", { value: h, text: (h < 10 ? "0" : "") + h + ".00–" + (h + 1 < 10 ? "0" : "") + (h + 1) + ".00 u." }); })));
      var flt = el("div", { class: "flt" }, [el("b", { text: "Filter Current Log:" }), hr, el("label", null, ["Event ID ", idIn])]);
      Object.keys(lvls).forEach(function (L) {
        var cb = el("input", { type: "checkbox", checked: "checked", onchange: function () { lvls[L] = cb.checked ? 1 : 0; draw(); } });
        flt.appendChild(el("label", null, [cb, L]));
      });
      var listBox = el("div", { class: "list" });
      var det = el("div", { class: "det", text: "Klik op een gebeurtenis om de details te zien." });
      ev.appendChild(tabs); ev.appendChild(flt); ev.appendChild(listBox); ev.appendChild(det);
      area.appendChild(ev);
      var proof = el("button", { class: "btn olive mt", text: "Dit is mijn bewijs", disabled: true });
      area.appendChild(proof);
      var fbBox = el("div"); area.appendChild(fbBox);
      function draw() {
        tabs.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.l === cur); });
        var id = idIn.value.trim(), h = hr.value;
        var rows = logs[cur].filter(function (e) { return lvls[e.lv] && (!id || String(e.id) === id) && (h === "" || Math.floor(e.t / 3600) === +h); });
        listBox.innerHTML = "";
        var tb = el("table", null, [el("tr", null, ["Level", "Tijd (14/12)", "Source", "Event ID"].map(function (t) { return el("th", { text: t }); }))]);
        rows.forEach(function (e) {
          var tr = el("tr", { class: "r" + (sel === e ? " sel" : ""), onclick: function () { sel = e; proof.disabled = false; draw(); } }, [
            el("td", { class: "lv-" + (e.lv === "Audit Failure" ? "Fail" : e.lv), text: e.lv }), el("td", { text: tstr(e.t) }), el("td", { text: e.src }), el("td", { text: e.id })]);
          tb.appendChild(tr);
        });
        listBox.appendChild(tb);
        listBox.appendChild(el("div", { class: "muted small", style: "padding:4px 6px", text: cur + ": " + rows.length + " van " + logs[cur].length + " gebeurtenissen getoond" }));
        if (sel) { det.innerHTML = ""; det.appendChild(el("div", { html: "<b>Event " + sel.id + ", " + sel.src + "</b> · " + cur + " · " + tstr(sel.t) + " · " + sel.lv })); det.appendChild(el("div", { class: "g", text: sel.g })); }
        else det.textContent = "Klik op een gebeurtenis om de details te zien.";
      }
      draw();
      proof.addEventListener("click", function () {
        if (!sel) return;
        tries++;
        var hit = !!sel.hit;
        fbBox.innerHTML = "";
        if (hit || tries >= 3) {
          proof.disabled = true;
          var gain = hit ? (tries === 1 ? 200 : 100) : 0;
          if (gain) { o.pts += gain; floatText("+" + gain); }
          var e = "Het bewijs: <b>" + cs.log + "</b>, Event ID <b>" + cs.ev.id + "</b> om " + cs.ev.t + " (" + cs.ev.src + ").";
          fbBox.appendChild(fb(hit, hit ? "Gevonden!" : "Hier zat het bewijs", e));
          if (!hit || tries > 1) miss.push("☎️ " + cs.tk.m + "<br>" + e);
          o.draw();
          question();
        } else {
          var hint = sel.id === cs.ev.id && cur === cs.log ? "Juiste soort gebeurtenis, maar kijk naar het tijdstip en de beschrijving." : cur !== cs.log ? "Dit logboek past niet bij deze klacht. Welk logboek bevat dit soort gebeurtenissen?" : "Juist logboek, maar dit is niet de gebeurtenis die de klacht verklaart.";
          fbBox.appendChild(fb(false, "Dat bewijst het niet (poging " + tries + " van 3)", hint));
        }
      });
      function question() {
        var q = cs.q;
        fbBox.appendChild(el("p", { class: "mt", html: "<b>" + q.q + "</b>" }));
        var opts = el("div", { class: "opts" });
        var bs = shuffle(q.o.map(function (t, i) { return i; })).map(function (i) {
          var b = el("button", { class: "opt", html: q.o[i], onclick: function () {
            bs.forEach(function (x) { x.disabled = true; if (+x.dataset.i === q.a) x.classList.add("ok"); });
            var ok = i === q.a;
            if (ok) { o.pts += 100; got++; floatText("+100"); } else { b.classList.add("bad"); miss.push("<b>" + q.q + "</b> → " + q.o[q.a] + "<br>" + q.e); }
            fbBox.appendChild(fb(ok, ok ? "Juist" : "Niet juist", q.e)); o.draw();
            fbBox.appendChild(el("button", { class: "btn mt", onclick: function () { o.i++; if (o.i < o.n) show(); else finish("log", "Dienst 5", o.pts, o.pts / (o.n * 300), miss, function () { playLog(true); }); } }, [o.i + 1 < o.n ? "Volgende klacht" : "Einde dienst"]));
          } });
          b.dataset.i = i; opts.appendChild(b); return b;
        });
        fbBox.appendChild(opts);
      }
    }
    show();
  }

  /* ---------- router ---------- */
  function route() {
    var sh = document.querySelector(".sheet"); if (sh) sh.remove();
    var h = location.hash.replace(/^#\/?/, "");
    var m = h.match(/^dienst\/(\d)$/);
    if (m && SHIFTS[+m[1] - 1]) return SHIFTS[+m[1] - 1].f(false);
    if (h === "info") { home(); return openInfo(); }
    home();
  }
  window.addEventListener("hashchange", route);
  route();
})();
