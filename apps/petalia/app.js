/* Petalia — flower shop as a Telegram Mini App (demo).
   Inside Telegram it uses the real WebApp API: theme colours, MainButton, BackButton, haptics, user name and language.
   In a normal browser it imitates the Telegram chrome (header bar + main button) so the demo looks the same. */
(() => {
  const { icon, t, L, money } = Core;
  const S = () => Core.state;
  const tg = window.Telegram?.WebApp;
  const inTG = !!(tg && tg.initData);
  const haptic = (k = "light") => { if (!inTG || !tg.isVersionAtLeast?.("6.1")) return; try { k === "success" || k === "error" ? tg?.HapticFeedback?.notificationOccurred(k) : tg?.HapticFeedback?.impactOccurred(k); } catch {} };

  /* ---------- catalog ---------- */
  const CATS = [
    { id: "bouquets", name: { en: "Bouquets", uk: "Букети" } },
    { id: "boxes", name: { en: "Flower boxes", uk: "Квіти в коробці" } },
    { id: "plants", name: { en: "Plants", uk: "Рослини" } },
    { id: "extras", name: { en: "Add-ons", uk: "Доповнення" } },
  ];
  const P = (id, cat, en, uk, price, kind, flowers, o = {}) => ({ id, cat, name: { en, uk }, price, kind, flowers, ...o });
  const MENU = [
    P("blush", "bouquets", "Morning Blush", "Ранковий рум’янець", 49, "bouquet", [["peony", "#f4a7b9", 3], ["peony", "#fbe3e8", 2], ["euca", "#9db59a", 1]], { stems: [5, 9, 15], popular: true, desc: { en: "Fluffy pink and white peonies with eucalyptus. Smells like early summer.", uk: "Пишні рожеві й білі півонії з евкаліптом. Пахне раннім літом." } }),
    P("classic", "bouquets", "Red Classic", "Червона класика", 45, "bouquet", [["rose", "#c8102e", 1]], { stems: [9, 15, 25], popular: true, desc: { en: "Long-stem Ecuadorian roses. Simple, bold, always right.", uk: "Еквадорські троянди на довгому стеблі. Просто, яскраво й завжди доречно." } }),
    P("tulips", "bouquets", "Spring Tulips", "Весняні тюльпани", 32, "bouquet", [["tulip", "#f06292", 2], ["tulip", "#fbc02d", 2], ["tulip", "#ff8a50", 1], ["tulip", "#fff4e6", 1]], { stems: [11, 21, 35], fresh: true, desc: { en: "A cheerful mix of Dutch tulips, fresh this morning.", uk: "Яскравий мікс голландських тюльпанів, свіжих від сьогоднішнього ранку." } }),
    P("field", "bouquets", "Field Walk", "Прогулянка полем", 29, "bouquet", [["daisy", "#ffffff", 3], ["lavender", "#8e7cc3", 2]], { stems: [9, 15, 23], desc: { en: "Chamomile and lavender, wrapped in kraft paper.", uk: "Ромашки й лаванда в крафтовому папері." } }),
    P("silk", "bouquets", "White Silk", "Білий шовк", 55, "bouquet", [["rose", "#f7f1e8", 3], ["euca", "#9db59a", 2]], { stems: [7, 13, 21], wrap: "white", desc: { en: "Cream roses and silver eucalyptus — made for weddings and apologies.", uk: "Кремові троянди й сріблястий евкаліпт — для весіль і вибачень." } }),
    P("sunny", "bouquets", "Sunny Day", "Сонячний день", 35, "bouquet", [["sunflower", "#f6c026", 2], ["daisy", "#ffffff", 2]], { stems: [5, 9, 15], desc: { en: "Sunflowers and daisies. Instant good mood, even in December.", uk: "Соняшники й ромашки. Гарний настрій навіть у грудні." } }),
    P("cloud", "boxes", "Cloud Box", "Хмаринка", 62, "box", [["hydrangea", "#9fb7e8", 2], ["rose", "#f7f1e8", 2]], { stems: [7, 11, 17], box: "#2b2b2b", popular: true, desc: { en: "Blue hydrangea and cream roses in a black hat box. No vase needed.", uk: "Блакитна гортензія й кремові троянди в чорній капелюшній коробці. Ваза не потрібна." } }),
    P("rosebox", "boxes", "Pink Rose Box", "Рожеві троянди в коробці", 39, "box", [["rose", "#f48fb1", 1]], { stems: [9, 15, 25], box: "#f3c6d0", desc: { en: "Soft pink roses packed tight in a round box.", uk: "Ніжно-рожеві троянди щільно в круглій коробці." } }),
    P("monstera", "plants", "Monstera", "Монстера", 38, "plant", null, { leaf: "monstera", desc: { en: "Easy-going and photogenic. 60 cm, ceramic pot included.", uk: "Невибаглива й фотогенічна. 60 см, з керамічним вазоном." } }),
    P("snake", "plants", "Snake Plant", "Сансев’єрія", 29, "plant", null, { leaf: "snake", desc: { en: "Survives anything — perfect for the office.", uk: "Витримає все — ідеально для офісу." } }),
    P("card", "extras", "Postcard", "Листівка", 2, "card", null, { desc: { en: "We'll handwrite your message.", uk: "Підпишемо від руки вашим текстом." } }),
    P("choco", "extras", "Chocolates", "Цукерки", 9, "choco", null, { desc: { en: "Box of 9 handmade truffles.", uk: "9 цукерок ручної роботи." } }),
    P("balloon", "extras", "Heart balloon", "Кулька-серце", 6, "balloon", null, { desc: { en: "Foil balloon on a ribbon.", uk: "Фольгована кулька на стрічці." } }),
    P("vase", "extras", "Glass vase", "Скляна ваза", 12, "vase", null, { desc: { en: "So the flowers have a home right away.", uk: "Щоб квітам одразу було куди стати." } }),
  ];
  const item = id => MENU.find(m => m.id === id);
  const SIZES = [{ id: "S", add: -10 }, { id: "M", add: 0 }, { id: "L", add: 18 }];
  const WRAPS = [{ id: "kraft", c: "#d9b48a", name: { en: "Kraft", uk: "Крафт" } }, { id: "blush", c: "#f3c6d0", name: { en: "Blush", uk: "Пудровий" } }, { id: "white", c: "#f2eee8", name: { en: "White", uk: "Білий" } }, { id: "black", c: "#2f2f33", name: { en: "Black", uk: "Чорний" } }];
  const SLOTS = ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];
  const DELIVERY = 5, FREE_FROM = 60;

  const sized = m => m.kind === "bouquet" || m.kind === "box";
  const defaults = m => sized(m) ? { size: "M", wrap: m.kind === "bouquet" ? (m.wrap || "kraft") : null } : {};
  const unitPrice = (m, o) => m.price + (sized(m) ? SIZES.find(s => s.id === o.size).add : 0);
  const stemsOf = (m, o) => m.stems ? m.stems[SIZES.findIndex(s => s.id === o.size)] : 0;
  const stemsW = n => n + " " + Core.plural(n, { en: ["stem", "stems"], uk: ["квітка", "квітки", "квіток"] });
  const optText = (m, o) => sized(m) ? [`${o.size} · ${stemsW(stemsOf(m, o))}`, o.wrap && L(WRAPS.find(w => w.id === o.wrap).name)].filter(Boolean).join(" · ") : "";
  const cartCount = () => S().cart.reduce((a, b) => a + b.qty, 0);
  const cartSum = () => S().cart.reduce((a, b) => a + unitPrice(item(b.id), b.opts) * b.qty, 0);
  const deliveryFee = () => cartSum() >= FREE_FROM ? 0 : DELIVERY;

  /* ---------- illustrations ---------- */
  const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
  function head(type, x, y, s, c, k) {
    const dk = mix(c, "#000000", .28), lt = mix(c, "#ffffff", .45);
    switch (type) {
      case "rose": return `<circle cx="${x}" cy="${y}" r="${s}" fill="${c}"/><path d="M${x - s * .45} ${y + s * .1}a${s * .45} ${s * .45} 0 1 1 ${s * .7} ${s * .35}M${x - s * .1} ${y - s * .05}a${s * .22} ${s * .22} 0 1 1 ${s * .3} ${s * .2}" fill="none" stroke="${dk}" stroke-width="${(s * .16).toFixed(2)}" stroke-linecap="round"/>`;
      case "peony": return `<circle cx="${x}" cy="${y}" r="${s * 1.25}" fill="${mix(c, "#000000", .08)}"/><circle cx="${x - s * .25}" cy="${y - s * .2}" r="${s * .95}" fill="${c}"/><circle cx="${x + s * .2}" cy="${y - s * .1}" r="${s * .7}" fill="${lt}"/><circle cx="${x}" cy="${y - s * .3}" r="${s * .38}" fill="${c}"/>`;
      case "tulip": return `<path d="M${x - s * .8} ${y - s * .5}Q${x - s * .9} ${y + s} ${x} ${y + s}Q${x + s * .9} ${y + s} ${x + s * .8} ${y - s * .5}L${x + s * .4} ${y - s * .05}L${x} ${y - s * .7}L${x - s * .4} ${y - s * .05}Z" fill="${c}"/><path d="M${x} ${y - s * .6}V${y + s * .8}" stroke="${dk}" stroke-width="${(s * .12).toFixed(2)}" opacity=".35"/>`;
      case "daisy": return Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 360 + k * 20; return `<ellipse cx="${x}" cy="${y - s * .62}" rx="${s * .26}" ry="${s * .55}" fill="${c}" stroke="#e6e1d8" stroke-width=".4" transform="rotate(${a.toFixed(0)} ${x} ${y})"/>`; }).join("") + `<circle cx="${x}" cy="${y}" r="${s * .34}" fill="#f2b630"/>`;
      case "sunflower": return Array.from({ length: 13 }, (_, i) => `<ellipse cx="${x}" cy="${y - s * .75}" rx="${s * .24}" ry="${s * .55}" fill="${c}" transform="rotate(${(i / 13 * 360 + k * 13).toFixed(0)} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${s * .5}" fill="#5b3a1e"/><circle cx="${x - s * .15}" cy="${y - s * .15}" r="${s * .15}" fill="#7a5130"/>`;
      case "hydrangea": return Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i / 9) * s * .95; return `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${s * .42}" fill="${i % 3 ? c : lt}"/>`; }).join("");
      case "lavender": return `<path d="M${x} ${y - s * 1.3}V${y + s * 1.2}" stroke="#6f8f5f" stroke-width="1.2"/>` + Array.from({ length: 6 }, (_, i) => `<ellipse cx="${x + (i % 2 ? 1.2 : -1.2)}" cy="${y - s * 1.2 + i * s * .38}" rx="${s * .26}" ry="${s * .32}" fill="${i % 2 ? c : dk}"/>`).join("");
      case "euca": return Array.from({ length: 4 }, (_, i) => `<circle cx="${x + (i % 2 ? s * .5 : -s * .5)}" cy="${y - s + i * s * .6}" r="${s * .38}" fill="${i % 2 ? c : mix(c, "#000000", .15)}"/>`).join("");
    }
    return "";
  }
  function heads(m, o, n, cx, cy, rx, ry, scale) {
    const pool = []; m.flowers.forEach(([type, c, w]) => { for (let i = 0; i < w; i++) pool.push([type, c]); });
    let out = "";
    for (let i = n - 1; i >= 0; i--) {
      const r = Math.sqrt((i + .5) / n), a = i * 2.39996, x = +(cx + Math.cos(a) * r * rx).toFixed(1), y = +(cy + Math.sin(a) * r * ry).toFixed(1);
      const [type, c] = pool[Math.floor(Core.rand(m.id + i) * pool.length)];
      const s = scale * ({ peony: 1.15, hydrangea: 1.3, sunflower: 1.1, euca: .8, lavender: .8 }[type] || 1);
      out += head(type, x, y, s, c, i);
    }
    return out;
  }
  function art(m, o = defaults(m), cls = "") {
    const greens = (cx, cy, w) => Array.from({ length: 7 }, (_, i) => { const a = -150 + i * 20, x = cx + Math.cos(a * Math.PI / 180) * w, y = cy + Math.sin(a * Math.PI / 180) * w * .7; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5" ry="11" fill="${i % 2 ? "#6f9e5f" : "#4f7d43"}" transform="rotate(${a + 90} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join("");
    let g = "";
    if (m.kind === "bouquet") {
      const wrap = WRAPS.find(w => w.id === o.wrap)?.c || "#d9b48a", n = { S: 7, M: 11, L: 16 }[o.size], sc = { S: 9.5, M: 8.6, L: 7.6 }[o.size];
      g = `<path d="M20 60 L100 60 L70 134 L50 134Z" fill="${mix(wrap, "#000000", .14)}"/>${greens(60, 56, 36)}${heads(m, o, n, 60, 48, 30, 22, sc)}
        <path d="M26 72 Q60 88 94 72 L68 134 L52 134Z" fill="${wrap}"/><path d="M26 72 Q60 88 94 72" fill="none" stroke="${mix(wrap, "#ffffff", .35)}" stroke-width="1.5"/>
        <path d="M60 114 l-10 -6 q-3 8 2 10z M60 114 l10 -6 q3 8 -2 10z" fill="#d6456e"/><circle cx="60" cy="114" r="2.6" fill="#b8325a"/>`;
    } else if (m.kind === "box") {
      const n = { S: 9, M: 14, L: 20 }[o.size], sc = { S: 9.5, M: 8.2, L: 7 }[o.size], b = m.box;
      g = `<path d="M24 78 h72 v42 a36 9 0 0 1 -72 0z" fill="${b}"/><ellipse cx="60" cy="78" rx="36" ry="9" fill="${mix(b, "#000000", .3)}"/>${heads(m, o, n, 60, 66, 33, 14, sc)}
        <rect x="24" y="100" width="72" height="7" fill="${mix(b, "#ffffff", .25)}"/><text x="60" y="122" text-anchor="middle" font-family="Fraunces, serif" font-size="7" fill="${mix(b, "#ffffff", .6)}">Petalia</text>`;
    } else if (m.kind === "plant") {
      const leaves = m.leaf === "monstera"
        ? [[-40, 30], [-10, 36], [25, 32], [55, 26], [-70, 22]].map(([a, l], i) => { const r = a * Math.PI / 180, x = 60 + Math.sin(r) * l, y = 96 - Math.cos(r) * l; return `<path d="M60 96 Q${(60 + x) / 2 + 4} ${(96 + y) / 2} ${x.toFixed(1)} ${y.toFixed(1)}" stroke="#4f7d43" stroke-width="2" fill="none"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${15 - i}" ry="${11 - i * .5}" fill="${i % 2 ? "#3f7a45" : "#2f6b3b"}" transform="rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})"/><path d="M${x.toFixed(1)} ${y.toFixed(1)}m-7 -3l5 2m-6 4l6 0m-4 5l5 -2" stroke="#fff" stroke-width="1.6" opacity=".55" transform="rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join("")
        : [[-14, 58], [-6, 70], [2, 62], [10, 74], [18, 54], [-20, 46]].map(([dx, h], i) => `<path d="M${60 + dx} 98 Q${60 + dx - 6} ${98 - h / 2} ${60 + dx + (i % 2 ? 3 : -3)} ${98 - h} Q${60 + dx + 7} ${98 - h / 2} ${60 + dx + 6} 98Z" fill="${i % 2 ? "#3e7a3f" : "#4f8c47"}" stroke="#d9c95a" stroke-width="1.2"/>`).join("");
      g = `${leaves}<path d="M40 96 h40 l-6 36 h-28z" fill="#e9dfd2"/><rect x="37" y="92" width="46" height="8" rx="3" fill="#ddd0bf"/>`;
    } else if (m.kind === "card") g = `<rect x="26" y="36" width="68" height="62" rx="4" fill="#fff8f0" stroke="#e4d6c4" transform="rotate(-6 60 67)"/><path d="M60 76c-10-7-14-11-14-16a6 6 0 0 1 14-3 6 6 0 0 1 14 3c0 5-4 9-14 16z" fill="#d6456e" transform="rotate(-6 60 67)"/>`;
    else if (m.kind === "choco") g = `<rect x="24" y="44" width="72" height="56" rx="6" fill="#5a3423"/><rect x="28" y="48" width="64" height="48" rx="4" fill="#7a4a2f"/>${[0, 1, 2].map(r => [0, 1, 2].map(c2 => `<circle cx="${40 + c2 * 20}" cy="${60 + r * 14}" r="6" fill="${(r + c2) % 2 ? "#3a2015" : "#c98a5a"}"/>`).join("")).join("")}`;
    else if (m.kind === "balloon") g = `<path d="M60 86c-22-15-30-24-30-35a14 14 0 0 1 30-6 14 14 0 0 1 30 6c0 11-8 20-30 35z" fill="#e5484d"/><path d="M42 44c3-5 8-6 11-4" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/><path d="M60 86q-6 12 2 22t-2 22" stroke="#999" stroke-width="1.2" fill="none"/>`;
    else if (m.kind === "vase") g = `<path d="M46 40h28l-4 12c10 10 12 26 6 46H44c-6-20-4-36 6-46z" fill="#cfe6ee" opacity=".85" stroke="#9cc3d1"/><path d="M48 70c8 3 16 3 24 0v24H48z" fill="#a8d3e0" opacity=".7"/><path d="M50 56c-4 8-5 18-3 30" stroke="#fff" stroke-width="2.5" opacity=".7" fill="none" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 120 140" class="art ${cls}">${g}</svg>`;
  }

  /* ---------- Telegram chrome & main button ---------- */
  let curMain = null;
  /* routes return {body, main:{text, act, go, disabled}}; in Telegram the native MainButton shows it, in a browser — an imitation */
  function view(body, main, tabs) {
    curMain = main || null;
    if (inTG || !main) return { body, tabs };
    return { body, tabs, dock: `<button class="tg-main ${main.disabled ? "off" : ""}" ${main.go ? `data-go="${main.go}"` : `data-act="${main.act}"`}>${main.text}</button>` };
  }
  function syncTG(name) {
    if (!inTG) return;
    const mb = tg.MainButton, isTab = ["shop", "cart", "orders"].includes(name);
    try {
      isTab ? tg.BackButton.hide() : tg.BackButton.show();
      if (curMain) { mb.setParams({ text: curMain.text.replace(/<[^>]+>/g, ""), color: curMain.disabled ? (tg.themeParams.hint_color || "#a8a8a8") : "#d6456e", text_color: "#ffffff", is_active: true, is_visible: true }); }
      else mb.hide();
    } catch {}
  }
  function onMain() { if (!curMain) return; haptic("medium"); if (curMain.go) Core.go(curMain.go); else actions[curMain.act]?.({}); }

  /* ---------- screens ---------- */
  const cartBtn = () => `<button class="icon-btn" data-go="cart" aria-label="${t("cart")}">${icon("bag", 20)}${cartCount() ? `<span class="dot">${cartCount()}</span>` : ""}</button>`;
  const tile = m => `<div class="tile"><button class="tile-art" data-go="item/${m.id}">${art(m)}${m.popular ? `<span class="ptag">${t("hit")}</span>` : m.fresh ? `<span class="ptag fresh">${t("fresh")}</span>` : ""}</button>
      <button class="tile-txt" data-go="item/${m.id}"><b>${L(m.name)}</b><span>${sized(m) ? t("from") + " " : ""}${money(sized(m) ? m.price + SIZES[0].add : m.price)}</span></button>
      <button class="add" data-act="quickAdd" data-id="${m.id}" aria-label="${t("add")}">${icon("plus", 17, 2.6)}</button></div>`;
  const firstName = () => (inTG && tg.initDataUnsafe?.user?.first_name) || t("guest");

  function shop() {
    const cat = S().cat, active = S().orders.find(o => stage(o) < 4);
    return view(`<header class="hdr shop-h"><div class="grow"><div class="muted small">${t("hello", { n: Core.esc(firstName()) })}</div><div class="h2">${t("whom")}</div></div>${Core.langChip()}${cartBtn()}</header>
      ${active ? `<div class="pad"><button class="live" data-go="order/${active.id}"><span class="pulse"></span><div class="grow"><b>${t("st" + stage(active))}</b><div class="tiny muted">${t("orderNo")} ${active.no} · ${Core.dayLabel(active.d.date)}, ${slotText(active.d.slot)}</div></div>${icon("right", 18)}</button></div>` : ""}
      <div class="pad"><div class="promo"><div><span class="kick">${t("promoK")}</span><b>${t("promoT")}</b><span class="small">${t("promoS", { n: money(FREE_FROM) })}</span></div>${art(item("blush"), { size: "S", wrap: "blush" })}</div></div>
      <div class="hscroll cats" data-sx="cats">${CATS.map(c => `<button class="chip ${c.id === cat ? "on" : ""}" data-act="cat" data-id="${c.id}">${L(c.name)}</button>`).join("")}</div>
      <div class="grid pad">${MENU.filter(m => m.cat === cat).map(tile).join("")}</div>
      <div class="pad trust"><span>${icon("clock", 16)}${t("trust1")}</span><span>${icon("sparkle", 16)}${t("trust2")}</span><span>${icon("heart", 16)}${t("trust3")}</span></div>`,
      cartCount() ? { text: `${t("viewCart")} · ${money(cartSum())}`, go: "cart" } : null);
  }

  function itemView(id) {
    const m = item(id); if (!m) return shop();
    const o = S().edit?.id === id ? S().edit.opts : (S().edit = { id, opts: defaults(m), qty: 1 }).opts;
    const price = unitPrice(m, o) * S().edit.qty;
    return view(`${inTG ? "" : Core.header({ back: "shop" })}
      <div class="item-hero">${art(m, o, "big")}</div>
      <div class="pad item-body">
        <div class="h1">${L(m.name)}</div><div class="price-l">${money(unitPrice(m, o))}${sized(m) ? ` <span class="muted small">· ${stemsW(stemsOf(m, o))}</span>` : ""}</div>
        <p class="muted" style="margin-top:8px">${L(m.desc)}</p>
        ${sized(m) ? `<div class="group"><div class="kick">${t("size")}</div><div class="seg">${SIZES.map(s => `<button class="${o.size === s.id ? "on" : ""}" data-act="opt" data-k="size" data-v="${s.id}">${s.id} · ${stemsOf(m, { size: s.id })}</button>`).join("")}</div></div>` : ""}
        ${o.wrap ? `<div class="group"><div class="kick">${t("wrap")}</div><div class="wraps">${WRAPS.map(w => `<button class="wrap ${o.wrap === w.id ? "on" : ""}" data-act="opt" data-k="wrap" data-v="${w.id}"><i style="background:${w.c}"></i>${L(w.name)}</button>`).join("")}</div></div>` : ""}
        <div class="group row between"><span class="kick">${t("qty")}</span><div class="qty"><button data-act="qty" data-d="-1">${icon("minus", 16)}</button><span>${S().edit.qty}</span><button data-act="qty" data-d="1">${icon("plus", 16)}</button></div></div>
        <div class="note small">${icon("info", 16)}<span>${t("photoNote")}</span></div>
      </div>`, { text: `${t("addToCart")} · ${money(price)}`, act: "addEdit" }, false);
  }

  function cart() {
    const c = S().cart;
    if (!c.length) return view(`${Core.header({ title: t("cart"), left: true, right: Core.langChip() })}<div class="empty">${icon("bag", 54)}<div class="h2">${t("cartEmpty")}</div><p>${t("cartEmptyS")}</p><button class="btn" style="margin-top:18px" data-go="shop">${t("toShop")}</button></div>`, null);
    const extras = MENU.filter(m => m.cat === "extras" && !c.some(x => x.id === m.id));
    return view(`${Core.header({ title: t("cart"), left: true, right: Core.langChip() })}
      <div class="pad stack">
        <div class="list">${c.map((x, i) => { const m = item(x.id); return `<div class="item"><div class="mini">${art(m, x.opts)}</div><div class="grow"><b>${L(m.name)}</b><div class="muted tiny">${optText(m, x.opts) || "&nbsp;"}</div><div class="price small">${money(unitPrice(m, x.opts) * x.qty)}</div></div>
          <div class="qty"><button data-act="cartQty" data-i="${i}" data-d="-1">${x.qty === 1 ? icon("trash", 15) : icon("minus", 15)}</button><span>${x.qty}</span><button data-act="cartQty" data-i="${i}" data-d="1">${icon("plus", 15)}</button></div></div>`; }).join("")}</div>
        ${extras.length ? `<div class="kick" style="margin-top:6px">${t("addMore")}</div>` : ""}
      </div>
      ${extras.length ? `<div class="hscroll" data-sx="ex">${extras.map(m => `<button class="extra" data-act="quickAdd" data-id="${m.id}">${art(m)}<b>${L(m.name)}</b><span>+${money(m.price)}</span></button>`).join("")}</div>` : ""}
      <div class="pad stack" style="margin-top:12px">
        <div class="card sums"><div class="row between"><span class="muted">${t("subtotal")}</span><span>${money(cartSum())}</span></div>
          <div class="row between"><span class="muted">${t("delivery")}</span><span>${deliveryFee() ? money(deliveryFee()) : t("free")}</span></div>
          ${deliveryFee() ? `<div class="tiny muted">${t("freeFrom", { n: money(FREE_FROM - cartSum()) })}</div>` : ""}
          <div class="row between total"><b>${t("total")}</b><b>${money(cartSum() + deliveryFee())}</b></div></div>
      </div>`, { text: `${t("checkout")} · ${money(cartSum() + deliveryFee())}`, go: "checkout" });
  }

  const slotText = s => { const h = +s.slice(0, 2); return `${Core.hm(s)}–${Core.hm(String(h + 2).padStart(2, "0") + ":00")}`; };
  const slotPast = (date, s) => { const d = Core.parseYmd(date); d.setHours(+s.slice(0, 2)); return d - Date.now() < 2 * 36e5; };
  const valid = d => d.name.trim().length >= 2 && d.phone.replace(/\D/g, "").length >= 9 && d.addr.trim().length >= 5 && d.slot && !slotPast(d.date, d.slot);
  function checkout() {
    if (!S().cart.length) return cart();
    const d = S().d, first = SLOTS.every(s => slotPast(Core.ymd(new Date()), s)) ? 1 : 0;
    const days = [0, 1, 2].map(i => Core.ymd(Core.addDays(new Date(), i + first)));
    if (!days.includes(d.date)) { d.date = days[0]; d.slot = null; }
    const total = cartSum() + deliveryFee(), ok = valid(d);
    const field = (k, label, ph, type = "text") => `<div class="field"><label>${label}</label><input class="input" type="${type}" data-model="d.${k}" data-live placeholder="${ph}" value="${Core.esc(d[k])}" ${type === "tel" ? 'inputmode="tel"' : ""}></div>`;
    return view(`${inTG ? Core.header({ title: t("delivery") }) : Core.header({ title: t("delivery"), back: "cart" })}
      <div class="pad stack">
        <div class="kick">${t("recipient")}</div>
        ${field("name", t("rName"), t("rNamePh"))}${field("phone", t("rPhone"), "+380 67 123 45 67", "tel")}${field("addr", t("rAddr"), t("rAddrPh"))}
        <div class="kick" style="margin-top:6px">${t("when")}</div>
        <div class="seg">${days.map(x => `<button class="${d.date === x ? "on" : ""}" data-act="dDate" data-v="${x}">${Core.dayLabel(x)}</button>`).join("")}</div>
        <div class="slots">${SLOTS.map(s => { const off = slotPast(d.date, s); return `<button class="chip ${off ? "off" : ""} ${d.slot === s && !off ? "on" : ""}" data-act="dSlot" data-v="${s}">${slotText(s)}</button>`; }).join("")}</div>
        <div class="kick" style="margin-top:6px">${t("cardT")}</div>
        <textarea class="input" data-model="d.card" placeholder="${t("cardPh")}" maxlength="200">${Core.esc(d.card)}</textarea>
        <div class="list">
          <button class="item toggle-row ${d.anon ? "on" : ""}" data-act="dToggle" data-k="anon"><span class="grow"><b>${t("anon")}</b><span class="muted tiny" style="display:block">${t("anonS")}</span></span><span class="switch"></span></button>
          <button class="item toggle-row ${d.call ? "on" : ""}" data-act="dToggle" data-k="call"><span class="grow"><b>${t("call")}</b><span class="muted tiny" style="display:block">${t("callS")}</span></span><span class="switch"></span></button>
        </div>
        <div class="card sums"><div class="row between"><span class="muted">${t("subtotal")}</span><span>${money(cartSum())}</span></div><div class="row between"><span class="muted">${t("delivery")}</span><span>${deliveryFee() ? money(deliveryFee()) : t("free")}</span></div><div class="row between total"><b>${t("total")}</b><b>${money(total)}</b></div></div>
        <p class="tiny muted" style="text-align:center">${t("payNote")}</p>
      </div>`, { text: ok ? `${t("pay")} ${money(total)}` : t("fillIn"), act: "pay", disabled: !ok });
  }

  /* order progress is derived from time — the demo runs fast; the florist's photo waits for the customer's OK */
  const T_ASM = 6, T_PHOTO = 14, T_AUTO = 45, T_RIDE = 22;
  function stage(o) {
    const s = (Date.now() - o.at) / 1000; if (o.done) return 4;
    if (s < T_ASM) return 0; if (s < T_PHOTO) return 1;
    const ok = o.okAt || (s > T_AUTO ? o.at + T_AUTO * 1000 : 0);
    if (!ok) return 2;
    return (Date.now() - ok) / 1000 < T_RIDE ? 3 : 4;
  }
  function orderView(id) {
    const o = S().orders.find(x => x.id === id); if (!o) return orders();
    const st = stage(o), main = item(o.items.find(x => sized(item(x.id)))?.id || o.items[0].id), mainOpts = o.items.find(x => x.id === main.id)?.opts;
    const steps = ["st0", "st1", "st2", "st3", "st4"];
    return view(`${inTG ? "" : Core.header({ title: t("orderNo") + " " + o.no, back: "orders" })}
      <div class="pad">
        <div class="status-hero"><div class="h1">${t("st" + st + "T")}</div><p class="muted">${st < 4 ? `${Core.dayLabel(o.d.date)}, ${slotText(o.d.slot)} · ${Core.esc(o.d.addr)}` : t("st4S")}</p></div>
        ${st >= 2 ? `<div class="photo-card"><div class="kick">${t("photoT")}</div><div class="polaroid">${art(main, mainOpts, "big")}<span>${Core.date(new Date(o.at + T_PHOTO * 1000), { hour: "numeric", minute: "2-digit" })}</span></div>
          ${st === 2 ? `<p class="small" style="margin:10px 0 12px">${t("photoQ")}</p><div class="grid2"><button class="btn line" data-act="photoChange" data-id="${o.id}">${t("change")}</button><button class="btn" data-act="photoOk" data-id="${o.id}">${icon("check", 18, 2.6)}${t("looksGreat")}</button></div>` : `<p class="tiny muted" style="margin-top:8px">${icon("check", 12, 3)} ${t("photoOkd")}</p>`}</div>` : ""}
        <div class="card" style="margin-top:14px"><div class="timeline">${steps.map((k, i) => `<div class="tl ${i < st || st === 4 ? "done" : i === st ? "now" : ""}"><span class="node">${icon(i < st || st === 4 ? "check" : ["receipt", "sparkle", "heart", "scooter", "gift"][i], 14, 2.6)}</span><div><b>${t(k)}</b><div class="muted tiny">${t(k + "S")}</div></div></div>`).join("")}</div></div>
        <div class="list" style="margin-top:14px">${o.items.map(x => `<div class="item"><div class="mini">${art(item(x.id), x.opts)}</div><div class="grow"><b>${x.qty}× ${L(item(x.id).name)}</b><div class="muted tiny">${optText(item(x.id), x.opts)}</div></div></div>`).join("")}
          <div class="item"><span class="grow muted">${t("to")}</span><b>${Core.esc(o.d.name)}</b></div>
          ${o.d.card ? `<div class="item"><span class="grow muted">${t("cardT")}</span><i class="small">“${Core.esc(o.d.card)}”</i></div>` : ""}
          <div class="item"><span class="grow b">${t("total")}</span><b>${money(o.total)}</b></div></div>
      </div>`, st === 4 ? { text: t("orderAgain"), act: "reorder" } : null, false);
  }

  function orders() {
    const list = S().orders;
    return view(`${Core.header({ title: t("orders"), left: true, right: Core.langChip() })}
      <div class="pad stack">${list.map(o => `<button class="card ord" data-go="order/${o.id}"><div class="row between"><div><b>${t("orderNo")} ${o.no}</b><div class="muted tiny">${Core.date(o.at, { day: "numeric", month: "short" })} · ${t("to")} ${Core.esc(o.d.name)}</div></div>
          ${stage(o) < 4 ? `<span class="badge">${t("st" + stage(o))}</span>` : `<span class="badge mute">${t("delivered")}</span>`}</div>
          <div class="row" style="margin-top:10px"><div class="arts">${o.items.slice(0, 4).map(x => `<span>${art(item(x.id), x.opts)}</span>`).join("")}</div><div class="grow"></div><b>${money(o.total)}</b></div></button>`).join("") || `<div class="empty">${icon("receipt", 50)}<div class="h2">${t("noOrders")}</div></div>`}
        <div class="card how"><b>${t("howT")}</b><ol class="small muted"><li>${t("how1")}</li><li>${t("how2")}</li><li>${t("how3")}</li></ol></div>
        <div class="list">${Core.langRow()}${Core.resetRow()}</div>
        <p class="tiny muted" style="text-align:center">${inTG ? t("inTG") : t("inBrowser")}</p>
      </div>`, null);
  }

  /* ---------- actions ---------- */
  const actions = {
    cat({ id }) { Core.set(s => s.cat = id); },
    quickAdd({ id }) { const m = item(id); addToCart(id, defaults(m), 1); haptic(); Core.toast(t("added", { x: L(m.name) })); },
    opt({ k, v }) { haptic("soft"); Core.set(s => s.edit.opts[k] = v); },
    qty({ d }) { Core.set(s => s.edit.qty = Math.min(9, Math.max(1, s.edit.qty + +d))); },
    addEdit() { const e = S().edit; addToCart(e.id, { ...e.opts }, e.qty); haptic(); Core.toast(t("added", { x: L(item(e.id).name) })); Core.state.edit = null; Core.back("shop"); },
    cartQty({ i, d }) { Core.set(s => { s.cart[i].qty += +d; if (s.cart[i].qty < 1) s.cart.splice(i, 1); }); },
    dDate({ v }) { Core.set(s => { s.d.date = v; s.d.slot = null; }); },
    dSlot({ v }) { haptic("soft"); Core.set(s => s.d.slot = v); },
    dToggle({ k }) { Core.set(s => s.d[k] = !s.d[k]); },
    pay() {
      const d = S().d;
      if (!valid(d)) { haptic("error"); return Core.toast(t(!d.slot ? "needSlot" : "needFields"), "info"); }
      const finish = () => {
        const id = Core.uid(), no = "P-" + (1000 + Math.floor(Math.random() * 9000)), total = cartSum() + deliveryFee();
        Core.set(s => { s.orders.unshift({ id, no, at: Date.now(), items: s.cart, total, d: { ...s.d } }); s.cart = []; s.d.card = ""; s.d.slot = null; });
        haptic("success"); Core.toast(t("paid")); Core.go("order/" + id);
      };
      if (inTG) { try { tg.MainButton.showProgress(); } catch {} setTimeout(() => { try { tg.MainButton.hideProgress(); } catch {} finish(); }, 1200); }
      else { const b = document.querySelector(".tg-main"); if (b) { b.classList.add("busy"); b.innerHTML = `<span class="spin"></span>`; } setTimeout(finish, 1200); }
    },
    photoOk({ id }) { haptic("success"); Core.set(s => s.orders.find(o => o.id === id).okAt = Date.now()); Core.toast(t("sentCourier"), "scooter"); },
    photoChange() { Core.toast(t("floristWrite"), "info"); },
    reorder() { const o = S().orders.find(x => location.hash.includes(x.id)); if (!o) return; o.items.forEach(x => addToCart(x.id, { ...x.opts }, x.qty)); Core.go("cart"); },
  };
  function addToCart(id, opts, qty) { Core.set(s => { const same = s.cart.find(b => b.id === id && JSON.stringify(b.opts) === JSON.stringify(opts)); same ? same.qty += qty : s.cart.push({ id, opts, qty }); }); }

  const i18n = {
    en: {
      hello: "Hi, {n} 👋", guest: "there", whom: "Who are we surprising?", promoK: "Kyiv · delivery in 2 hours", promoT: "Fresh peonies are back", promoS: "Free delivery from {n}",
      hit: "Bestseller", fresh: "New", from: "from", add: "Add", added: "{x} — in your cart", viewCart: "View cart", trust1: "2-hour slots", trust2: "Photo before delivery", trust3: "Fresh or we replace it",
      size: "Size", wrap: "Wrapping", qty: "Quantity", addToCart: "Add to cart", photoNote: "Before delivery the florist sends you a photo of your bouquet right here.",
      cart: "Cart", cartEmpty: "Your cart is empty", cartEmptyS: "Pick a bouquet — we'll deliver it today.", toShop: "Go to shop", addMore: "Add a little extra",
      subtotal: "Subtotal", delivery: "Delivery", free: "Free", freeFrom: "Add {n} more for free delivery", checkout: "Checkout",
      recipient: "Recipient", rName: "Name", rNamePh: "Who gets the flowers?", rPhone: "Phone", rAddr: "Address", rAddrPh: "Street, building, apartment",
      when: "Delivery time", cardT: "Postcard text", cardPh: "Free handwritten card — leave empty if not needed", anon: "Anonymous delivery", anonS: "We won't tell who sent it", call: "Call before delivery", callS: "Courier calls the recipient 30 min ahead",
      payNote: "Demo: no real payment. In production — Telegram Payments or a card link.", pay: "Pay", fillIn: "Fill in delivery details", needSlot: "Choose a delivery time", needFields: "Fill in name, phone and address", paid: "Paid — thank you!",
      orderNo: "Order", st0: "Order received", st1: "Florist is assembling", st2: "Photo is ready", st3: "Courier on the way", st4: "Delivered",
      st0S: "We've got it and checked the stock", st1S: "Choosing the freshest stems", st2S: "Approve the bouquet before it leaves", st3S: "Arriving in your time slot", st4S: "The recipient has the flowers 💐",
      st0T: "Thank you! Order received", st1T: "Your bouquet is being made", st2T: "Take a look at your bouquet", st3T: "On the way!", st4T: "Delivered 💐",
      photoT: "Photo from the florist", photoQ: "Do you like it? We'll send it to the courier once you approve.", change: "Change something", looksGreat: "Looks great", photoOkd: "Approved by you", sentCourier: "Sent to the courier", floristWrite: "The florist will message you in this chat",
      to: "To", orderAgain: "Order again", orders: "Orders", delivered: "Delivered", noOrders: "No orders yet",
      howT: "How this mini app works", how1: "Opens from the shop's Telegram bot — no website or sign-up.", how2: "Payment, address and order updates stay inside Telegram.", how3: "The shop gets every order in its Telegram group.",
      inTG: "Running inside Telegram", inBrowser: "Browser preview — in Telegram it uses the native buttons and your theme",
      tShop: "Shop", tCart: "Cart", tOrders: "Orders",
    },
    uk: {
      hello: "Привіт, {n} 👋", guest: "друже", whom: "Кого радуємо сьогодні?", promoK: "Київ · доставка за 2 години", promoT: "Свіжі півонії вже тут", promoS: "Безкоштовна доставка від {n}",
      hit: "Хіт", fresh: "Новинка", from: "від", add: "Додати", added: "{x} — у кошику", viewCart: "Кошик", trust1: "Інтервал 2 години", trust2: "Фото перед доставкою", trust3: "Свіжі або замінимо",
      size: "Розмір", wrap: "Пакування", qty: "Кількість", addToCart: "До кошика", photoNote: "Перед доставкою флорист надішле фото вашого букета просто сюди.",
      cart: "Кошик", cartEmpty: "Кошик порожній", cartEmptyS: "Оберіть букет — доставимо сьогодні.", toShop: "До каталогу", addMore: "Додайте приємну дрібницю",
      subtotal: "Сума", delivery: "Доставка", free: "Безкоштовно", freeFrom: "Додайте ще {n} — і доставка безкоштовна", checkout: "Оформити",
      recipient: "Отримувач", rName: "Ім’я", rNamePh: "Хто отримає квіти?", rPhone: "Телефон", rAddr: "Адреса", rAddrPh: "Вулиця, будинок, квартира",
      when: "Час доставки", cardT: "Текст листівки", cardPh: "Безкоштовна листівка від руки — залиште порожнім, якщо не треба", anon: "Анонімна доставка", anonS: "Не скажемо, від кого квіти", call: "Подзвонити перед доставкою", callS: "Кур’єр зателефонує отримувачу за 30 хв",
      payNote: "Демо: без реальної оплати. У робочій версії — Telegram Payments або посилання на оплату карткою.", pay: "Оплатити", fillIn: "Заповніть дані доставки", needSlot: "Оберіть час доставки", needFields: "Вкажіть ім’я, телефон і адресу", paid: "Оплачено — дякуємо!",
      orderNo: "Замовлення", st0: "Замовлення прийнято", st1: "Флорист збирає букет", st2: "Фото готове", st3: "Кур’єр у дорозі", st4: "Доставлено",
      st0S: "Отримали й перевірили наявність", st1S: "Добираємо найсвіжіші квіти", st2S: "Погодьте букет перед відправкою", st3S: "Приїде у вибраний інтервал", st4S: "Квіти вже в отримувача 💐",
      st0T: "Дякуємо! Замовлення прийнято", st1T: "Ваш букет уже збирають", st2T: "Подивіться на ваш букет", st3T: "Уже в дорозі!", st4T: "Доставлено 💐",
      photoT: "Фото від флориста", photoQ: "Подобається? Передамо кур’єрові, щойно погодите.", change: "Щось змінити", looksGreat: "Чудово", photoOkd: "Ви погодили", sentCourier: "Передали кур’єрові", floristWrite: "Флорист напише вам у цей чат",
      to: "Кому", orderAgain: "Замовити ще", orders: "Замовлення", delivered: "Доставлено", noOrders: "Замовлень ще немає",
      howT: "Як працює цей міні-застосунок", how1: "Відкривається з Telegram-бота крамниці — без сайту й реєстрації.", how2: "Оплата, адреса й статуси замовлення — усе в Telegram.", how3: "Крамниця отримує кожне замовлення у свою Telegram-групу.",
      inTG: "Працює всередині Telegram", inBrowser: "Перегляд у браузері — у Telegram будуть рідні кнопки й ваша тема",
      tShop: "Каталог", tCart: "Кошик", tOrders: "Замовлення",
    },
  };

  const seed = () => ({
    cat: "bouquets", cart: [], edit: null,
    d: { name: "", phone: "", addr: "", date: Core.ymd(new Date()), slot: null, card: "", anon: false, call: true },
    orders: [{ id: "SEED1", no: "P-2417", at: Date.now() - 9 * 864e5, done: true, total: 56, items: [{ id: "blush", opts: { size: "M", wrap: "blush" }, qty: 1 }, { id: "card", opts: {}, qty: 1 }], d: { name: "Olena", phone: "", addr: "Khreshchatyk 22, apt 4", date: Core.ymd(Core.addDays(new Date(), -9)), slot: "13:00", card: "Happy birthday, mom!", anon: false, call: true } }],
  });

  function logo(s) { return `<svg width="${s}" height="${s}" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#fff0f4"/><circle cx="32" cy="26" r="9" fill="#d6456e"/><circle cx="23" cy="31" r="7" fill="#f08aa8"/><circle cx="41" cy="31" r="7" fill="#f08aa8"/><path d="M32 34v20" stroke="#4f7d43" stroke-width="3" stroke-linecap="round"/><path d="M32 46c-6-1-9-5-10-9 5 0 9 3 10 9zM32 44c5-1 8-4 9-8-5 0-8 3-9 8z" fill="#6f9e5f"/></svg>`; }

  /* Telegram setup before the first render: theme colours, language, buttons */
  if (inTG) {
    document.documentElement.classList.add("tg");
    try {
      tg.ready(); tg.expand();
      const p = tg.themeParams || {}, r = document.documentElement.style;
      const map = { "--bg": p.bg_color, "--surface": p.secondary_bg_color, "--text": p.text_color, "--muted": p.hint_color, "--surface2": p.section_bg_color || p.secondary_bg_color };
      for (const [k, v] of Object.entries(map)) if (v) r.setProperty(k, v);
      if (tg.colorScheme === "dark") document.documentElement.classList.add("tg-dark");
      tg.setHeaderColor?.("bg_color"); tg.setBackgroundColor?.("bg_color");
      tg.MainButton.onClick(onMain); tg.BackButton.onClick(() => Core.back("shop"));
      if (!localStorage.getItem("demo_apps_lang") && /^(uk|ru)/.test(tg.initDataUnsafe?.user?.language_code || "")) Core.lang = "uk";
    } catch {}
  }

  Core.start({
    id: "petalia", name: "Petalia", home: "shop", state: seed, i18n, actions,
    routes: { shop, item: itemView, cart, checkout, order: orderView, orders },
    tabs: [{ route: "shop", icon: "heart", label: "tShop" }, { route: "cart", icon: "bag", label: "tCart", badge: () => cartCount() || "" }, { route: "orders", icon: "receipt", label: "tOrders", badge: () => S().orders.filter(o => stage(o) < 4).length || "" }],
    tick: r => (r === "order" || r === "shop" || r === "orders") && S().orders.some(o => stage(o) < 4),
    after: name => syncTG(name),
    splash: inTG ? null : () => `<div class="splash-logo">${logo(84)}<div class="h1">Petalia</div><div class="kick">Flowers · Telegram Mini App</div></div>`,
    about: {
      kind: { en: "Telegram Mini App · flower shop", uk: "Telegram Mini App · квіткова крамниця" },
      tagline: { en: "A shop that lives inside Telegram: customers order from the bot chat — no website, no sign-up, no app to install.", uk: "Крамниця всередині Telegram: клієнти замовляють просто з чату бота — без сайту, реєстрації й установки." },
      features: [
        { en: "Real Telegram WebApp API: theme colours, MainButton, BackButton, haptics, user name & language", uk: "Справжній Telegram WebApp API: кольори теми, MainButton, BackButton, вібрація, ім’я й мова користувача" },
        { en: "Bouquet options — the illustration changes with size and wrapping", uk: "Параметри букета — малюнок змінюється з розміром і пакуванням" },
        { en: "Delivery form with 2-hour slots, postcard text, anonymous delivery", uk: "Доставка з 2-годинними інтервалами, текстом листівки, анонімністю" },
        { en: "Photo of the bouquet before delivery — the customer approves it in the app", uk: "Фото букета перед доставкою — клієнт погоджує його в застосунку" },
        { en: "Works in any browser as a preview with imitated Telegram chrome", uk: "Працює й у браузері — з імітацією інтерфейсу Telegram" },
      ],
    },
  });

  /* browser preview: imitate the Telegram mini-app header above the app */
  if (!inTG) {
    const bar = document.createElement("div");
    bar.className = "tg-bar";
    bar.innerHTML = `<button class="tg-close" type="button">${icon("x", 16, 2.4)}<span></span></button><div class="tg-title"><b>Petalia</b><span>${"mini app"}</span></div><button class="tg-more" type="button" aria-label="Menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button>`;
    const app = document.getElementById("app"); app.parentNode.insertBefore(bar, app);
    const sync = () => { bar.querySelector(".tg-close span").textContent = Core.lang === "uk" ? "Закрити" : "Close"; bar.querySelector(".tg-title span").textContent = Core.lang === "uk" ? "міні-застосунок" : "mini app"; };
    sync(); window.addEventListener("click", () => setTimeout(sync, 0));
    bar.querySelector(".tg-close").onclick = () => Core.toast(Core.lang === "uk" ? "У Telegram ця кнопка закриває застосунок" : "In Telegram this closes the mini app", "info");
    bar.querySelector(".tg-more").onclick = () => Core.toast(Core.lang === "uk" ? "Меню бота — лише в Telegram" : "Bot menu — only inside Telegram", "info");
  }
})();
