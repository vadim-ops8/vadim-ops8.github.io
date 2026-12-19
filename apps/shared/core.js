/* Tiny shared framework for the demo apps.
   Hash router, EN/UK i18n, persistent state (localStorage), bottom sheets, toasts, icons
   and the desktop "device" stage. Every screen is a function that returns an HTML string;
   clicks are delegated through data-act / data-go / data-back attributes. */
(() => {
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.1.7 3.5 2.8 3.5 5.7"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    cup: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 2.5c-.6 1 .6 2 0 3M12 2.5c-.6 1 .6 2 0 3"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-6.1 7-11.5a7 7 0 0 0-14 0C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>', down: '<path d="m5 9 7 7 7-7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    heart: '<path d="M12 20s-7.5-4.6-9-9.3C1.9 7.3 4 4 7.3 4c2 0 3.6 1.1 4.7 2.7C13.1 5.1 14.7 4 16.7 4 20 4 22.1 7.3 21 10.7 19.5 15.4 12 20 12 20z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3 7.8 3.6C5.5 4.1 6.5 8 12 8zm0 0s1.5-5 4.2-4.4C18.5 4.1 17.5 8 12 8z"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    chart: '<path d="M5 20V11M11 20V4M17 20v-7M3 20h18"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M17 20h4M20 17v3"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    scooter: '<path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.3 3.5-9z"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    flame: '<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-3.3 2.3-5.3 3.6-7.4.3 1.6 1.2 2.7 2.4 3.3C11 6.8 12.6 4.2 15 3c-.4 2.9.8 4.6 2.2 6.4 1.1 1.4 1.8 3 1.8 5C19 18.2 15.9 21 12 21z"/>',
    utensils: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 1-3.5 3.6-3.5 7v3H17"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    snow: '<path d="M12 2v20M4 6.5l16 11M20 6.5l-16 11"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
    leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15zM5 19l7-7"/>',
    note: '<path d="M5 3h10l4 4v14H5z"/><path d="M9 12h6M9 16h4"/>',
    logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M9 18h6"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/>',
    nav: '<path d="M3 11 21 3l-8 18-2-8z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  };
  const icon = (n, s = 22, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;

  const CORE = {
    en: { back: "Back", total: "Total", cancel: "Cancel", close: "Close", done: "Done", today: "Today", tomorrow: "Tomorrow", min: "min", lang: "Language", resetDemo: "Reset demo data", resetDone: "Demo data reset", allApps: "All apps", demoNote: "Demo app — no real payments or bookings.", tryIt: "Try it right here — it works like a real app.", openPhone: "Scan or open on your phone for the full experience." },
    uk: { back: "Назад", total: "Разом", cancel: "Скасувати", close: "Закрити", done: "Готово", today: "Сьогодні", tomorrow: "Завтра", min: "хв", lang: "Мова", resetDemo: "Скинути демодані", resetDone: "Демодані скинуто", allApps: "Усі додатки", demoNote: "Демододаток — без реальних оплат і записів.", tryIt: "Спробуйте просто тут — працює як справжній додаток.", openPhone: "Відкрийте на телефоні для повного враження." },
  };

  const LANG_KEY = "demo_apps_lang";
  const embed = new URLSearchParams(location.search).has("embed");
  if (embed) document.documentElement.classList.add("embed");
  let C, root, lastHash = null, sheetFn = null, stack = [];
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const Core = window.Core = {
    icon, lang: read(LANG_KEY, "en"), state: null,
    t(k, vars) {
      let s = C.i18n[Core.lang]?.[k] ?? CORE[Core.lang]?.[k] ?? C.i18n.en?.[k] ?? CORE.en[k] ?? k;
      if (vars) for (const [a, b] of Object.entries(vars)) s = s.replaceAll("{" + a + "}", b);
      return s;
    },
    L: o => o == null ? "" : typeof o === "string" ? o : (o[Core.lang] ?? o.en),
    locale: () => Core.lang === "uk" ? "uk-UA" : "en-US",
    money(n) {
      const v = Math.round(n * 100) / 100, s = v % 1 ? v.toFixed(2) : String(v);
      return Core.lang === "uk" ? s.replace(".", ",") + " $" : "$" + s;
    },
    date: (d, o) => new Intl.DateTimeFormat(Core.locale(), o).format(new Date(d)),
    /* "14:30" → "2:30 PM" (EN) / "14:30" (UK) */
    hm(s) { const [h, m] = s.split(":").map(Number); return Core.lang === "uk" ? `${h}:${String(m).padStart(2, "0")}` : `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; },
    time: d => { d = new Date(d); return Core.hm(d.getHours() + ":" + d.getMinutes()); },
    ymd: d => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; },
    addDays: (d, n) => { d = new Date(d); d.setDate(d.getDate() + n); return d; },
    parseYmd: s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); },
    plural(n, forms) {
      const f = forms[Core.lang] || forms.en, r = new Intl.PluralRules(Core.locale()).select(n);
      return Core.lang === "uk" ? (r === "one" ? f[0] : r === "few" ? f[1] : f[2]) : (r === "one" ? f[0] : f[1]);
    },
    dayLabel(d) {
      const a = typeof d === "string" ? Core.parseYmd(d) : new Date(d); a.setHours(0, 0, 0, 0); const b = new Date(); b.setHours(0, 0, 0, 0);
      const diff = Math.round((a - b) / 864e5);
      return diff === 0 ? Core.t("today") : diff === 1 ? Core.t("tomorrow") : Core.date(a, { weekday: "short", day: "numeric", month: "short" });
    },
    esc: s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
    /* deterministic pseudo-random, so "busy" slots stay the same between renders */
    rand(seed) { let h = 2166136261; for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; },
    uid: () => Math.random().toString(36).slice(2, 8).toUpperCase(),

    save() { write("demo_" + C.id, Core.state); },
    set(fn) { fn(Core.state); Core.save(); Core.render(); },
    reset() { Core.state = structuredClone(C.state()); Core.save(); sheetFn = null; Core.toast(Core.t("resetDone")); Core.go(C.home); Core.render(); },

    go(path) { const h = "#/" + path; if (location.hash === h) Core.render(); else location.hash = h; },
    back(fallback) { if (stack.length > 1) history.back(); else Core.go(fallback || C.home); },
    route() { const [n, ...p] = location.hash.replace(/^#\/?/, "").split("/"); return { name: C.routes[n] ? n : C.home, params: p.map(decodeURIComponent) }; },

    header({ title = "", back = false, right = "", left = false } = {}) {
      return `<header class="hdr">${back ? `<div class="slot"><button class="icon-btn" data-back="${back === true ? "" : back}" aria-label="${Core.t("back")}">${icon("left")}</button></div>` : left ? "" : `<div class="slot"></div>`}
        <div class="title ${left ? "left" : ""}">${title}</div><div class="slot">${right}</div></header>`;
    },
    langChip: () => `<button class="lang-chip" data-act="__lang">${icon("globe", 15)}${Core.lang === "en" ? "EN" : "UA"}</button>`,
    langRow: () => `<button class="item" data-act="__lang"><span class="ic">${icon("globe", 20)}</span><span class="grow">${Core.t("lang")}</span><span class="muted">${Core.lang === "en" ? "English" : "Українська"}</span></button>`,
    resetRow: () => `<button class="item" data-act="__reset"><span class="ic">${icon("refresh", 20)}</span><span class="grow">${Core.t("resetDemo")}</span></button>`,

    sheet(fn) { sheetFn = fn; Core.render(); },
    closeSheet() {
      const w = root.querySelector(".sheet-wrap"); sheetFn = null;
      if (!w) return Core.render();
      w.classList.add("out"); setTimeout(() => { if (!sheetFn) w.remove(); }, 220);
    },
    toast(msg, ic = "check") {
      root.querySelector(".toast")?.remove();
      root.insertAdjacentHTML("beforeend", `<div class="toast">${icon(ic, 18)}<span>${msg}</span></div>`);
      const el = root.lastElementChild; setTimeout(() => el.remove(), 2700);
    },
    setLang(l) {
      Core.lang = l; write(LANG_KEY, l); document.documentElement.lang = l === "uk" ? "uk" : "en";
      stage(); Core.render();
    },

    render() {
      if (!root) return;
      const { name, params } = Core.route();
      const changed = location.hash !== lastHash; lastHash = location.hash;
      const sc = root.querySelector(".scroll"), top = !changed && sc ? sc.scrollTop : 0;
      const sx = {}; root.querySelectorAll("[data-sx]").forEach(e => sx[e.dataset.sx] = e.scrollLeft);
      let v = C.routes[name](...params);
      if (typeof v === "string") v = { body: v };
      const tabs = v.tabs ?? C.tabs.some(t => t.route === name);
      const active = C.tabOf?.(name) ?? name;
      root.innerHTML =
        `<main class="scroll ${changed ? "enter" : ""} ${tabs ? "has-tabs" : ""} ${v.dock ? "has-dock" : ""}">${v.body}</main>` +
        (v.dock ? `<div class="dock ${tabs ? "above-tabs" : ""}">${v.dock}</div>` : "") +
        (tabs ? `<nav class="tabbar">${C.tabs.map(t => `<button class="${t.route === active ? "on" : ""}" data-go="${t.route}">${icon(t.icon, 23)}${t.badge?.() ? `<span class="dot">${t.badge()}</span>` : ""}<span>${Core.t(t.label)}</span></button>`).join("")}</nav>` : "") +
        (sheetFn ? `<div class="sheet-wrap" data-sheet-bg><div class="sheet">${sheetFn()}</div></div>` : "");
      const nsc = root.querySelector(".scroll"); nsc.scrollTop = top;
      root.querySelectorAll("[data-sx]").forEach(e => { if (sx[e.dataset.sx] != null) e.scrollLeft = sx[e.dataset.sx]; else if (e.querySelector(".on")) e.scrollLeft = Math.max(0, e.querySelector(".on").offsetLeft - 20); });
      document.title = C.name;
      C.after?.(name);
    },

    start(cfg) {
      C = cfg;
      Core.state = Object.assign(structuredClone(C.state()), read("demo_" + C.id, {}));
      document.documentElement.lang = Core.lang === "uk" ? "uk" : "en";
      document.body.innerHTML = `<div class="stage"><aside class="about"></aside><div class="device"><div class="island"></div><div class="screen-wrap"><div class="statusbar"><span class="sb-time">9:41</span><span class="sb-icons">${sbIcons()}</span></div><div id="app"></div></div></div></div>`;
      root = document.getElementById("app");
      stage();
      if (!location.hash) history.replaceState(null, "", "#/" + C.home);
      stack.push(location.hash);
      window.addEventListener("hashchange", () => {
        const i = stack.lastIndexOf(location.hash);
        if (i >= 0 && i === stack.length - 2) stack.pop(); else stack.push(location.hash);
        sheetFn = null; Core.render();
      });
      root.addEventListener("click", onClick);
      root.addEventListener("input", e => {
        const el = e.target.closest("[data-model]"); if (!el) return;
        const path = el.dataset.model.split("."), last = path.pop();
        let o = Core.state; for (const p of path) o = o[p];
        o[last] = el.type === "number" ? +el.value : el.value; Core.save();
        if (el.dataset.live != null) { const pos = el.selectionStart; Core.render(); const n = root.querySelector(`[data-model="${el.dataset.model}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} } }
      });
      Core.render();
      if (C.splash && !sessionStorage.getItem("splash_" + C.id)) {
        sessionStorage.setItem("splash_" + C.id, 1);
        root.insertAdjacentHTML("beforeend", `<div class="splash">${C.splash()}</div>`);
        setTimeout(() => root.querySelector(".splash")?.remove(), 1600);
      }
      if (C.tick) setInterval(() => { if (C.tick(Core.route().name) && !document.hidden) Core.render(); }, 1000);
      if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
    },
  };

  function onClick(e) {
    if (e.target.matches("[data-sheet-bg]")) return Core.closeSheet();
    const go = e.target.closest("[data-go]"); if (go) return Core.go(go.dataset.go);
    const bk = e.target.closest("[data-back]"); if (bk) return Core.back(bk.dataset.back);
    const a = e.target.closest("[data-act]"); if (!a) return;
    const n = a.dataset.act;
    if (n === "__lang") return Core.setLang(Core.lang === "en" ? "uk" : "en");
    if (n === "__reset") return Core.reset();
    if (n === "__close") return Core.closeSheet();
    C.actions[n]?.(a.dataset, a, e);
  }

  function sbIcons() {
    return `<svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
      <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .7 10.4 10.4 0 0 0 .8 3.6L2 4.9a8.6 8.6 0 0 1 6-2.4zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3A6.6 6.6 0 0 0 8 4.3 6.6 6.6 0 0 0 3.3 6.1l1.3 1.3c.9-.8 2.1-1.3 3.4-1.3zM8 12l2.2-2.3a3 3 0 0 0-4.4 0z"/></svg>
      <svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor"/><rect x="24" y="4" width="1.5" height="4" rx=".75" fill="currentColor" opacity=".4"/></svg>`;
  }

  /* left-hand description next to the phone on desktop */
  function stage() {
    const el = document.querySelector(".about"); if (!el || !C.about) return;
    const a = C.about, L = Core.L;
    el.innerHTML = `<a class="back" href="../">${icon("left", 16)}${Core.t("allApps")}</a>
      <div class="kicker">${L(a.kind)}</div><h1>${C.name}</h1><p class="tag">${L(a.tagline)}</p>
      <ul>${a.features.map(f => `<li>${icon("check", 18, 2.4)}<span>${L(f)}</span></li>`).join("")}</ul>
      <div class="langs" role="group" aria-label="Language"><button class="${Core.lang === "en" ? "on" : ""}" data-l="en">English</button><button class="${Core.lang === "uk" ? "on" : ""}" data-l="uk">Українська</button></div>
      <p class="hint">${Core.t("tryIt")}<br>${Core.t("demoNote")}</p>
      <div class="others">${(window.DEMO_APPS || []).filter(x => x.id !== C.id).map(x => `<a href="../${x.id}/">${x.name}</a>`).join("")}</div>`;
    el.querySelectorAll("[data-l]").forEach(b => b.onclick = () => Core.setLang(b.dataset.l));
  }
})();

window.DEMO_APPS = [
  { id: "barber", name: "Brass & Blade" },
  { id: "cafe", name: "Moka Lane" },
  { id: "fitness", name: "Forge" },
  { id: "food", name: "Basilico" },
  { id: "money", name: "Wisp" },
  { id: "petalia", name: "Petalia" },
  { id: "encore", name: "Encore" },
  { id: "wordrush", name: "Wordrush" },
];
