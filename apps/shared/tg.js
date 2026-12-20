/* Shared Telegram Mini App layer for the demo apps.
   Inside Telegram: theme colours, native MainButton / BackButton, haptics, user name & language, share links.
   In a normal browser: an imitated Telegram header bar and main button, so the preview looks the same.
   Routes return TGKit.view(body, main) where main = { text, go | act, id?, disabled? }. */
(() => {
  /* styles go into <head>: Core.start() replaces <body>, so a <link> placed there would be lost */
  const me = document.currentScript, css = document.createElement("link");
  css.rel = "stylesheet"; css.href = new URL("tg.css", me ? me.src : location.href).href;
  document.head.appendChild(css);

  const tg = window.Telegram?.WebApp;
  const inTG = !!(tg && tg.initData);
  let cur = null, cfg = null, route = null;
  /* set by the launcher (apps/tg/) when an app is opened from it: home screens then get a way back */
  let hub = null; try { hub = sessionStorage.getItem("tg_hub"); } catch {}
  const toHub = () => { K.haptic("light"); location.href = hub; };

  const K = window.TGKit = {
    tg, inTG,
    haptic(k = "light") {
      if (!inTG || !tg.isVersionAtLeast?.("6.1")) return;
      try {
        if (k === "success" || k === "error" || k === "warning") tg.HapticFeedback.notificationOccurred(k);
        else if (k === "select") tg.HapticFeedback.selectionChanged();
        else tg.HapticFeedback.impactOccurred(k);
      } catch {}
    },
    user: () => (inTG && tg.initDataUnsafe?.user) || null,

    view(body, main, tabs) {
      cur = main || null;
      if (inTG || !main) return { body, tabs };
      const target = main.go ? `data-go="${main.go}"` : `data-act="${main.act}"${main.id ? ` data-id="${main.id}"` : ""}`;
      return { body, tabs, dock: `<button class="tg-main ${main.disabled ? "off" : ""}" ${target}>${main.text}</button>` };
    },

    /* call from Core's after() hook: shows the native buttons for the current route */
    sync(name) {
      route = name;
      if (!inTG) return;
      try {
        cfg.tabs.includes(name) && !hub ? tg.BackButton.hide() : tg.BackButton.show();
        if (cur && !cur.hidden) tg.MainButton.setParams({ text: cur.text.replace(/<[^>]+>/g, ""), color: cur.disabled ? (tg.themeParams.hint_color || "#a8a8a8") : cfg.accent, text_color: "#ffffff", is_active: true, is_visible: true });
        else tg.MainButton.hide();
      } catch {}
    },

    busy(on) {
      if (inTG) { try { on ? tg.MainButton.showProgress() : tg.MainButton.hideProgress(); } catch {} return; }
      const b = document.querySelector(".tg-main"); if (b && on) { b.classList.add("busy"); b.innerHTML = `<span class="tg-spin"></span>`; }
    },

    /* opens Telegram's "share to chat" sheet (or the system share sheet in a browser) */
    share(url, text) {
      const link = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
      if (inTG) { try { return tg.openTelegramLink(link); } catch {} }
      if (navigator.share) return navigator.share({ url, text }).catch(() => {});
      window.open(link, "_blank", "noopener");
    },

    /* call before Core.start: { name, home, tabs: [route names], actions, accent } */
    init(c) {
      cfg = c;
      if (!inTG) return;
      const root = document.documentElement;
      root.classList.add("tg");
      try {
        tg.ready(); tg.expand();
        const p = tg.themeParams || {};
        const map = { "--bg": p.bg_color, "--surface": p.secondary_bg_color, "--text": p.text_color, "--muted": p.hint_color, "--surface2": p.section_bg_color || p.secondary_bg_color };
        for (const [k, v] of Object.entries(map)) if (v) root.style.setProperty(k, v);
        if (tg.colorScheme === "dark") root.classList.add("tg-dark");
        tg.setHeaderColor?.("bg_color"); tg.setBackgroundColor?.("bg_color");
        tg.MainButton.onClick(onMain);
        tg.BackButton.onClick(() => hub && c.tabs.includes(route) ? toHub() : Core.back(c.home));
        let stored = null; try { stored = localStorage.getItem("demo_apps_lang"); } catch {}
        if (!stored && /^(uk|ru)/.test(tg.initDataUnsafe?.user?.language_code || "")) Core.lang = "uk";
      } catch {}
    },

    /* call after Core.start: browser-only imitation of the Telegram mini-app header */
    mount() {
      if (inTG) return;
      const bar = document.createElement("div");
      bar.className = "tg-bar";
      bar.innerHTML = `<button class="tg-close" type="button">${Core.icon("x", 16, 2.4)}<span></span></button><div class="tg-title"><b>${cfg.name}</b><span></span></div><button class="tg-more" type="button" aria-label="Menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button>`;
      const app = document.getElementById("app"); app.parentNode.insertBefore(bar, app);
      const uk = () => Core.lang === "uk";
      const sync = () => { bar.querySelector(".tg-close span").textContent = hub ? (uk() ? "Усі" : "All apps") : uk() ? "Закрити" : "Close"; bar.querySelector(".tg-title span").textContent = uk() ? "міні-застосунок" : "mini app"; };
      sync(); window.addEventListener("click", () => setTimeout(sync, 0));
      if (hub) {
        bar.querySelector(".tg-close").innerHTML = `${Core.icon("left", 18, 2.4)}<span></span>`;
        bar.querySelector(".tg-close").onclick = toHub; sync();
      } else bar.querySelector(".tg-close").onclick = () => Core.toast(uk() ? "У Telegram ця кнопка закриває застосунок" : "In Telegram this closes the mini app", "info");
      bar.querySelector(".tg-more").onclick = () => Core.toast(uk() ? "Меню бота — лише в Telegram" : "Bot menu — only inside Telegram", "info");
    },
  };

  function onMain() {
    if (!cur || cur.disabled === "hard") return;
    K.haptic("medium");
    if (cur.go) Core.go(cur.go); else cfg.actions[cur.act]?.({ id: cur.id });
  }
})();
