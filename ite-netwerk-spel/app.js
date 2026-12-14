/* Storingsdienst · IT Essentials les 5 · spelmotor (vanilla JS, hash-routes) */
(function () {
  "use strict";
  var D = window.N5;
  var app = document.getElementById("app");
  var crumb = document.getElementById("crumb");
  var P = "iten.";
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
    w.appendChild(el("button", { class: "btn olive", onclick: onStart }, ["Start de ronde"]));
    w.appendChild(el("button", { class: "btn sec mt", onclick: function () { openInfo(); } }, ["ⓘ Info bekijken"]));
    w.appendChild(back());
  }
  function back() { return el("a", { href: "#/", class: "btn sec mt", style: "display:block;text-align:center;text-decoration:none" }, ["Terug naar het overzicht"]); }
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
      el("p", { text: st === 3 ? "Topwerk! Het netwerk draait als een trein." : st === 2 ? "Goed bezig. Bekijk hieronder je fouten nog even." : st === 1 ? "Het werkt half, maar er liep wat mis. Lees de uitleg en probeer opnieuw." : "Zware ronde. Neem ⓘ Info door en probeer opnieuw." })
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
    s = el("div", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-label": "Info" }, [el("div", { class: "bar" }, [el("b", { text: "ⓘ Info · Netwerken en bestanden delen" }), closeBtn]), body]);
    document.body.appendChild(s);
    closeBtn.focus();
    if (id) setTimeout(function () { var t = document.getElementById("cs-" + id); if (t) t.scrollIntoView(); }, 50);
  }
  document.getElementById("infoBtn").addEventListener("click", function () { openInfo(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var s = document.querySelector(".sheet"); if (s) s.remove(); } });

  var SVGNS = "http://www.w3.org/2000/svg";
  function svg(tag, a, kids) { var n = document.createElementNS(SVGNS, tag); Object.keys(a || {}).forEach(function (k) { if (k === "text") n.textContent = a[k]; else n.setAttribute(k, a[k]); }); (kids || []).forEach(function (c) { n.appendChild(c); }); return n; }
  function mcq(area, d, done) {
    var opts = el("div", { class: "opts" });
    var bs = shuffle(d.o.map(function (t, i) { return i; })).map(function (i) {
      var b = el("button", { class: "opt", html: d.o[i], onclick: function () {
        bs.forEach(function (x) { x.disabled = true; if (+x.dataset.i === d.a) x.classList.add("ok"); });
        if (i !== d.a) b.classList.add("bad");
        done(i === d.a, (i !== d.a ? "Je koos: <i>" + d.o[i] + "</i>. " : "") + d.e);
      } });
      b.dataset.i = i; opts.appendChild(b); return b;
    });
    area.appendChild(opts);
    return bs;
  }
  function nextBtn(area, o, key, title, good, miss, again, ratioFn) {
    area.appendChild(el("button", { class: "btn mt", onclick: function () { o.i++; if (o.i < o.n) again.show(); else finish(key, title, o.pts, ratioFn ? ratioFn() : good() / o.n, miss, again.restart); } }, [o.i + 1 < o.n ? "Volgende" : "Einde ronde"]));
  }
  function scoreOk(o, area, ok, bonus) {
    if (ok) { var gain = Math.round((100 + (bonus || 0)) * o.combo); o.pts += gain; floatText("+" + gain); o.combo = Math.min(o.combo + 1, 4); }
    else { o.combo = 1; area.classList.add("shake"); setTimeout(function () { area.classList.remove("shake"); }, 400); }
    o.draw();
  }

  /* ---------- Startpagina ---------- */
  var ROUNDS = [
    { k: "straat", ico: "🏘️", t: "Straatwerk", s: "IP-adressen, maskers, gateway, DNS en APIPA. Wonen twee hosts in dezelfde straat?", f: playStraat },
    { k: "kabel", ico: "🔌", t: "Kabelkast", s: "Bridged, NAT of host-only? Steek de kabel van de VM in de juiste virtuele switch.", f: playKabel },
    { k: "slot", ico: "🔐", t: "Twee sloten", s: "Share én NTFS: wat mag iemand via het netwerk, en wat lokaal?", f: playSlot },
    { k: "storing", ico: "🚨", t: "Storingsdienst", s: "Vijf storingen in het labonetwerk. Onderzoek met echte commando's en klim de diagnoseladder op.", f: playStoring }
  ];
  function home() {
    clear(); crumb.textContent = "";
    var w = wrap();
    var tot = 0; ROUNDS.forEach(function (s) { var b = store("best." + s.k); if (b) tot += b.st; });
    w.appendChild(el("div", { class: "hero" }, [
      el("div", { class: "sub", text: "IT Essentials · les 5 · Netwerken en bestanden delen" }),
      el("h1", { text: "Storingsdienst" }),
      el("p", { html: "Het kleine bedrijf uit labo 3 kreeg er een Linux-werkpost bij. Jij hebt vandaag storingsdienst. Train eerst in drie korte rondes, en neem dan de telefoon op: vijf storingen, één klok, en alleen de diagnoseladder om je te helpen." }),
      el("div", { class: "muted", style: "color:#ccc", html: "Diploma storingsdienst: <b>" + tot + " / 12 ★</b>" }),
      el("div", { class: "meter" }, [el("i", { style: "width:" + Math.round(100 * tot / 12) + "%" })])
    ]));
    var lv = el("div", { class: "levels" });
    ROUNDS.forEach(function (s, i) {
      var b = store("best." + s.k);
      lv.appendChild(el("a", { class: "lvl", href: "#/ronde/" + (i + 1) }, [
        el("span", { class: "ico", text: s.ico }),
        el("span", null, [el("span", { class: "tm", text: i < 3 ? "training " + (i + 1) : "eindbaas" }), el("b", { text: s.t }), el("small", { text: s.s })]),
        el("span", { class: "st", html: starHtml(b ? b.st : 0) + (b ? "<br><small style='font-size:12px;color:#5a5a5a;letter-spacing:0'>" + b.pts + " pt</small>" : "") })
      ]));
    });
    w.appendChild(lv);
    w.appendChild(el("div", { class: "card mt" }, [el("p", { class: "small", html: "<b>Labonetwerk</b> · VMnet1 (host-only, 192.168.100.0/24, geen DHCP) · Linux-VM <code>192.168.100.10</code> · W11_64 <code>192.168.100.11</code> · shares <code>Remote</code> en <code>Publiek</code> · gebruiker <code>remotehelp</code> (groep RemoteControl)." })]));
    w.appendChild(el("p", { class: "muted mt", html: "Twijfel je? Rechtsboven zit <b>ⓘ Info</b> met de theorie van de les. Opzoeken hoort bij het vak. Je resultaten blijven alleen op dit toestel." }));
    w.appendChild(el("button", { class: "btn sec mt", onclick: function () {
      if (!window.confirm("Al je sterren en records van dit spel wissen?")) return;
      try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(P) === 0) localStorage.removeItem(k); }); } catch (e) {}
      home();
    } }, ["Mijn resultaten wissen"]));
  }

  /* ---------- Ronde 1: Straatwerk ---------- */
  function genPair() {
    var pre = pick([8, 16, 24, 24]);
    var oct = pre / 8;
    var a;
    if (pre === 24) a = [192, 168, pick([100, 125, 1, 10, 50]), 10 + rnd(200)];
    else if (pre === 16) a = [172, 16 + rnd(16), rnd(250), 1 + rnd(250)];
    else a = [10, rnd(250), rnd(250), 1 + rnd(250)];
    var b = a.slice(), same = Math.random() < 0.5;
    if (same) { var j = oct + rnd(4 - oct); b[j] = (b[j] + 1 + rnd(120)) % 250 + (j === 3 ? 1 : 0); if (b.join() === a.join()) b[3] = (a[3] % 250) + 1; }
    else { var k = oct - 1 - (oct > 1 && Math.random() < 0.3 ? 1 : 0); b[k] = (b[k] + 1 + rnd(30)) % 250; if (k === 0) b[0] = a[0] === 10 ? 11 : a[0] + 1; }
    return { a: a, b: b, pre: pre, same: same };
  }
  function houses(p, reveal) {
    var s = svg("svg", { viewBox: "0 0 360 150", role: "img", "aria-label": "Twee hosts met hun IP-adres" });
    var net = function (x) { return x.slice(0, p.pre / 8).join("."); };
    [[40, p.a], [220, p.b]].forEach(function (h, i) {
      var x = h[0];
      s.appendChild(svg("polygon", { points: (x + 10) + ",55 " + (x + 50) + ",20 " + (x + 90) + ",55", fill: i ? "#EB6008" : "#14799B" }));
      s.appendChild(svg("rect", { x: x + 18, y: 55, width: 64, height: 40, fill: "#fff", stroke: "#333", "stroke-width": 2 }));
      s.appendChild(svg("rect", { x: x + 42, y: 70, width: 16, height: 25, fill: "#6b4a2b" }));
      s.appendChild(svg("text", { x: x + 50, y: 112, "text-anchor": "middle", "font-size": 13, "font-family": "Consolas,monospace", "font-weight": 700, text: h[1].join(".") + "/" + p.pre }));
      if (reveal) {
        var col = p.same ? "#2f7d32" : (i ? "#A6090F" : "#7C5EAC");
        s.appendChild(svg("rect", { x: x - 10, y: 120, width: 120, height: 22, rx: 6, fill: col }));
        s.appendChild(svg("text", { x: x + 50, y: 135, "text-anchor": "middle", "font-size": 11.5, fill: "#fff", "font-weight": 700, text: "straat " + net(h[1]) }));
      }
    });
    return el("div", { class: "svgbox" }, [s]);
  }
  function playStraat(started) {
    clear(); crumb.textContent = "Training 1 · Straatwerk";
    var w = wrap();
    if (!started) return intro(w, "🏘️", "Straatwerk", [
      "Een IP-adres is een huisnummer en straat; het <b>subnetmasker</b> zegt welk deel de straat (het netwerk) is. Twee hosts in dezelfde straat praten rechtstreeks; anders hebben ze een router nodig.",
      "Je krijgt twee huizen met hun adres. <b>Zelfde straat?</b> Bij /24 tellen de eerste drie getallen, bij /16 de eerste twee, bij /8 het eerste. Tussendoor: kaarten over gateway, DNS, DHCP en APIPA.",
      "Snel en juist = combo. 20 seconden per huizenpaar."
    ], function () { playStraat(true); }, store("best.straat"));
    var deck = [];
    for (var i = 0; i < 7; i++) deck.push({ k: "pair", d: genPair() });
    shuffle(D.ipCards).slice(0, 5).forEach(function (c) { deck.push({ k: "card", d: c }); });
    deck = shuffle(deck);
    var o = { label: "Opdracht", i: 0, n: deck.length, pts: 0, combo: 1 }, good = 0, miss = [];
    w.appendChild(hud(o));
    var area = el("div"); w.appendChild(area);
    var ctl = { show: show, restart: function () { playStraat(true); } };
    function show() {
      area.innerHTML = ""; o.draw();
      var c = deck[o.i];
      if (c.k === "pair") {
        var p = c.d;
        area.appendChild(el("p", { html: "<b>Wonen deze twee hosts in dezelfde straat (hetzelfde netwerk)?</b>" }));
        var pic = houses(p, false); area.appendChild(pic);
        var stop = timer(area, 20, function () { ans(null); });
        var bY = el("button", { class: "btn", onclick: function () { ans(true); } }, ["Ja, zelfde netwerk"]);
        var bN = el("button", { class: "btn sec", onclick: function () { ans(false); } }, ["Nee, ander netwerk"]);
        area.appendChild(el("div", { class: "choice2" }, [bY, bN]));
        var ans = function (x) {
          var left = stop(); bY.disabled = bN.disabled = true; if (x !== null) (x ? bY : bN).classList.add("chosen");
          area.replaceChild(houses(p, true), pic);
          var ok = x === p.same; if (ok) good++;
          var nd = p.pre / 8;
          var e = "Bij /" + p.pre + " is het netwerkdeel " + (nd === 1 ? "het eerste getal" : "de eerste " + nd + " getallen") + ": <code>" + p.a.slice(0, nd).join(".") + "</code> en <code>" + p.b.slice(0, nd).join(".") + "</code> " + (p.same ? "zijn gelijk: zelfde netwerk, ze praten rechtstreeks." : "verschillen: ander netwerk, ze hebben een router nodig.") + " De rest is het huisnummer.";
          scoreOk(o, area, ok, ok ? left * 4 : 0);
          area.appendChild(fb(ok, ok ? "Juist" : (x === null ? "Te laat" : "Niet juist"), e));
          if (!ok) miss.push("<code>" + p.a.join(".") + "/" + p.pre + "</code> en <code>" + p.b.join(".") + "/" + p.pre + "</code>: " + e);
          nextBtn(area, o, "straat", "Straatwerk", function () { return good; }, miss, ctl);
        };
      } else {
        var d = c.d;
        area.appendChild(el("div", { class: "situ pop", html: "<b class='k'>Situatie</b>" + d.s }));
        if (d.o2) area.appendChild(el("pre", { text: d.o2 }));
        area.appendChild(el("p", { html: "<b>" + d.q + "</b>" }));
        var stop2 = timer(area, 30, function () { bs.forEach(function (x) { x.disabled = true; if (+x.dataset.i === d.a) x.classList.add("ok"); }); res(false, "De tijd was om. " + d.e); });
        var res = function (ok, e) { var left = stop2(); if (ok) good++; scoreOk(o, area, ok, ok ? left * 2 : 0); area.appendChild(fb(ok, ok ? "Juist" : "Niet juist", e)); if (!ok) miss.push(d.s + " <b>" + d.q + "</b> → " + d.o[d.a] + "<br>" + d.e); nextBtn(area, o, "straat", "Straatwerk", function () { return good; }, miss, ctl); };
        var bs = mcq(area, d, res);
      }
    }
    show();
  }

  /* ---------- Ronde 2: Kabelkast ---------- */
  function cabinet(onPick, chosen, correct) {
    var s = svg("svg", { viewBox: "0 0 380 250", role: "img", "aria-label": "Laptop met virtuele switches" });
    s.appendChild(svg("rect", { x: 10, y: 58, width: 290, height: 182, rx: 14, fill: "#f4f4f4", stroke: "#333", "stroke-width": 2 }));
    s.appendChild(svg("text", { x: 22, y: 233, "font-size": 11, "font-weight": 700, fill: "#555", text: "je laptop · VMware Workstation" }));
    s.appendChild(svg("rect", { x: 120, y: 4, width: 90, height: 40, rx: 8, fill: "#000" }));
    s.appendChild(svg("text", { x: 165, y: 29, "text-anchor": "middle", "font-size": 13, fill: "#fff", "font-weight": 700, text: "🖥️ VM" }));
    s.appendChild(svg("ellipse", { cx: 345, cy: 110, rx: 32, ry: 22, fill: "#e3eef6", stroke: "#14799B" }));
    s.appendChild(svg("text", { x: 345, y: 106, "text-anchor": "middle", "font-size": 10, "font-weight": 700, text: "echt LAN" }));
    s.appendChild(svg("text", { x: 345, y: 119, "text-anchor": "middle", "font-size": 10, "font-weight": 700, text: "+ internet" }));
    var pos = { h: [22, 88], h2: [22, 150], b: [160, 88], n: [160, 150] };
    D.sockets.forEach(function (k) {
      var p = pos[k.id];
      var g = svg("g", { class: "sock", tabindex: 0, role: "button", "aria-label": k.n + " " + k.v });
      g.appendChild(svg("rect", { x: p[0], y: p[1], width: 128, height: 50, rx: 8, fill: "#fff", stroke: k.c, "stroke-width": chosen === k.id ? 4 : 2 }));
      g.appendChild(svg("rect", { x: p[0], y: p[1], width: 10, height: 50, rx: 3, fill: k.c }));
      g.appendChild(svg("text", { x: p[0] + 18, y: p[1] + 20, "font-size": 13, "font-weight": 800, text: k.n }));
      g.appendChild(svg("text", { x: p[0] + 18, y: p[1] + 38, "font-size": 11.5, "font-family": "Consolas,monospace", text: k.v }));
      if (onPick) { g.addEventListener("click", function () { onPick(k.id); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(k.id); } }); }
      s.appendChild(g);
    });
    s.appendChild(svg("line", { x1: 288, y1: 113, x2: 313, y2: 110, stroke: "#14799B", "stroke-width": 3 }));
    s.appendChild(svg("path", { d: "M288 175 C 310 175, 330 160, 342 132", fill: "none", stroke: "#919E2C", "stroke-width": 3, "stroke-dasharray": "5 3" }));
    s.appendChild(svg("text", { x: 160, y: 214, "font-size": 10, fill: "#6f7a1c", "font-weight": 700, text: "via NAT-router naar buiten" }));
    s.appendChild(svg("text", { x: 22, y: 214, "font-size": 10, fill: "#7C5EAC", "font-weight": 700, text: "geen weg naar buiten" }));
    if (chosen) {
      var p = pos[chosen];
      var col = chosen === correct ? "#2f7d32" : "#A6090F";
      s.appendChild(svg("path", { d: "M165 44 C 165 70, " + (p[0] + 64) + " 70, " + (p[0] + 64) + " " + p[1], fill: "none", stroke: col, "stroke-width": 5, "stroke-linecap": "round" }));
      if (correct && chosen !== correct) { var q = pos[correct]; s.appendChild(svg("path", { d: "M165 44 C 165 70, " + (q[0] + 64) + " 70, " + (q[0] + 64) + " " + q[1], fill: "none", stroke: "#2f7d32", "stroke-width": 3, "stroke-dasharray": "6 4" })); }
    }
    return el("div", { class: "svgbox" }, [s]);
  }
  function playKabel(started) {
    clear(); crumb.textContent = "Training 2 · Kabelkast";
    var w = wrap();
    if (!started) return intro(w, "🔌", "Kabelkast", [
      "VMware maakt virtuele switches (VMnets). De <b>netwerkmodus</b> bepaalt in welke switch de kabel van je VM zit, niet welk IP-adres hij krijgt.",
      "Lees de opdracht en <b>tik op de juiste switch</b> in de kabelkast. Tussendoor: vragen over adressen per VMnet en de HOGENT-afspraken.",
      "Bridged = VMnet0 (echt netwerk) · NAT = VMnet8 (192.168.125.0/24) · Host-only = VMnet1 (192.168.100.0/24), VMnet2 (172.16.0.0/16)."
    ], function () { playKabel(true); }, store("best.kabel"));
    var deck = shuffle(D.plugs).slice(0, 8).map(function (d) { return { k: "plug", d: d }; }).concat(shuffle(D.vmq).slice(0, 4).map(function (d) { return { k: "q", d: d }; }));
    deck = shuffle(deck);
    var o = { label: "Opdracht", i: 0, n: deck.length, pts: 0, combo: 1 }, good = 0, miss = [];
    w.appendChild(hud(o));
    var area = el("div"); w.appendChild(area);
    var ctl = { show: show, restart: function () { playKabel(true); } };
    function show() {
      area.innerHTML = ""; o.draw();
      var c = deck[o.i];
      area.appendChild(el("div", { class: "situ pop", html: "<b class='k'>" + (c.k === "plug" ? "Opdracht" : "Situatie") + "</b>" + c.d.s }));
      if (c.k === "plug") {
        var done = false;
        var cab = cabinet(function (id) {
          if (done) return; done = true;
          var ok = id === c.d.a; if (ok) good++;
          var nc = cabinet(null, id, c.d.a); area.replaceChild(nc, cab);
          var sk = D.sockets.filter(function (x) { return x.id === c.d.a; })[0];
          scoreOk(o, area, ok);
          area.appendChild(fb(ok, ok ? "Kabel zit goed" : "Verkeerde switch: juist was " + sk.n + " (" + sk.v + ")", c.d.e));
          if (!ok) miss.push(c.d.s + " → <b>" + sk.n + " (" + sk.v + ")</b><br>" + c.d.e);
          nextBtn(area, o, "kabel", "Kabelkast", function () { return good; }, miss, ctl);
        });
        area.appendChild(cab);
        area.appendChild(el("p", { class: "muted small", text: "Tik op een virtuele switch om de kabel van de VM in te steken." }));
      } else {
        area.appendChild(el("p", { html: "<b>" + c.d.q + "</b>" }));
        mcq(area, c.d, function (ok, e) { if (ok) good++; scoreOk(o, area, ok); area.appendChild(fb(ok, ok ? "Juist" : "Niet juist", e)); if (!ok) miss.push(c.d.s + " <b>" + c.d.q + "</b> → " + c.d.o[c.d.a] + "<br>" + c.d.e); nextBtn(area, o, "kabel", "Kabelkast", function () { return good; }, miss, ctl); });
      }
    }
    show();
  }

  /* ---------- Ronde 3: Twee sloten ---------- */
  var LV = ["niets", "lezen", "wijzigen"];
  var SHL = { "Read": 1, "Change": 2, "Full Control": 2 };
  var NTL = { "Read": 1, "Read & execute": 1, "Modify": 2, "Full control": 2 };
  function genSlot() {
    var name = pick(D.names), share = pick(D.shares);
    var gs = shuffle(D.groups);
    var ug = name === "remotehelp" ? ["RemoteControl"] : gs.slice(0, 1 + rnd(2));
    var others = D.groups.filter(function (g) { return ug.indexOf(g) < 0; });
    var sh = [];
    if (Math.random() < 0.75) sh.push({ w: "Everyone", l: pick(["Read", "Change", "Full Control"]) });
    else sh.push({ w: Math.random() < 0.6 ? pick(ug) : pick(others), l: pick(["Read", "Change", "Full Control"]) });
    var nt = [{ w: "Administrators", l: "Full control" }];
    var r = Math.random();
    if (r < 0.75) nt.push({ w: pick(ug), l: pick(["Read", "Read & execute", "Modify", "Full control"]) });
    if (r > 0.45) nt.push({ w: pick(others), l: pick(["Read", "Modify"]) });
    if (Math.random() < 0.25) nt.push({ w: "Users", l: pick(["Read", "Read & execute"]) });
    var mem = ug.concat(["Users", "Everyone"]);
    var s = 0, n = 0, sw = [], nw = [];
    sh.forEach(function (e) { if (mem.indexOf(e.w) >= 0) { s = Math.max(s, SHL[e.l]); sw.push(e.w + ": " + e.l); } });
    nt.forEach(function (e) { if (mem.indexOf(e.w) >= 0) { n = Math.max(n, NTL[e.l]); nw.push(e.w + ": " + e.l); } });
    return { name: name, share: share, ug: ug, sh: sh, nt: nt, net: Math.min(s, n), loc: n, s: s, n: n, sw: sw, nw: nw };
  }
  function locks(v) {
    var s = svg("svg", { viewBox: "0 0 420 170", role: "img", "aria-label": "Twee sloten: share en NTFS" });
    function box(x, y, w, h, fill, t1, t2) {
      s.appendChild(svg("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill, stroke: "#333", "stroke-width": 1.5 }));
      s.appendChild(svg("text", { x: x + w / 2, y: y + 20, "text-anchor": "middle", "font-size": 12, "font-weight": 800, text: t1 }));
      if (t2) t2.forEach(function (t, i) { s.appendChild(svg("text", { x: x + w / 2, y: y + 36 + i * 13, "text-anchor": "middle", "font-size": 9.5, "font-family": "Consolas,monospace", text: t })); });
    }
    box(2, 18, 72, 50, "#fff", "🐧 Linux", ["via netwerk"]);
    box(88, 6, 136, 74, "#e3eef6", "🔒 Share \\\\" + v.share, v.sh.map(function (e) { return e.w + ": " + e.l; }).slice(0, 3));
    box(238, 6, 180, 112, "#f3ead7", "🔒 NTFS", v.nt.map(function (e) { return e.w + ": " + e.l; }).slice(0, 5));
    box(2, 100, 72, 50, "#fff", "🧑 lokaal", ["aangemeld"]);
    s.appendChild(svg("line", { x1: 74, y1: 43, x2: 88, y2: 43, stroke: "#333", "stroke-width": 3 }));
    s.appendChild(svg("line", { x1: 224, y1: 43, x2: 238, y2: 43, stroke: "#333", "stroke-width": 3 }));
    s.appendChild(svg("path", { d: "M74 125 L 228 125 L 238 105", fill: "none", stroke: "#919E2C", "stroke-width": 3, "stroke-dasharray": "6 4" }));
    s.appendChild(svg("text", { x: 120, y: 142, "font-size": 10, fill: "#6f7a1c", "font-weight": 700, text: "lokaal: alleen NTFS" }));
    s.appendChild(svg("text", { x: 328, y: 150, "text-anchor": "middle", "font-size": 12, "font-weight": 700, text: "📁 map " + v.share }));
    return el("div", { class: "svgbox" }, [s]);
  }
  function playSlot(started) {
    clear(); crumb.textContent = "Training 3 · Twee sloten";
    var w = wrap();
    if (!started) return intro(w, "🔐", "Twee sloten", [
      "Wie via het netwerk een gedeelde map opent, moet door <b>twee sloten</b>: eerst de share-machtiging, dan de NTFS-machtiging. Daarvan wint het <b>strengste</b>. Wie lokaal aangemeld is, passeert alleen het NTFS-slot.",
      "Per situatie kies je wat de gebruiker mag <b>via het netwerk</b> en wat <b>lokaal aangemeld</b>: niets, lezen of wijzigen. Allebei juist = punten.",
      "Binnen één slot tellen de rechten van al je groepen op. Iedereen zit in <i>Everyone</i> en <i>Users</i>."
    ], function () { playSlot(true); }, store("best.slot"));
    var o = { label: "Situatie", i: 0, n: 10, pts: 0, combo: 1 }, good = 0, miss = [];
    w.appendChild(hud(o));
    var area = el("div"); w.appendChild(area);
    var ctl = { show: show, restart: function () { playSlot(true); } };
    function show() {
      area.innerHTML = ""; o.draw();
      var v = genSlot(), pickN = null, pickL = null;
      area.appendChild(el("div", { class: "situ pop", html: "<b class='k'>Situatie</b><b>" + v.name + "</b> zit in de groep" + (v.ug.length > 1 ? "en " : " ") + "<b>" + v.ug.join("</b> en <b>") + "</b> (en zoals iedereen in Users en Everyone) en opent de map <b>" + v.share + "</b>." }));
      area.appendChild(locks(v));
      var tbl = el("div", { class: "card small" }, [el("div", { class: "kv", html: "<b>Share-machtigingen</b><span>" + v.sh.map(function (e) { return e.w + ": " + e.l; }).join(" · ") + "</span><b>NTFS-machtigingen</b><span>" + v.nt.map(function (e) { return e.w + ": " + e.l; }).join(" · ") + "</span>" })]);
      area.appendChild(tbl);
      function row(label, cb) {
        var bs = LV.map(function (t, i) { var b = el("button", { class: "btn sec inl", text: t, onclick: function () { bs.forEach(function (x) { x.classList.remove("olive"); x.classList.add("sec"); }); b.classList.remove("sec"); b.classList.add("olive"); cb(i); check.disabled = pickN === null || pickL === null; } }); return b; });
        area.appendChild(el("p", { html: "<b>" + label + "</b>", style: "margin-top:10px" }));
        area.appendChild(el("div", { class: "sel3" }, bs));
        return bs;
      }
      var bN = row("🐧 Via het netwerk mag " + v.name + " …", function (i) { pickN = i; });
      var bL = row("🧑 Lokaal aangemeld op de server mag " + v.name + " …", function (i) { pickL = i; });
      var check = el("button", { class: "btn mt", text: "Controleer", disabled: true });
      area.appendChild(check);
      var stop = timer(area, 45, function () { pickN = pickN === null ? -1 : pickN; pickL = pickL === null ? -1 : pickL; go(); });
      check.addEventListener("click", go);
      function go() {
        var left = stop(); check.disabled = true; bN.concat(bL).forEach(function (b) { b.disabled = true; });
        var ok = pickN === v.net && pickL === v.loc; if (ok) good++;
        var e = "Share-slot: " + (v.sw.length ? v.sw.join(", ") : "<b>geen regel voor " + v.name + "</b>") + " → " + LV[v.s] + ". NTFS-slot: " + (v.nw.length ? v.nw.join(", ") : "<b>geen regel voor " + v.name + "</b>") + " → " + LV[v.n] + ".<br>Via het netwerk: het strengste van beide = <b>" + LV[v.net] + "</b>. Lokaal: alleen NTFS = <b>" + LV[v.loc] + "</b>.";
        scoreOk(o, area, ok, ok ? left * 2 : 0);
        area.appendChild(fb(ok, ok ? "Beide sloten juist" : "Niet juist", e));
        if (!ok) miss.push("<b>" + v.name + "</b> (" + v.ug.join(", ") + ") · share " + v.sh.map(function (x) { return x.w + ": " + x.l; }).join(", ") + " · NTFS " + v.nt.map(function (x) { return x.w + ": " + x.l; }).join(", ") + "<br>" + e);
        nextBtn(area, o, "slot", "Twee sloten", function () { return good; }, miss, ctl);
      }
    }
    show();
  }

  /* ---------- Ronde 4: Storingsdienst ---------- */
  function state(f) {
    var st = { winNet: "VMnet1", winConn: true, winIP: "192.168.100.11", winDhcp: false, profile: "Private", fps: true, server: "Running", share: "Change", member: true, pw: true, cifs: true, path: "ok" };
    ({ vmnet: function () { st.winNet = "VMnet2"; }, conn: function () { st.winConn = false; }, apipa: function () { st.winDhcp = true; }, net: function () { st.winIP = "192.168.10.11"; },
       "public": function () { st.profile = "Public"; }, rules: function () { st.fps = false; }, server: function () { st.server = "Stopped"; }, pw: function () { st.pw = false; },
       share: function () { st.share = "Read"; }, ntfs: function () { st.member = false; }, cifs: function () { st.cifs = false; }, slash: function () { st.path = "slash"; }, typo: function () { st.path = "typo"; } })[f.id]();
    return st;
  }
  function reach(st) { return st.winNet === "VMnet1" && st.winConn && !st.winDhcp && st.winIP.indexOf("192.168.100.") === 0; }
  function fwOpen(st) { return st.profile === "Private" && st.fps; }
  function wip(st) { return st.winDhcp ? "169.254.77.12" : st.winIP; }
  function rep(s, n) { var a = []; for (var i = 0; i < n; i++) a.push(s.replace("#", i + 1)); return a.join("\n"); }
  function smbL(st) {
    var c = "$ smbclient -L //192.168.100.11 -U remotehelp\n";
    if (!reach(st)) return c + "do_connect: Connection to 192.168.100.11 failed (Error NT_STATUS_HOST_UNREACHABLE)";
    if (!fwOpen(st)) return c + "do_connect: Connection to 192.168.100.11 failed (Error NT_STATUS_IO_TIMEOUT)";
    if (st.server !== "Running") return c + "do_connect: Connection to 192.168.100.11 failed (Error NT_STATUS_CONNECTION_REFUSED)";
    c += "Password for [WORKGROUP\\remotehelp]:\n";
    if (!st.pw) return c + "session setup failed: NT_STATUS_LOGON_FAILURE";
    return c + "\n\tSharename       Type      Comment\n\t---------       ----      -------\n\tADMIN$          Disk      Remote Admin\n\tC$              Disk      Default share\n\tIPC$            IPC       Remote IPC\n\tPubliek         Disk\n\tRemote          Disk\nSMB1 disabled -- no workgroup available";
  }
  function mountOut(st) {
    var c = "$ sudo mount -t cifs //192.168.100.11/Remote /mnt/remote -o username=remotehelp,uid=$(id -u),gid=$(id -g)\n";
    if (!st.cifs) return c + "mount: /mnt/remote: bad option; for several filesystems (e.g. nfs, cifs) you might need a /sbin/mount.<type> helper program.";
    c += "Password for remotehelp@//192.168.100.11/Remote:\n";
    if (!reach(st)) return c + "mount error(113): could not connect to 192.168.100.11 (No route to host)";
    if (!fwOpen(st)) return c + "mount error(110): could not connect to 192.168.100.11 (Connection timed out)";
    if (st.server !== "Running") return c + "mount error(111): could not connect to 192.168.100.11 (Connection refused)";
    if (!st.pw) return c + "mount error(13): Permission denied\nRefer to the mount.cifs(8) manual page (e.g. man mount.cifs)";
    if (!st.member) return c + "$ ls /mnt/remote\nls: cannot open directory '/mnt/remote': Permission denied\n$ echo 'test' > /mnt/remote/test.txt\nbash: /mnt/remote/test.txt: Permission denied";
    if (st.share === "Read") return c + "$ ls /mnt/remote\nremotehelp.txt\n$ echo 'test' > /mnt/remote/test.txt\nbash: /mnt/remote/test.txt: Permission denied";
    return c + "$ ls /mnt/remote\nremotehelp.txt\n$ echo 'test' > /mnt/remote/test.txt\n$ ls -l /mnt/remote\n-rwxr-xr-x 1 student student 18 Dec 14 10:12 remotehelp.txt\n-rwxr-xr-x 1 student student  5 Dec 14 10:14 test.txt";
  }
  var CMDS = [
    { id: "user", t: "0 · Symptoom: vraag het commando", c: "exact commando + foutmelding van remotehelp", cost: 1, zero: 1, out: function (st) {
      if (st.path === "slash") return "$ smbclient \\\\192.168.100.11\\Remote -U remotehelp\n\\192.168.100.11Remote: Not enough '\\' characters in service";
      if (st.path === "typo") return "$ smbclient //192.168.100.11/Remot -U remotehelp\nPassword for [WORKGROUP\\remotehelp]:\ntree connect failed: NT_STATUS_BAD_NETWORK_NAME";
      return mountOut(st); } },
    { id: "vm", t: "VM-instellingen bekijken", c: "Settings › Network Adapter (beide VM's)", cost: 2, out: function (st) { return "W11_64   Network Adapter: Custom (" + st.winNet + ")   Connected: " + (st.winConn ? "ja" : "NEE") + "\nLinux    Network Adapter: Custom (VMnet1)   Connected: ja"; } },
    { id: "ipc", t: "Adres Windows", c: "ipconfig", cost: 1, out: function (st) {
      var c = "PS C:\\> ipconfig\n\nEthernet adapter Ethernet0:\n\n";
      if (!st.winConn) return c + "   Media State . . . . . . . . . . . : Media disconnected\n   Connection-specific DNS Suffix  . :";
      if (st.winDhcp) return c + "   Connection-specific DNS Suffix  . :\n   Autoconfiguration IPv4 Address. . : 169.254.77.12\n   Subnet Mask . . . . . . . . . . . : 255.255.0.0\n   Default Gateway . . . . . . . . . :";
      return c + "   Connection-specific DNS Suffix  . :\n   IPv4 Address. . . . . . . . . . . : " + st.winIP + "\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . :"; } },
    { id: "ipa", t: "Adres Linux", c: "ip a", cost: 1, out: function () { return "$ ip a\n1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 …\n    inet 127.0.0.1/8 scope host lo\n2: ens33: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 …\n    link/ether 00:0c:29:5e:21:a4 brd ff:ff:ff:ff:ff:ff\n    inet 192.168.100.10/24 brd 192.168.100.255 scope global noprefixroute ens33"; } },
    { id: "pwl", t: "Ping Windows → Linux", c: "ping 192.168.100.10", cost: 1, out: function (st) {
      var c = "PS C:\\> ping 192.168.100.10\n\nPinging 192.168.100.10 with 32 bytes of data:\n";
      if (!st.winConn) return c + rep("PING: transmit failed. General failure.", 4) + "\n\nPing statistics for 192.168.100.10:\n    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss),";
      if (!reach(st)) return c + rep("Reply from " + wip(st) + ": Destination host unreachable.", 4) + "\n\nPing statistics for 192.168.100.10:\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),";
      return c + rep("Reply from 192.168.100.10: bytes=32 time<1ms TTL=64", 4) + "\n\nPing statistics for 192.168.100.10:\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),"; } },
    { id: "plw", t: "Ping Linux → Windows", c: "ping -c 4 192.168.100.11", cost: 1, out: function (st) {
      var c = "$ ping -c 4 192.168.100.11\nPING 192.168.100.11 (192.168.100.11) 56(84) bytes of data.\n";
      if (!reach(st)) return c + rep("From 192.168.100.10 icmp_seq=# Destination Host Unreachable", 3) + "\n\n--- 192.168.100.11 ping statistics ---\n4 packets transmitted, 0 received, +3 errors, 100% packet loss, time 3052ms";
      if (!fwOpen(st)) return c + "\n--- 192.168.100.11 ping statistics ---\n4 packets transmitted, 0 received, 100% packet loss, time 3071ms";
      return c + rep("64 bytes from 192.168.100.11: icmp_seq=# ttl=128 time=0.48 ms", 4) + "\n\n--- 192.168.100.11 ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss, time 3005ms"; } },
    { id: "prof", t: "Netwerkprofiel Windows", c: "Get-NetConnectionProfile", cost: 1, out: function (st) {
      if (!st.winConn) return "PS C:\\> Get-NetConnectionProfile\nGet-NetConnectionProfile : No MSFT_NetConnectionProfile objects found";
      return "PS C:\\> Get-NetConnectionProfile\n\nName             : Unidentified network\nInterfaceAlias   : Ethernet0\nNetworkCategory  : " + st.profile + "\nIPv4Connectivity : LocalNetwork\nIPv6Connectivity : NoTraffic"; } },
    { id: "rule", t: "Firewallregels bestandsdeling", c: "Get-NetFirewallRule -DisplayGroup 'File and Printer Sharing'", cost: 2, out: function (st) {
      var p = st.fps ? "   True" : "  False";
      return "PS C:\\> Get-NetFirewallRule -DisplayGroup 'File and Printer Sharing' | Format-Table DisplayName, Profile, Enabled\n\nDisplayName                                          Profile Enabled\n-----------                                          ------- -------\nFile and Printer Sharing (Echo Request - ICMPv4-In)  Private" + p + "\nFile and Printer Sharing (SMB-In)                    Private" + p + "\nFile and Printer Sharing (Echo Request - ICMPv4-In)  Public    False\nFile and Printer Sharing (SMB-In)                    Public    False"; } },
    { id: "svc", t: "Service Server", c: "Get-Service LanmanServer", cost: 1, out: function (st) { return "PS C:\\> Get-Service LanmanServer\n\nStatus   Name               DisplayName\n------   ----               -----------\n" + (st.server === "Running" ? "Running " : "Stopped ") + " LanmanServer       Server"; } },
    { id: "smbl", t: "Shares opvragen vanaf Linux", c: "smbclient -L //192.168.100.11 -U remotehelp", cost: 2, out: smbL },
    { id: "mnt", t: "Remote koppelen en schrijven", c: "sudo mount -t cifs … ; echo > test.txt", cost: 3, out: mountOut },
    { id: "sacc", t: "Share-machtigingen Remote", c: "Get-SmbShareAccess -Name Remote", cost: 1, out: function (st) { return "PS C:\\> Get-SmbShareAccess -Name Remote\n\nName   ScopeName AccountName AccessControlType AccessRight\n----   --------- ----------- ----------------- -----------\nRemote *         Everyone    Allow             " + st.share; } },
    { id: "icacls", t: "NTFS-machtigingen Remote", c: "icacls C:\\Bedrijfsdata\\Remote", cost: 1, out: function () { return "PS C:\\> icacls C:\\Bedrijfsdata\\Remote\nC:\\Bedrijfsdata\\Remote BUILTIN\\Administrators:(I)(OI)(CI)(F)\n                       NT AUTHORITY\\SYSTEM:(I)(OI)(CI)(F)\n                       PC01\\RemoteControl:(OI)(CI)(M)\n\nSuccessfully processed 1 files; Failed processing 0 files"; } },
    { id: "grp", t: "Leden van RemoteControl", c: "Get-LocalGroupMember RemoteControl", cost: 1, out: function (st) { return "PS C:\\> Get-LocalGroupMember -Group 'RemoteControl'\n" + (st.member ? "\nObjectClass Name             PrincipalSource\n----------- ----             ---------------\nUser        PC01\\remotehelp  Local" : "\nPS C:\\>"); } }
  ];
  var HINT = {
    laag: "De pakketten raken niet eens tot bij de dienst op Windows. Begin onderaan de ladder: trede 1 (kabel) en 2 (adres), en bewijs het met ping (trede 3).",
    fw: "Een time-out: Windows is er wel, maar antwoordt niet. Dat ruikt naar trede 4. Vergelijk ping in beide richtingen.",
    dienst: "Connection refused: de host antwoordt, maar er luistert niets op SMB. Kijk naar trede 5.",
    rechten: "De server antwoordt en weigert je: dat is trede 6. Welk slot is het: aanmelding, share of NTFS?",
    client: "De fout ontstaat aan de kant van Linux of in het commando zelf: trede 7. Vergelijk het commando letter voor letter met het labo."
  };
  var HINTOF = { vmnet: "laag", conn: "laag", apipa: "laag", net: "laag", "public": "fw", rules: "fw", server: "dienst", pw: "rechten", share: "rechten", ntfs: "rechten", cifs: "client", slash: "client", typo: "client" };
  function playStoring(started) {
    clear(); crumb.textContent = "Eindbaas · Storingsdienst";
    var w = wrap();
    if (!started) return intro(w, "🚨", "Storingsdienst", [
      "De telefoon gaat. <b>remotehelp</b> werkt op de Linux-werkpost en wil in de share <b>Remote</b> op W11_64. Telkens is er <b>één</b> ding stuk.",
      "Begin zoals in het echt bij <b>trede 0: het symptoom</b>. Vraag remotehelp het exacte commando en de foutmelding (1 min, +50 bonus als je daarmee start). Dat toont wat er misgaat, niet waarom. Onderzoek daarna met commando's: elk commando kost <b>minuten</b> van je budget (20 min per storing). Vast? Een hint koppelt de foutmelding aan een trede (2 min). Stel daarna je <b>diagnose</b>: op welke trede van de diagnoseladder zit het probleem, en wat is de oplossing? Een foute diagnose kost 4 minuten.",
      "Punten = 100 + 10 per minuut die je overhoudt. Werk van onder naar boven: kabel, adres, bereikbaar, firewall, dienst, rechten, client."
    ], function () { playStoring(true); }, store("best.storing"));
    var list = shuffle(D.faults).slice(0, 5);
    var o = { label: "Storing", i: 0, n: list.length, pts: 0, combo: 1 }, solved = 0, miss = [];
    w.appendChild(hud(o));
    var area = el("div"); w.appendChild(area);
    function show() {
      area.innerHTML = ""; o.draw();
      var f = list[o.i], st = state(f), mins = 20, used = {}, over = false;
      area.appendChild(el("div", { class: "bubble pop" }, [el("div", { class: "who", text: "☎️ remotehelp · Linux-werkpost" }), el("div", { text: f.m })]));
      var clock = el("div", { class: "hud", style: "background:#A6090F" }); area.appendChild(clock);
      function drawClock() { clock.innerHTML = ""; clock.appendChild(el("span", { text: "⏱️ Budget" })); clock.appendChild(el("span", { class: "sp" })); clock.appendChild(el("span", { class: "pts", text: Math.max(0, mins) + " min" })); }
      drawClock();
      var lad = el("details", { class: "card" }, [el("summary", { html: "<b>🪜 Diagnoseladder</b> <span class='muted small'>(tik om te openen)</span>" }), el("div", { class: "ladder mt" }, [el("div", { style: "border-left-color:#000", html: "<b>0</b>" + D.ladder0[0] + " · <span class='muted small'>" + D.ladder0[1] + "</span>" })].concat(D.ladder.map(function (l, i) { return el("div", { html: "<b>" + (i + 1) + "</b>" + l[0] + " · <span class='muted small'>" + l[1] + "</span>" }); })))]);
      area.appendChild(lad);
      area.appendChild(el("h2", { text: "Onderzoek" }));
      var cmds = el("div", { class: "cmds" });
      var term = el("div", { class: "term", "aria-live": "polite", text: "Kies een commando om het uit te voeren. Tip: begin bij trede 0, het symptoom." });
      var hintB = el("button", { class: "cmd", style: "border-color:#919E2C", onclick: function () {
        if (over) return;
        if (!used.hint) { mins -= 2; used.hint = 1; hintB.classList.add("used"); drawClock(); }
        term.textContent = "💡 Hint\n" + HINT[HINTOF[f.id]].replace(/(.{1,70})(\s|$)/g, "$1\n");
        term.scrollIntoView({ behavior: "smooth", block: "nearest" });
        if (mins <= 0) lose();
      } }, [el("span", { class: "cost", text: "2 min" }), el("b", { text: "💡 Hint: welke trede?" }), el("span", { class: "c", text: "koppelt de foutmelding aan de ladder" })]);
      var firstZero = null;
      CMDS.forEach(function (c) {
        var b = el("button", { class: "cmd", onclick: function () {
          if (over) return;
          if (firstZero === null) firstZero = !!c.zero;
          if (!used[c.id]) { mins -= c.cost; used[c.id] = 1; b.classList.add("used"); drawClock(); }
          term.textContent = c.out(st).replace(/\t/g, "    ");
          term.scrollIntoView({ behavior: "smooth", block: "nearest" });
          if (mins <= 0) lose();
        } }, [el("span", { class: "cost", text: c.cost + " min" }), el("b", { text: c.t }), el("span", { class: "c", text: c.c })]);
        if (c.zero) b.style.borderColor = "#000";
        cmds.appendChild(b);
      });
      cmds.appendChild(hintB);
      area.appendChild(cmds); area.appendChild(term);
      area.appendChild(el("h2", { text: "Diagnose" }));
      var tr = null, fx = null;
      var trB = D.ladder.map(function (l, i) { var b = el("button", { class: "pill", text: (i + 1) + " " + l[0], onclick: function () { tr = i + 1; trB.forEach(function (x) { x.classList.remove("sel"); }); b.classList.add("sel"); sub.disabled = !(tr && fx); } }); return b; });
      area.appendChild(el("p", { html: "<b>Op welke trede zit het probleem?</b>" }));
      area.appendChild(el("div", { class: "sel3" }, trB));
      var pool = shuffle(D.faults.filter(function (x) { return x.id !== f.id && x.fix !== f.fix; })).slice(0, Math.random() < 0.5 ? 3 : 2).map(function (x) { return { t: x.fix }; });
      if (pool.length < 3) pool.push({ t: D.badFix.t, bad: 1 });
      var fixes = shuffle([{ t: f.fix, ok: 1 }].concat(pool));
      area.appendChild(el("p", { html: "<b>Wat los je op?</b>", style: "margin-top:12px" }));
      var fxB = fixes.map(function (x) { var b = el("button", { class: "opt", text: x.t, onclick: function () { fx = x; fxB.forEach(function (y) { y.classList.remove("ok"); y.style.borderColor = ""; }); b.style.borderColor = "#000"; sub.disabled = !(tr && fx); } }); return b; });
      area.appendChild(el("div", { class: "opts" }, fxB));
      var sub = el("button", { class: "btn olive mt", text: "Diagnose indienen", disabled: true });
      area.appendChild(sub);
      var fbBox = el("div"); area.appendChild(fbBox);
      sub.addEventListener("click", function () {
        if (over) return;
        var okT = tr === f.tr, okF = !!fx.ok;
        fbBox.innerHTML = "";
        if (okT && okF) {
          over = true; solved++;
          var bonus = firstZero ? 50 : 0;
          var gain = Math.round((100 + bonus + 10 * mins) * o.combo); o.pts += gain; floatText("+" + gain); o.combo = Math.min(o.combo + 1, 3); o.draw();
          fbBox.appendChild(fb(true, "Opgelost met nog " + mins + " min over" + (bonus ? " · +50 bonus: je begon bij het symptoom" : ""), f.e + (bonus ? "" : "<br><i>Tip: begin altijd met trede 0, het exacte commando en de foutmelding. Dat levert 50 bonuspunten op.</i>")));
          endBtns();
        } else {
          mins -= 4; drawClock(); o.combo = 1; o.draw();
          area.classList.add("shake"); setTimeout(function () { area.classList.remove("shake"); }, 400);
          var msg = (fx.bad ? D.badFix.e + " " : "") + (!okT && okF ? "De oplossing klopt, maar de trede niet. Welke laag faalt eerst?" : okT && !okF ? "Juiste trede, maar een andere oorzaak. Kijk nog eens naar de uitvoer." : "Trede en oplossing kloppen niet. Zoek eerst de laagste trede die faalt.");
          fbBox.appendChild(fb(false, "Niet opgelost: −4 min", msg));
          if (mins <= 0) lose();
        }
      });
      function lose() {
        if (over) return; over = true; o.combo = 1; o.draw();
        fbBox.innerHTML = "";
        fbBox.appendChild(fb(false, "Budget op: de storing blijft", "Trede " + f.tr + " (" + D.ladder[f.tr - 1][0] + "). Oplossing: " + f.fix + ". " + f.e));
        miss.push("☎️ " + f.m + "<br>Trede " + f.tr + ": " + f.fix + ". " + f.e);
        endBtns();
      }
      function endBtns() {
        sub.disabled = true;
        fbBox.appendChild(el("button", { class: "btn mt", onclick: function () { o.i++; if (o.i < o.n) show(); else finish("storing", "Storingsdienst", o.pts, Math.min(1, o.pts / (o.n * 220)), miss, function () { playStoring(true); }); } }, [o.i + 1 < o.n ? "Volgende storing" : "Einde dienst"]));
      }
    }
    show();
  }

  /* ---------- router ---------- */
  function route() {
    var sh = document.querySelector(".sheet"); if (sh) sh.remove();
    var h = location.hash.replace(/^#\/?/, "");
    var m = h.match(/^ronde\/(\d)$/);
    if (m && ROUNDS[+m[1] - 1]) return ROUNDS[+m[1] - 1].f(false);
    home();
  }
  window.addEventListener("hashchange", route);
  route();
})();
