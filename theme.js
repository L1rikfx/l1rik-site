/* L1rik day / night theme (NEXT DU, 2026-12-10).
 * CONTENTS: 1 settings · 2 colour maths · 3 stylesheet pass · 4 element pass · 5 button · 5b language switch · 6 start
 * Each page keeps its own native colours. <script src="/theme.js" data-native="dark|light"> placed right
 * after the page styles. If the chosen theme differs from the page's native one, every colour in the
 * stylesheets, inline styles and SVG fill/stroke is mapped at load time (MutationObserver covers later
 * renders). Choice: localStorage "l1theme"; first visit = light (user 2026-12-11). Toggle = reload.
 * NEXT EA.6: data-native="vars" = page with its own [data-theme=dark] variables (no mapping); body[data-theme-menu] = page
 * draws the button itself (window.l1themeToggle / l1themeIcon / l1themeLabel). */
(function () {
  "use strict";
  /* 1 Settings */
  var me = document.currentScript, NATIVE = (me && me.getAttribute("data-native")) || "dark", KEY = "l1theme";
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var want = stored();
  if (want !== "light" && want !== "dark") want = "light";   // DU (user 2026-12-11): default light everywhere, dark only by the button
  document.documentElement.setAttribute("data-theme", want);
  // NEXT EH.4 / EH.5 / EH.7 (2026-12-14): keyboard focus ring, pressed / disabled look, no side scroll, balanced headings - every page
  (function () { var st = document.createElement("style"); st.setAttribute("data-l1base", "1");
    st.textContent = "header>.l1theme{margin-left:auto;margin-right:8px}html,body{overflow-x:clip}:focus-visible{outline:2px solid #8b6dff;outline-offset:2px}" +
      "button:active:not(:disabled),a.cta:active,.btn:active:not(:disabled){transform:translateY(1px)}" +
      "button:disabled,.btn:disabled,[aria-disabled=true]{opacity:.5;cursor:not-allowed;filter:saturate(.4)}" +
      "h1,h2,h3{text-wrap:balance;overflow-wrap:break-word}p,li{overflow-wrap:break-word}";
    (document.head || document.documentElement).appendChild(st); })();
  // NEXT EA.6 (user 2026-12-11): data-native="vars" = the page has its own hand-made dark set ([data-theme=dark] CSS variables),
  // so no automatic colour mapping at all (admin.html).
  var MODE = NATIVE === "vars" || want === NATIVE ? null : (want === "light" ? "toLight" : "toDark");
  // Hand-picked pairs for the main palettes (public dark site <-> admin light panel).
  var FIX = {
    toLight: { "070b1a": "f5f6fa", "06070d": "f5f6fa", "0e1530": "ffffff", "0a0c15": "ffffff", "232c52": "e1e3ee",
      "1c2131": "e1e3ee", "eef2ff": "141629", "f3f4f8": "141629", "8e9ac0": "5a5d78", "b3b8c8": "4a4d68",
      "7d8399": "6b6e8f", "7c5cff": "6d4aff", "7c5dff": "6d4aff", "a78bfa": "5b4bdb", "a48bff": "5b4bdb",
      "c4b5fd": "4c3bc4", "26d086": "0b7a45", "00d084": "0b7a45", "ff7a7a": "c23b22",
      "f5c66b": "8a5a00", "f5b942": "8a5a00", "f7931a": "a35400", "f59e0b": "9a5b00" },   // NEXT EH.1: day accents >= 4.5:1
    toDark: { "f5f6fa": "070b1a", "ffffff": "0e1530", "e1e3ee": "232c52", "141629": "eef2ff", "5a5d78": "8e9ac0",
      "0e8a4f": "26d086", "0b7a45": "26d086", "8a5a00": "f5c66b", "a35400": "f7931a", "9a5b00": "f59e0b", "c23b22": "ff7a7a", "9a5b00": "f0b14a", "6d4aff": "8b6dff", "14152b": "0a0f24",
      "eef0f6": "18203f", "d5d8e6": "2c365f" }
  };

  /* 2 Colour maths */
  var RX = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\([^)]*\)|\b(white|black)\b/g;
  function parse(c) {
    c = c.toLowerCase();
    if (c === "white") return [255, 255, 255, 1];
    if (c === "black") return [0, 0, 0, 1];
    if (c[0] === "#") {
      var h = c.slice(1);
      if (h.length < 6) h = h.split("").map(function (x) { return x + x; }).join("");
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16),
        h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
    }
    var n = c.replace(/rgba?\(|\)/g, "").split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    if (n.length < 3 || n.some(isNaN)) return null;
    return [n[0], n[1], n[2], n.length > 3 ? (n[3] > 1 ? n[3] / 100 : n[3]) : 1];
  }
  function hex6(r, g, b) { return [r, g, b].map(function (x) { return ("0" + Math.round(x).toString(16)).slice(-2); }).join(""); }
  function toHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) {
      s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6;
    }
    return [h, s, l];
  }
  function toRgb(h, s, l) {
    function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
    if (!s) return [l * 255, l * 255, l * 255];
    var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
  }
  function chroma(p) { return (Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2])) / 255; }   // greyness test (HSL saturation is unreliable near white)
  var memo = {}, done = {};   // done = colours this script produced (keeps the pass idempotent)
  function map(c, keepWhite, isText) {
    var k = c + (keepWhite ? "!" : "") + (isText ? "t" : "");
    if (memo[k]) return memo[k];
    var p = parse(c); if (!p) return c;
    var a = p[3], hx = hex6(p[0], p[1], p[2]), out;
    if (done[hx + "/" + (+a.toFixed(3))]) return c;
    if (keepWhite && hx === "ffffff") return c;
    if (isText) {   // text that is already light in a light page (or dark in a dark page) sits on its own surface: keep
      var t = toHsl(p[0], p[1], p[2]);
      if (chroma(p) < .12 && (MODE === "toDark" ? t[2] > .7 : t[2] < .3)) return c;
    }
    if (MODE === "toDark" && a < 1 && p[0] > 230 && p[1] > 230 && p[2] > 230) return c;   // light glass on a dark surface
    if (FIX[MODE][hx]) out = FIX[MODE][hx];
    else {
      var hsl = toHsl(p[0], p[1], p[2]), h = hsl[0], s = hsl[1], l = hsl[2], grey = chroma(p) < .12;
      if (MODE === "toLight") {
        if (grey) l = 1 - l * .92;
        else if (l < .3) { l = .93; s *= .6; }
        else if (l > .7) l = .42;
      } else {
        if (grey) { h = .64; s = .35; l = l > .5 ? .05 + (1 - l) * .9 : .92 - l * .5; }
        else if (l > .85) { l = .17; s *= .6; }
        else if (l < .58) l = .64;
      }
      var rgb = toRgb(h, s, l); out = hex6(rgb[0], rgb[1], rgb[2]);
    }
    var o = parseInt(out, 16), r = o >> 16, g = (o >> 8) & 255, b = o & 255;
    done[out + "/" + (+a.toFixed(3))] = 1;
    return (memo[k] = a < 1 ? "rgba(" + r + "," + g + "," + b + "," + (+a.toFixed(3)) + ")" : "#" + out);
  }
  function mapStr(v, keepWhite, isText) { return v.replace(RX, function (m) { return map(m, keepWhite, isText); }); }
  function saturatedBg(st) {
    var bg = st.getPropertyValue("background-color") || st.getPropertyValue("background");
    var vm = bg && bg.match(/var\((--[\w-]+)/);
    if (vm) bg = getComputedStyle(document.documentElement).getPropertyValue(vm[1]);
    var m = bg && bg.match(RX); if (!m) return false;
    var p = parse(m[0]); if (!p) return false;
    var hsl = toHsl(p[0], p[1], p[2]);
    return (hsl[1] > .4 && hsl[2] > .3 && hsl[2] < .72) || (MODE === "toDark" && hsl[2] < .25);   // coloured button, or a surface that is already dark
  }
  var SKIP = /shadow/;
  function mapDecl(st) {
    var keep = saturatedBg(st);   // white text on a coloured button stays white
    for (var i = 0; i < st.length; i++) {
      var pr = st[i]; if (SKIP.test(pr)) continue;
      var v = st.getPropertyValue(pr); if (!v || !RX.test(v)) { RX.lastIndex = 0; continue; }
      RX.lastIndex = 0;
      var nv = mapStr(v, keep && pr === "color", pr === "color");
      if (nv !== v) st.setProperty(pr, nv, st.getPropertyPriority(pr));
    }
  }

  /* 3 Stylesheet pass */
  function walk(rules) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.style) mapDecl(r.style);
      if (r.cssRules) walk(r.cssRules);
    }
  }
  function sheets() { for (var i = 0; i < document.styleSheets.length; i++) { var s = document.styleSheets[i]; if (s.__l1t) continue; try { walk(s.cssRules); s.__l1t = 1; } catch (e) {} } }

  /* 4 Element pass (inline styles, SVG attributes, later renders) */
  var ATTR = ["fill", "stroke", "stop-color", "color", "bgcolor"];
  function el(n) {
    if (n.nodeType !== 1) return;
    if (n.tagName === "STYLE") { sheets(); return; }
    var sa = n.getAttribute("style");
    if (sa) {
      mapDecl(n.style);
      sa = n.getAttribute("style");   // a shorthand with var() hides its colours from the CSSOM longhands: map the raw text
      if (sa && sa.indexOf("var(") >= 0) { var ns = mapStr(sa); RX.lastIndex = 0; if (ns !== sa) n.setAttribute("style", ns); }
    }
    for (var i = 0; i < ATTR.length; i++) { var v = n.getAttribute(ATTR[i]); if (v && v.indexOf("url(") < 0) { var nv = mapStr(v); if (nv !== v) n.setAttribute(ATTR[i], nv); } }
  }
  function tree(root) { el(root); var all = root.querySelectorAll ? root.querySelectorAll("*") : []; for (var i = 0; i < all.length; i++) el(all[i]); }

  /* 5 Button (NEXT DX, user 2026-12-11): label follows the page language; on phones it is a row in the
   * mobile menu (#mnav), on pages without that menu it sits in the header before the language switch. */
  var TXT = { en: ["Dark mode", "Light mode"], ru: ["Тёмная тема", "Светлая тема"], uz: ["Tungi ko'rinish", "Kunduzgi ko'rinish"] };
  function label() {
    var l = (document.documentElement.lang || "en").slice(0, 2), t = TXT[l] || TXT.en;
    return want === "dark" ? t[1] : t[0];
  }
  var ICON = { moon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;width:18px;height:18px;flex:none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="display:block;width:18px;height:18px;flex:none"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' };   // line icons (the moon emoji looked like a banana, user 2026-12-11)
  function button() {
    var icon = want === "dark" ? ICON.sun : ICON.moon;
    // NEXT EA.6: pages can draw the button themselves (admin header row); body[data-theme-menu] = no button from here
    window.l1themeWant = want; window.l1themeIcon = icon; window.l1themeLabel = label;
    window.l1themeToggle = function () { save(want === "dark" ? "light" : "dark"); location.reload(); };
    if (document.body && document.body.hasAttribute("data-theme-menu")) return;
    var narrow = window.innerWidth < 900 && !document.querySelector("[data-theme-btn]");
    var menu = narrow ? document.getElementById("mnav") : null;
    var b = document.createElement(menu ? "a" : "button");
    b.className = "l1theme";
    b.onclick = function (e) { e.preventDefault(); save(want === "dark" ? "light" : "dark"); location.reload(); };
    function relabel() {
      var t = label(); b.title = t; b.setAttribute("aria-label", t);
      if (menu) b.innerHTML = '<span style="display:inline-flex;align-items:center;gap:10px">' + icon + "<span></span></span>", b.querySelector("span span").textContent = t;
    }
    if (menu) {
      b.href = "#";
      var cta = menu.querySelector(".mcta");
      menu.insertBefore(b, cta || null);
    } else {
      b.type = "button"; b.innerHTML = icon;
      var st = "cursor:pointer;font-size:16px;line-height:1;border-radius:10px;width:38px;height:38px;flex:none;padding:0;" +
        "display:inline-flex;align-items:center;justify-content:center;border:1px solid " +
        (want === "dark" ? "#232c52;background:#0e1530;" : "#e1e3ee;background:#ffffff;") + (want === "dark" ? "color:#eef2ff;" : "color:#141629;");
      var spot = document.querySelector("[data-theme-btn]") || document.querySelector("header .lang") || document.querySelector("header");
      if (spot && spot.matches && spot.matches("[data-theme-btn]")) spot.appendChild(b);
      else if (spot && spot.classList.contains("lang")) spot.parentNode.insertBefore(b, spot);
      else if (spot) spot.appendChild(b);
      else { st += "position:fixed;left:12px;bottom:12px;z-index:9999;box-shadow:0 2px 10px rgba(0,0,0,.25)"; document.documentElement.appendChild(b); }
      b.setAttribute("style", st);
    }
    relabel();
    new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  /* 5b Language switch (NEXT DX, user 2026-12-11): the EN / RU buttons become one button that shows the
   * current language; a tap opens the list, picking a language closes it. Each page keeps its own
   * button handlers (set(lang)), this only shows / hides the buttons. */
  function langMenu() {
    var css = document.createElement("style");
    css.textContent = ".lang.l1dd{position:relative;display:inline-flex}" +
      ".lang.l1dd button:not(.on){display:none}" +
      ".lang.l1dd button.on::after{content:' \\25BE';font-size:11px}" +
      ".lang.l1dd.open{z-index:40}" +
      ".lang.l1dd.open button:not(.on){display:block;position:absolute;left:0;right:0;top:calc(100% + 4px);background:var(--card,#0e1530);color:var(--ink,#eef2ff);box-shadow:0 4px 14px rgba(0,0,0,.25)}" +
      ".lang.l1dd.open button:not(.on)~button:not(.on){top:calc(200% + 8px)}";
    document.head.appendChild(css);
    var groups = document.querySelectorAll(".lang");
    for (var i = 0; i < groups.length; i++) (function (g) {
      if (g.querySelectorAll("button").length < 2) return;
      g.classList.add("l1dd");
      g.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest("button") : null;
        if (!t) return;
        if (t.classList.contains("on") && !g.classList.contains("open")) { g.classList.add("open"); e.stopImmediatePropagation(); e.preventDefault(); return; }
        g.classList.remove("open");
      }, true);
      document.addEventListener("click", function (e) { if (!g.contains(e.target)) g.classList.remove("open"); });
    })(groups[i]);
  }

  /* 6 Start */
  if (MODE) {
    sheets();
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", map(meta.getAttribute("content")));
  }
  function ready() {
    // NEXT EH.3 (2026-12-14): token pages (data-native="vars") take the browser bar colour from tokens.css --theme-color
    if (NATIVE === "vars") { var tm = document.querySelector('meta[name="theme-color"]'), tc = getComputedStyle(document.documentElement).getPropertyValue("--theme-color").trim(); if (tm && tc) tm.setAttribute("content", tc); }
    if (MODE) {
      sheets(); tree(document.body);
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          if (m.type === "attributes") { if (!m.target.__l1busy) { m.target.__l1busy = 1; el(m.target); m.target.__l1busy = 0; } }
          else m.addedNodes.forEach(tree);
        });
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "fill", "stroke"] });
    }
    button(); langMenu();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
