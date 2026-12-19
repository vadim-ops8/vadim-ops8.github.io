/* Moka Lane — coffee shop ordering app (demo). */
(() => {
  const { icon, t, L, money } = Core;
  const S = () => Core.state;

  /* layer colours used by the drink illustration */
  const COL = { espresso: "#3b2416", brew: "#4a2c1a", milk: "#efe3cf", foam: "#fbf6ee", choc: "#5a3423", caramel: "#c98a3f", matcha: "#8db368", matchaMilk: "#cfe0b6", tea: "#b8742e", chai: "#d2a77a", tonic: "#e6efe9", lavender: "#d9cbe6" };
  const MILK = { whole: "#efe3cf", oat: "#e8d6b5", almond: "#efdcc4", lactose: "#f3ead9" };

  const CATS = [
    { id: "coffee", name: { en: "Coffee", uk: "Кава" } },
    { id: "cold", name: { en: "Iced", uk: "Холодні" } },
    { id: "tea", name: { en: "Tea & Matcha", uk: "Чай і матча" } },
    { id: "bakery", name: { en: "Bakery", uk: "Випічка" } },
  ];
  const D = (id, cat, en, uk, price, layers, o = {}) => ({ id, cat, name: { en, uk }, price, layers, ...o });
  const MENU = [
    D("espresso", "coffee", "Espresso", "Еспресо", 2.8, [["espresso", .3]], { shots: true, small: true, desc: { en: "Double shot of our house blend: cocoa, cherry, toasted nuts.", uk: "Подвійна порція нашого бленду: какао, вишня, підсмажені горіхи." }, kcal: 5 }),
    D("flat", "coffee", "Flat White", "Флет вайт", 4.2, [["espresso", .3], ["milk", .55], ["foam", .07]], { milk: true, shots: true, popular: true, desc: { en: "Two ristretto shots with silky micro-foam.", uk: "Дві порції ристрето з шовковистою мікропіною." }, kcal: 110 }),
    D("cappuccino", "coffee", "Cappuccino", "Капучино", 4.0, [["espresso", .25], ["milk", .4], ["foam", .25]], { milk: true, shots: true, desc: { en: "Classic balance of espresso, milk and airy foam.", uk: "Класичний баланс еспресо, молока й повітряної піни." }, kcal: 120 }),
    D("latte", "coffee", "Latte", "Лате", 4.3, [["espresso", .2], ["milk", .6], ["foam", .1]], { milk: true, shots: true, syrup: true, desc: { en: "Smooth and milky, made for adding a syrup.", uk: "М’який і молочний — ідеальний із сиропом." }, kcal: 150 }),
    D("caramel", "coffee", "Caramel Macchiato", "Карамельний макіато", 4.9, [["caramel", .08], ["milk", .5], ["espresso", .2], ["foam", .12]], { milk: true, shots: true, popular: true, desc: { en: "Vanilla milk, espresso on top and a caramel drizzle.", uk: "Ванільне молоко, еспресо зверху й карамельний топінг." }, kcal: 210 }),
    D("mocha", "coffee", "Mocha", "Мокко", 4.8, [["choc", .15], ["espresso", .2], ["milk", .45], ["foam", .1]], { milk: true, shots: true, desc: { en: "Espresso with dark Belgian chocolate and steamed milk.", uk: "Еспресо з темним бельгійським шоколадом і спіненим молоком." }, kcal: 260 }),
    D("raf", "coffee", "Lavender Raf", "Лавандовий раф", 5.2, [["lavender", .7], ["foam", .18]], { milk: true, seasonal: true, desc: { en: "Espresso whipped with cream and lavender syrup. Our winter favourite.", uk: "Еспресо, збите з вершками й лавандовим сиропом. Наш зимовий фаворит." }, kcal: 280 }),
    D("icelatte", "cold", "Iced Latte", "Айс-лате", 4.6, [["milk", .55], ["espresso", .25]], { cold: true, milk: true, shots: true, syrup: true, popular: true, desc: { en: "Espresso poured over cold milk and ice.", uk: "Еспресо на холодному молоці з льодом." }, kcal: 130 }),
    D("coldbrew", "cold", "Cold Brew", "Колд брю", 4.2, [["brew", .8]], { cold: true, syrup: true, desc: { en: "Steeped for 18 hours. Smooth, low acidity, naturally sweet.", uk: "Настоюється 18 годин. М’який, з низькою кислотністю й природною солодкістю." }, kcal: 10 }),
    D("tonic", "cold", "Espresso Tonic", "Еспресо-тонік", 4.9, [["tonic", .6], ["espresso", .22]], { cold: true, shots: true, desc: { en: "Sparkling tonic, orange peel and a floating espresso shot.", uk: "Тонік, апельсинова цедра й еспресо, що «пливе» зверху." }, kcal: 70 }),
    D("icematcha", "cold", "Iced Matcha Latte", "Айс-матча-лате", 5.2, [["milk", .45], ["matcha", .35]], { cold: true, milk: true, syrup: true, desc: { en: "Ceremonial-grade matcha over oat milk and ice.", uk: "Церемоніальна матча на вівсяному молоці з льодом." }, kcal: 140 }),
    D("matcha", "tea", "Matcha Latte", "Матча-лате", 4.9, [["matchaMilk", .75], ["foam", .12]], { milk: true, syrup: true, desc: { en: "Whisked matcha and steamed milk. Calm energy.", uk: "Збита матча й спінене молоко. Спокійна енергія." }, kcal: 160 }),
    D("chai", "tea", "Chai Latte", "Чай-лате", 4.5, [["chai", .75], ["foam", .12]], { milk: true, desc: { en: "House-made masala chai with cinnamon, cardamom and clove.", uk: "Масала-чай власного приготування з корицею, кардамоном і гвоздикою." }, kcal: 190 }),
    D("earl", "tea", "Earl Grey", "Ерл Грей", 3.2, [["tea", .82]], { desc: { en: "Black tea with bergamot. Served in a pot.", uk: "Чорний чай із бергамотом. Подаємо в чайнику." }, kcal: 0 }),
    D("croissant", "bakery", "Butter Croissant", "Масляний круасан", 3.4, null, { food: "croissant", popular: true, desc: { en: "Laminated 27 times. Baked every morning at 6.", uk: "27 шарів тіста. Випікаємо щоранку о 6:00." }, kcal: 260 }),
    D("pistachio", "bakery", "Pistachio Croissant", "Фісташковий круасан", 4.6, null, { food: "croissantP", seasonal: true, desc: { en: "Filled with pistachio cream and topped with crushed nuts.", uk: "З фісташковим кремом і подрібненими горіхами." }, kcal: 390 }),
    D("roll", "bakery", "Cinnamon Roll", "Булочка з корицею", 3.9, null, { food: "roll", desc: { en: "Soft, sticky and finished with cream-cheese glaze.", uk: "М’яка, тягуча, з глазур’ю з вершкового сиру." }, kcal: 410 }),
    D("cheesecake", "bakery", "Basque Cheesecake", "Баскський чизкейк", 5.2, null, { food: "cake", desc: { en: "Burnt top, creamy middle. Gluten-free.", uk: "Карамелізований верх, кремова серединка. Без глютену." }, kcal: 450 }),
    D("cookie", "bakery", "Chocolate Cookie", "Шоколадне печиво", 2.6, null, { food: "cookie", desc: { en: "Brown butter, sea salt and 70% chocolate chunks.", uk: "Підсмажене масло, морська сіль і шматочки шоколаду 70 %." }, kcal: 220 }),
  ];
  const item = id => MENU.find(m => m.id === id);
  const SIZES = [{ id: "S", ml: 250, add: 0 }, { id: "M", ml: 350, add: .5 }, { id: "L", ml: 450, add: 1 }];
  const MILKS = [{ id: "whole", name: { en: "Whole", uk: "Звичайне" }, add: 0 }, { id: "oat", name: { en: "Oat", uk: "Вівсяне" }, add: .6 }, { id: "almond", name: { en: "Almond", uk: "Мигдальне" }, add: .6 }, { id: "lactose", name: { en: "Lactose-free", uk: "Безлактозне" }, add: .4 }];
  const SYRUPS = [{ id: "none", name: { en: "None", uk: "Без сиропу" }, add: 0 }, { id: "vanilla", name: { en: "Vanilla", uk: "Ваніль" }, add: .5, c: "#e9d29a" }, { id: "caramel", name: { en: "Caramel", uk: "Карамель" }, add: .5, c: "#c98a3f" }, { id: "hazelnut", name: { en: "Hazelnut", uk: "Лісовий горіх" }, add: .5, c: "#a0703f" }];
  const SHOPS = [{ id: "old", name: { en: "Old Town", uk: "Старе місто" }, addr: { en: "12 Linden Street", uk: "вул. Липова, 12" }, km: .4 }, { id: "river", name: { en: "Riverside", uk: "Набережна" }, addr: { en: "3 Harbour Walk", uk: "Портова алея, 3" }, km: 1.8 }];
  const REWARDS = [
    { stars: 50, name: { en: "Free syrup or extra shot", uk: "Безкоштовний сироп або додатковий шот" } },
    { stars: 100, name: { en: "Any drink, any size", uk: "Будь-який напій будь-якого розміру" } },
    { stars: 150, name: { en: "Drink + pastry", uk: "Напій + випічка" } },
  ];

  const defaults = m => ({ size: m.small || m.food ? null : "M", milk: m.milk ? "whole" : null, shots: m.shots ? (m.small ? 2 : 1) : null, syrup: m.syrup ? "none" : null, ice: m.cold ? "regular" : null });
  const unitPrice = (m, o) => m.price + (SIZES.find(s => s.id === o.size)?.add || 0) + (MILKS.find(x => x.id === o.milk)?.add || 0) + (o.shots && m.shots ? Math.max(0, o.shots - (m.small ? 2 : 1)) * .8 : 0) + (SYRUPS.find(x => x.id === o.syrup)?.add || 0);
  const optText = (m, o) => [o.size && `${o.size} · ${SIZES.find(s => s.id === o.size).ml} ${Core.lang === "uk" ? "мл" : "ml"}`, o.milk && o.milk !== "whole" && L(MILKS.find(x => x.id === o.milk).name) + (Core.lang === "uk" ? " молоко" : " milk"),
    o.shots && m.shots && o.shots !== (m.small ? 2 : 1) && `${o.shots} ${Core.plural(o.shots, { en: ["shot", "shots"], uk: ["шот", "шоти", "шотів"] })}`, o.syrup && o.syrup !== "none" && L(SYRUPS.find(x => x.id === o.syrup).name), o.ice === "light" && t("lightIce")].filter(Boolean).join(" · ");
  const starsW = (n, wordOnly) => (wordOnly ? "" : n + " ") + Core.plural(n, { en: ["star", "stars"], uk: ["зірка", "зірки", "зірок"] });
  const bagCount = () => S().bag.reduce((a, b) => a + b.qty, 0);
  const bagSum = () => S().bag.reduce((a, b) => a + unitPrice(item(b.id), b.opts) * b.qty, 0);

  /* ---------- illustrations ---------- */
  function art(m, o = defaults(m), big = false) {
    if (m.food) return food(m.food);
    const k = (o.size === "S" ? .88 : o.size === "L" ? 1.1 : 1) * (m.small ? .62 : 1);
    const top = 112 - 92 * k, x0 = 50 - 30 * (m.small ? .78 : 1), x1 = 100 - x0, bx0 = x0 + 8, bx1 = x1 - 8;
    const glass = `M${x0} ${top} L${x1} ${top} L${bx1} 112 L${bx0} 112 Z`;
    let layers = m.layers.map(([kind, f]) => [kind === "milk" ? (MILK[o.milk] || COL.milk) : COL[kind], f, kind]);
    if (o.shots && m.shots) { const base = m.small ? 2 : 1; layers = layers.map(l => l[2] === "espresso" ? [l[0], l[1] * (1 + (o.shots - base) * .35), l[2]] : l); }
    const syr = SYRUPS.find(s => s.id === o.syrup && s.c); if (syr) layers.unshift([syr.c, .07, "syrup"]);
    const H = 112 - top, uid = "g" + Math.round(Core.rand(m.id + JSON.stringify(o)) * 1e6);
    let y = 112, bands = "";
    for (const [c, f] of layers) { const h = H * f; y -= h; bands += `<rect x="0" y="${y.toFixed(1)}" width="100" height="${(h + .6).toFixed(1)}" fill="${c}"/>`; }
    const ice = m.cold ? Array.from({ length: o.ice === "light" ? 2 : 4 }, (_, i) => `<rect x="${32 + (i % 2) * 18 + (i > 1 ? 6 : 0)}" y="${top + 10 + i * 13}" width="17" height="15" rx="4" fill="#fff" opacity=".42" transform="rotate(${(i * 23) % 40 - 15} ${40 + (i % 2) * 18} ${top + 18 + i * 13})"/>`).join("") : "";
    const steam = !m.cold ? `<g class="steam" stroke="var(--steam)" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M42 ${top - 6}c-4-6 4-9 0-15"/><path d="M52 ${top - 4}c-4-6 4-9 0-15"/><path d="M62 ${top - 6}c-4-6 4-9 0-15"/></g>` : "";
    return `<svg viewBox="0 0 100 120" class="cup ${big ? "big" : ""}"><defs><clipPath id="${uid}"><path d="${glass}"/></clipPath></defs>
      <ellipse cx="50" cy="114" rx="34" ry="4" fill="#000" opacity=".08"/>${steam}
      <g clip-path="url(#${uid})"><rect width="100" height="120" fill="#fff" opacity=".35"/><g class="fill">${bands}</g>${ice}</g>
      <path d="${glass}" fill="none" stroke="var(--glass)" stroke-width="2"/><path d="M${x0 + 6} ${top + 6} L${bx0 + 4} 104" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>
      ${m.cold ? `<path d="M58 ${top - 14} L52 ${top + 30}" stroke="#2f6b5a" stroke-width="4" stroke-linecap="round"/>` : ""}</svg>`;
  }
  function food(kind) {
    const plate = `<ellipse cx="50" cy="96" rx="42" ry="11" fill="#fff"/><ellipse cx="50" cy="96" rx="42" ry="11" fill="none" stroke="var(--glass)" stroke-width="1.5"/>`;
    const k = {
      croissant: `<path d="M14 82c4-22 18-34 36-34s32 12 36 34c-8-6-16-4-20 2-3-10-9-14-16-14s-13 4-16 14c-4-6-12-8-20-2z" fill="#d99a4e"/><path d="M34 70c4-8 9-12 16-12s12 4 16 12M24 76c3-5 7-8 11-9M76 76c-3-5-7-8-11-9" stroke="#a8692b" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
      croissantP: `<path d="M14 82c4-22 18-34 36-34s32 12 36 34c-8-6-16-4-20 2-3-10-9-14-16-14s-13 4-16 14c-4-6-12-8-20-2z" fill="#d99a4e"/><path d="M28 66c6-8 14-11 22-11s16 3 22 11c-6-3-14-4-22-4s-16 1-22 4z" fill="#9bbd5c"/>${[30, 40, 50, 60, 70].map((x, i) => `<circle cx="${x}" cy="${60 - (i % 2) * 3}" r="2" fill="#6f9a3a"/>`).join("")}`,
      roll: `<circle cx="50" cy="72" r="27" fill="#d49a5c"/><path d="M50 72m-4 0a4 4 0 1 1 8 0a9 9 0 1 1-18 0a14 14 0 1 1 28 0a19 19 0 1 1-38 0" stroke="#8a5428" stroke-width="3" fill="none"/><path d="M30 62c6-8 30-10 40 0-8 3-30 4-40 0z" fill="#fff" opacity=".85"/>`,
      cake: `<path d="M18 88 82 88 82 62 18 62z" fill="#f2deb1"/><path d="M18 62 82 62 76 52 24 52z" fill="#6b3b1d"/><path d="M18 62h64" stroke="#3d2010" stroke-width="2"/>`,
      cookie: `<circle cx="50" cy="74" r="28" fill="#c98f52"/>${[[40, 64], [58, 62], [48, 80], [64, 78], [36, 80], [52, 70]].map(([x, y]) => `<rect x="${x - 3.5}" y="${y - 3}" width="7" height="6" rx="1.5" fill="#4a2817"/>`).join("")}<circle cx="44" cy="70" r="1" fill="#fff"/><circle cx="60" cy="72" r="1" fill="#fff"/>`,
    }[kind];
    return `<svg viewBox="0 0 100 120" class="cup">${plate}${k}</svg>`;
  }

  /* ---------- screens ---------- */
  const bagBtn = () => `<button class="icon-btn" data-go="bag" aria-label="${t("bag")}">${icon("bag", 21)}${bagCount() ? `<span class="dot">${bagCount()}</span>` : ""}</button>`;
  const greet = () => t(new Date().getHours() < 12 ? "gMorning" : new Date().getHours() < 18 ? "gDay" : "gEvening");
  const tile = m => `<div class="tile"><button class="tile-art" data-go="item/${m.id}">${art(m)}</button>
      <button class="tile-txt" data-go="item/${m.id}"><b>${L(m.name)}</b><span>${money(m.price)}</span></button>
      <button class="add" data-act="quickAdd" data-id="${m.id}" aria-label="${t("add")}">${icon("plus", 18, 2.6)}</button></div>`;
  const bagDock = () => bagCount() ? `<button class="bagbar" data-go="bag"><span class="n">${bagCount()}</span><span class="grow">${t("viewBag")}</span><b>${money(bagSum())}</b></button>` : "";

  function home() {
    const active = S().orders.find(o => stage(o) < 3);
    const last = S().orders[0];
    const stars = S().stars, next = REWARDS.find(r => r.stars > stars) || REWARDS[2];
    return {
      body: `<header class="hdr"><div class="brand">${logo(30)}<span>Moka Lane</span></div>${Core.langChip()}${bagBtn()}</header>
      <div class="pad"><div class="h1 greet">${greet()},<br><i>${t("name")}</i></div></div>
      ${active ? `<div class="pad" style="margin-top:16px"><button class="live card" data-go="order/${active.id}"><span class="pulse"></span><div class="grow"><b>${t(["stReceived", "stBrewing", "stReady"][stage(active)])}</b><div class="muted small">${t("orderNo")} ${active.no} · ${L(SHOPS.find(s => s.id === active.shop).name)}</div></div>${icon("right", 20)}</button></div>` : ""}
      <div class="pad" style="margin-top:18px"><button class="stars-card" data-go="rewards">
        <div class="row between"><span class="kick">${t("rewards")}</span>${icon("star", 18, 0)}</div>
        <div class="big"><b>${stars}</b> ${starsW(stars, true)}</div>
        <div class="bar"><i style="width:${Math.min(100, stars / next.stars * 100)}%"></i></div>
        <div class="small">${stars >= 150 ? t("maxReward") : t("toNext", { n: starsW(next.stars - stars), r: L(next.name).toLowerCase() })}</div></button></div>
      <section class="sec"><div class="sec-h"><h2>${t("seasonal")}</h2></div>
        <div class="hscroll" data-sx="season">${MENU.filter(m => m.seasonal).map(m => `<button class="season" data-go="item/${m.id}">${art(m)}<div><span class="badge">${icon("snow", 12)}${t("winter")}</span><b>${L(m.name)}</b><span class="muted small">${L(m.desc)}</span><span class="price">${money(m.price)}</span></div></button>`).join("")}</div></section>
      ${last ? `<section class="sec"><div class="sec-h"><h2>${t("orderAgain")}</h2><button data-go="orders">${t("history")}</button></div>
        <div class="pad"><div class="card again"><div class="arts">${last.items.slice(0, 3).map(b => art(item(b.id), b.opts)).join("")}</div><div class="grow"><b class="ell">${last.items.map(b => L(item(b.id).name)).join(", ")}</b><div class="muted small">${money(last.total)}</div></div><button class="btn sm" data-act="reorder" data-id="${last.id}">${icon("refresh", 16)}${t("repeat")}</button></div></div></section>` : ""}
      <section class="sec"><div class="sec-h"><h2>${t("popular")}</h2><button data-go="menu">${t("fullMenu")}</button></div>
        <div class="grid pad">${MENU.filter(m => m.popular).map(tile).join("")}</div></section>`,
      dock: bagDock(),
    };
  }

  function menu() {
    const q = (S().q || "").trim().toLowerCase(), cat = S().cat;
    const list = MENU.filter(m => q ? (m.name.en + m.name.uk).toLowerCase().includes(q) : m.cat === cat);
    return {
      body: `<header class="hdr"><div class="title left h2">${t("menu")}</div>${Core.langChip()}${bagBtn()}</header>
        <div class="pad"><label class="search">${icon("search", 19)}<input data-model="q" data-live placeholder="${t("searchPh")}" value="${Core.esc(S().q || "")}"></label></div>
        ${q ? "" : `<div class="hscroll cats" data-sx="cats">${CATS.map(c => `<button class="chip ${c.id === cat ? "on" : ""}" data-act="cat" data-id="${c.id}">${L(c.name)}</button>`).join("")}</div>`}
        <div class="grid pad" style="margin-top:14px">${list.map(tile).join("") || `<div class="empty" style="grid-column:1/-1">${icon("search", 44)}<div class="h2">${t("nothing")}</div></div>`}</div>`,
      dock: bagDock(),
    };
  }

  function itemView(id) {
    const m = item(id); if (!m) return menu();
    const o = S().edit?.id === id ? S().edit.opts : (S().edit = { id, opts: defaults(m), qty: 1 }).opts;
    const qty = S().edit.qty, price = unitPrice(m, o) * qty;
    const opt = (key, val, label, extra) => `<button class="opt ${o[key] === val ? "on" : ""}" data-act="opt" data-k="${key}" data-v="${val}"><span>${label}</span>${extra ? `<small>${extra}</small>` : ""}</button>`;
    const group = (title, html) => `<div class="group"><div class="kick">${title}</div><div class="opts">${html}</div></div>`;
    return {
      tabs: false,
      body: `<div class="item-hero ${m.food ? "food" : ""}"><div class="hdr transparent"><button class="icon-btn" data-back="menu">${icon("left")}</button><div class="grow"></div><button class="icon-btn ${S().fav.includes(id) ? "faved" : ""}" data-act="fav" data-id="${id}">${icon("heart", 20)}</button></div>${art(m, o, true)}</div>
        <div class="pad item-body">
          <div class="row between"><div class="h1">${L(m.name)}</div>${m.seasonal ? `<span class="badge">${t("winter")}</span>` : ""}</div>
          <p class="muted" style="margin-top:6px">${L(m.desc)}</p><div class="tiny muted" style="margin-top:6px">${m.kcal} ${Core.lang === "uk" ? "ккал" : "kcal"}</div>
          ${o.size ? group(t("size"), SIZES.map(s => opt("size", s.id, s.id, `${s.ml} ${Core.lang === "uk" ? "мл" : "ml"}${s.add ? " · +" + money(s.add) : ""}`)).join("")) : ""}
          ${o.milk ? group(t("milk"), MILKS.map(x => opt("milk", x.id, L(x.name), x.add ? "+" + money(x.add) : "")).join("")) : ""}
          ${o.shots ? `<div class="group row between"><div><div class="kick">${t("shots")}</div><div class="small muted">${t("shotHint")}</div></div><div class="qty"><button data-act="shots" data-d="-1">${icon("minus", 16)}</button><span>${o.shots}</span><button data-act="shots" data-d="1">${icon("plus", 16)}</button></div></div>` : ""}
          ${o.syrup ? group(t("syrup"), SYRUPS.map(x => opt("syrup", x.id, L(x.name), x.add ? "+" + money(x.add) : "")).join("")) : ""}
          ${o.ice ? group(t("ice"), opt("ice", "regular", t("regularIce")) + opt("ice", "light", t("lightIce"))) : ""}
        </div>`,
      dock: `<div class="row"><div class="qty big"><button data-act="qty" data-d="-1">${icon("minus", 18)}</button><span>${qty}</span><button data-act="qty" data-d="1">${icon("plus", 18)}</button></div>
        <button class="btn grow" data-act="addEdit">${t("addToBag")} <span class="sub">· ${money(price)}</span></button></div>`,
    };
  }

  function bag() {
    const b = S().bag, sub = bagSum(), can = S().stars >= 100 && b.some(x => !item(x.id).food);
    const cheapest = can ? Math.min(...b.filter(x => !item(x.id).food).map(x => unitPrice(item(x.id), x.opts))) : 0;
    const disc = S().useStars && can ? cheapest : 0, total = Math.max(0, sub - disc);
    if (!b.length) return { tabs: false, body: `${Core.header({ title: t("bag"), back: "menu" })}<div class="empty">${icon("bag", 56)}<div class="h2">${t("bagEmpty")}</div><p>${t("bagEmptySub")}</p><button class="btn" style="margin-top:18px" data-go="menu">${t("browse")}</button></div>` };
    const slots = ["asap", 15, 30, 45];
    return {
      tabs: false,
      body: `${Core.header({ title: t("bag"), back: "menu" })}
        <div class="pad stack">
          <div class="list">${b.map((x, i) => { const m = item(x.id); return `<div class="item bag-row"><div class="mini">${art(m, x.opts)}</div><div class="grow"><b>${L(m.name)}</b><div class="muted tiny">${optText(m, x.opts) || "&nbsp;"}</div><div class="price small">${money(unitPrice(m, x.opts) * x.qty)}</div></div>
            <div class="qty"><button data-act="bagQty" data-i="${i}" data-d="-1">${x.qty === 1 ? icon("trash", 15) : icon("minus", 15)}</button><span>${x.qty}</span><button data-act="bagQty" data-i="${i}" data-d="1">${icon("plus", 15)}</button></div></div>`; }).join("")}</div>
          <div class="kick" style="margin-top:8px">${t("pickupAt")}</div>
          <div class="list">${SHOPS.map(s => `<button class="item pick ${S().shop === s.id ? "on" : ""}" data-act="shop" data-id="${s.id}"><span class="ic">${icon("pin", 19)}</span><div class="grow"><b>${L(s.name)}</b><div class="muted tiny">${L(s.addr)} · ${String(s.km).replace(".", Core.lang === "uk" ? "," : ".")} ${Core.lang === "uk" ? "км" : "km"}</div></div><span class="radio"></span></button>`).join("")}</div>
          <div class="kick" style="margin-top:8px">${t("when")}</div>
          <div class="chips">${slots.map(s => `<button class="chip ${S().when === s ? "on" : ""}" data-act="when" data-v="${s}">${s === "asap" ? t("asap") : Core.time(Date.now() + s * 6e4)}</button>`).join("")}</div>
          ${can ? `<button class="toggle-row ${S().useStars ? "on" : ""}" data-act="useStars"><span class="ic">${icon("star", 19, 0)}</span><span class="grow"><b>${t("useStars")}</b><span class="muted tiny" style="display:block">${t("useStarsSub")}</span></span><span class="switch"></span></button>` : ""}
          <div class="card sums"><div class="row between"><span class="muted">${t("subtotal")}</span><span>${money(sub)}</span></div>
            ${disc ? `<div class="row between ok"><span>${t("reward")}</span><span>−${money(disc)}</span></div>` : ""}
            <div class="row between"><span class="muted">${t("earn")}</span><span>+${Math.round(total)} ${icon("star", 13, 0)}</span></div>
            <div class="row between total"><b>${t("total")}</b><b>${money(total)}</b></div></div>
          <button class="item card pay" data-act="fake" data-msg="payMsg"><span class="ic">${icon("card", 19)}</span><span class="grow">Visa •••• 4242</span>${icon("right", 18)}</button>
        </div>`,
      dock: `<button class="btn block" data-act="place" data-total="${total}" data-disc="${disc}">${t("placeOrder")} <span class="sub">· ${money(total)}</span></button>`,
    };
  }

  /* order status is derived from time — demo runs fast: brewing after 6 s, ready after 26 s */
  const stage = o => { const s = (Date.now() - o.at) / 1000; return o.done || s > 26 ? (o.picked ? 3 : 2) : s > 6 ? 1 : 0; };
  function orderView(id) {
    const o = S().orders.find(x => x.id === id); if (!o) return orders();
    const st = Math.min(stage(o), 2), el = (Date.now() - o.at) / 1000, pct = Math.min(1, el / 26);
    const ready = o.when === "asap" ? o.at + 10 * 6e4 : o.at + o.when * 6e4;
    const steps = [["stReceived", "receipt"], ["stBrewing", "cup"], ["stReady", "bag"]];
    return {
      tabs: false,
      body: `${Core.header({ title: t("orderNo") + " " + o.no, back: "home" })}
        <div class="pad">
          <div class="ring-wrap"><svg viewBox="0 0 120 120" class="ring"><circle cx="60" cy="60" r="52" stroke="var(--surface2)" stroke-width="8" fill="none"/>
            <circle cx="60" cy="60" r="52" stroke="var(--accent)" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${(326.7 * pct).toFixed(1)} 400" transform="rotate(-90 60 60)"/></svg>
            <div class="ring-in">${st === 2 ? icon("check", 44, 2.6) : art(item(o.items[0].id), o.items[0].opts)}</div></div>
          <div style="text-align:center"><div class="h1">${t(steps[st][0] + "T")}</div><p class="muted" style="margin-top:6px">${st === 2 ? t("readySub", { shop: L(SHOPS.find(s => s.id === o.shop).name) }) : t("readyBy", { time: Core.time(ready) })}</p></div>
          <div class="card" style="margin-top:22px"><div class="timeline">${steps.map(([k, ic], i) => `<div class="tl ${i < st || st === 2 ? "done" : i === st ? "now" : ""}"><span class="node">${icon(i < st || st === 2 ? "check" : ic, 15, 2.6)}</span><div><b>${t(k)}</b><div class="muted tiny">${t(k + "S")}</div></div></div>`).join("")}</div></div>
          <div class="card pickup-code"><div class="muted small">${t("showCode")}</div><div class="code">${o.no}</div></div>
          <div class="list" style="margin-top:14px">${o.items.map(x => `<div class="item"><div class="mini">${art(item(x.id), x.opts)}</div><div class="grow"><b>${x.qty}× ${L(item(x.id).name)}</b><div class="muted tiny">${optText(item(x.id), x.opts)}</div></div></div>`).join("")}
            <div class="item"><span class="grow b">${t("total")}</span><b>${money(o.total)}</b></div></div>
        </div>`,
      dock: st === 2 && !o.picked ? `<button class="btn block" data-act="picked" data-id="${o.id}">${icon("check", 19)}${t("gotIt")}</button>` : "",
    };
  }

  function orders() {
    const list = S().orders;
    return `${Core.header({ title: t("orders"), left: true, right: Core.langChip() })}
      <div class="pad stack">${list.length ? list.map(o => `<div class="card ord">
        <div class="row between"><div><b>${t("orderNo")} ${o.no}</b><div class="muted tiny">${Core.date(o.at, { day: "numeric", month: "short" })}, ${Core.time(o.at)} · ${L(SHOPS.find(s => s.id === o.shop).name)}</div></div>
          ${stage(o) < 2 ? `<span class="badge">${t("inProgress")}</span>` : stage(o) === 2 ? `<span class="badge ok">${t("stReady")}</span>` : `<span class="badge mute">${t("completed")}</span>`}</div>
        <div class="row" style="margin-top:12px"><div class="arts">${o.items.slice(0, 4).map(x => art(item(x.id), x.opts)).join("")}</div><div class="grow"></div><b>${money(o.total)}</b></div>
        <div class="grid2" style="margin-top:12px"><button class="btn line sm" data-go="order/${o.id}">${t("details")}</button><button class="btn sm" data-act="reorder" data-id="${o.id}">${icon("refresh", 16)}${t("repeat")}</button></div>
      </div>`).join("") : `<div class="empty">${icon("receipt", 52)}<div class="h2">${t("noOrders")}</div><button class="btn" style="margin-top:18px" data-go="menu">${t("browse")}</button></div>`}</div>`;
  }

  function rewards() {
    const s = S().stars;
    return `${Core.header({ title: t("rewards"), left: true, right: Core.langChip() })}
      <div class="pad">
        <div class="loyal-card"><div class="row between"><span>${logo(34, "#fff")}</span><span class="kick">${t("member")}</span></div>
          <div class="big"><b>${s}</b> ${icon("star", 26, 0)}</div><div class="small">${t("name2")}</div>
          <div class="track">${REWARDS.map(r => `<i style="left:${r.stars / 150 * 100}%" class="${s >= r.stars ? "on" : ""}"><span>${r.stars}</span></i>`).join("")}<b style="width:${Math.min(100, s / 150 * 100)}%"></b></div></div>
        <div class="kick" style="margin:22px 0 10px">${t("redeem")}</div>
        <div class="list">${REWARDS.map(r => `<div class="item"><span class="ic">${icon(r.stars === 50 ? "plus" : r.stars === 100 ? "cup" : "gift", 19)}</span><div class="grow"><b>${L(r.name)}</b><div class="muted tiny">${starsW(r.stars)}</div></div>${s >= r.stars ? `<span class="badge ok">${t("available")}</span>` : `<span class="badge mute">−${r.stars - s}</span>`}</div>`).join("")}</div>
        <div class="kick" style="margin:22px 0 10px">${t("how")}</div>
        <div class="grid3 how"><div class="card">${icon("cup", 22)}<span class="tiny">${t("how1")}</span></div><div class="card">${icon("star", 22)}<span class="tiny">${t("how2")}</span></div><div class="card">${icon("gift", 22)}<span class="tiny">${t("how3")}</span></div></div>
        <div class="list" style="margin-top:18px">${Core.langRow()}${Core.resetRow()}</div>
      </div>`;
  }

  /* ---------- actions ---------- */
  const actions = {
    cat({ id }) { Core.set(s => s.cat = id); },
    quickAdd({ id }) { const m = item(id); addToBag(id, defaults(m), 1); Core.toast(t("added", { x: L(m.name) })); },
    opt({ k, v }) { Core.set(s => s.edit.opts[k] = v); },
    shots({ d }) { Core.set(s => s.edit.opts.shots = Math.min(4, Math.max(1, s.edit.opts.shots + +d))); },
    qty({ d }) { Core.set(s => s.edit.qty = Math.min(9, Math.max(1, s.edit.qty + +d))); },
    fav({ id }) { Core.set(s => { const i = s.fav.indexOf(id); i < 0 ? s.fav.push(id) : s.fav.splice(i, 1); }); Core.toast(t(S().fav.includes(id) ? "faved" : "unfaved"), "heart"); },
    addEdit() { const e = S().edit; addToBag(e.id, { ...e.opts }, e.qty); Core.toast(t("added", { x: L(item(e.id).name) })); Core.state.edit = null; Core.back("menu"); },
    bagQty({ i, d }) { Core.set(s => { s.bag[i].qty += +d; if (s.bag[i].qty < 1) s.bag.splice(i, 1); }); },
    shop({ id }) { Core.set(s => s.shop = id); },
    when({ v }) { Core.set(s => s.when = v === "asap" ? "asap" : +v); },
    useStars() { Core.set(s => s.useStars = !s.useStars); },
    place({ total, disc }) {
      const id = Core.uid(), no = "M-" + (100 + Math.floor(Math.random() * 900));
      Core.set(s => { s.orders.unshift({ id, no, at: Date.now(), items: s.bag, total: +total, shop: s.shop, when: s.when }); s.stars += Math.round(+total) - (+disc ? 100 : 0); s.bag = []; s.useStars = false; });
      Core.go("order/" + id);
    },
    picked({ id }) { Core.set(s => { const o = s.orders.find(x => x.id === id); o.picked = true; o.done = true; }); Core.toast(t("enjoy"), "cup"); Core.go("home"); },
    reorder({ id }) { const o = S().orders.find(x => x.id === id); o.items.forEach(x => addToBag(x.id, { ...x.opts }, x.qty)); Core.go("bag"); },
    fake({ msg }) { Core.toast(t(msg), "info"); },
  };
  function addToBag(id, opts, qty) {
    Core.set(s => { const same = s.bag.find(b => b.id === id && JSON.stringify(b.opts) === JSON.stringify(opts)); same ? same.qty += qty : s.bag.push({ id, opts, qty }); });
  }

  const i18n = {
    en: {
      gMorning: "Good morning", gDay: "Good afternoon", gEvening: "Good evening", name: "Sofia", name2: "Sofia Bennett", member: "Gold member",
      rewards: "Rewards", stars: "stars", toNext: "{n} to {r}", maxReward: "You can redeem any reward!", seasonal: "Winter specials", winter: "Winter",
      orderAgain: "Order again", history: "History", repeat: "Repeat", popular: "Popular", fullMenu: "Full menu", add: "Add", viewBag: "View bag",
      menu: "Menu", searchPh: "Search drinks & pastries", nothing: "Nothing found", added: "{x} added to bag", bag: "Your bag",
      size: "Size", milk: "Milk", shots: "Espresso shots", shotHint: "+$0.80 per extra shot", syrup: "Syrup", ice: "Ice", regularIce: "Regular", lightIce: "Light ice",
      addToBag: "Add to bag", faved: "Saved to favourites", unfaved: "Removed from favourites",
      bagEmpty: "Your bag is empty", bagEmptySub: "Time for a coffee? Pick something warm.", browse: "Browse menu",
      pickupAt: "Pick up at", when: "Pick-up time", asap: "ASAP · ~10 min", useStars: "Use 100 stars", useStarsSub: "Your cheapest drink is on us",
      subtotal: "Subtotal", reward: "Reward", earn: "You'll earn", placeOrder: "Place order", payMsg: "Payment methods — demo only",
      orderNo: "Order", stReceived: "Order received", stBrewing: "Being prepared", stReady: "Ready for pickup",
      stReceivedS: "We've sent it to the barista", stBrewingS: "Your barista is on it", stReadyS: "Grab it from the pickup counter",
      stReceivedT: "Got your order!", stBrewingT: "Brewing now…", stReadyT: "It's ready!", readyBy: "Estimated ready at {time}", readySub: "Pick it up at the counter in {shop}.",
      showCode: "Show this code at the counter", gotIt: "I've picked it up", enjoy: "Enjoy your coffee!",
      orders: "Orders", inProgress: "In progress", completed: "Completed", details: "Details", noOrders: "No orders yet",
      redeem: "Redeem", available: "Available", how: "How it works", how1: "Order in the app", how2: "Earn 1 star per $1", how3: "Swap stars for treats",
      tHome: "Home", tMenu: "Menu", tRewards: "Rewards", tOrders: "Orders",
    },
    uk: {
      gMorning: "Доброго ранку", gDay: "Добрий день", gEvening: "Добрий вечір", name: "Софіє", name2: "Софія Бондар", member: "Золотий рівень",
      rewards: "Бонуси", stars: "зірок", toNext: "Ще {n} — і {r}", maxReward: "Можна обміняти будь-яку винагороду!", seasonal: "Зимові новинки", winter: "Зима",
      orderAgain: "Замовити знову", history: "Історія", repeat: "Повторити", popular: "Популярне", fullMenu: "Усе меню", add: "Додати", viewBag: "Кошик",
      menu: "Меню", searchPh: "Пошук напоїв і випічки", nothing: "Нічого не знайдено", added: "{x} — у кошику", bag: "Кошик",
      size: "Розмір", milk: "Молоко", shots: "Порції еспресо", shotHint: "+0,80 $ за кожен додатковий шот", syrup: "Сироп", ice: "Лід", regularIce: "Звичайно", lightIce: "Менше льоду",
      addToBag: "До кошика", faved: "Додано в улюблене", unfaved: "Видалено з улюбленого",
      bagEmpty: "Кошик порожній", bagEmptySub: "Час для кави? Оберіть щось тепле.", browse: "До меню",
      pickupAt: "Забрати в кав’ярні", when: "Час самовивозу", asap: "Якнайшвидше · ~10 хв", useStars: "Використати 100 зірок", useStarsSub: "Найдешевший напій — за наш рахунок",
      subtotal: "Сума", reward: "Винагорода", earn: "Ви отримаєте", placeOrder: "Замовити", payMsg: "Способи оплати — лише демо",
      orderNo: "Замовлення", stReceived: "Замовлення прийнято", stBrewing: "Готуємо", stReady: "Можна забирати",
      stReceivedS: "Передали баристі", stBrewingS: "Бариста вже готує", stReadyS: "Заберіть на стійці видачі",
      stReceivedT: "Замовлення прийнято!", stBrewingT: "Уже готуємо…", stReadyT: "Готово!", readyBy: "Орієнтовно буде готово о {time}", readySub: "Заберіть на стійці в кав’ярні «{shop}».",
      showCode: "Покажіть цей код на стійці", gotIt: "Я забрав(-ла) замовлення", enjoy: "Смачної кави!",
      orders: "Замовлення", inProgress: "Готується", completed: "Виконано", details: "Деталі", noOrders: "Замовлень ще немає",
      redeem: "Обміняти", available: "Доступно", how: "Як це працює", how1: "Замовляйте в додатку", how2: "1 зірка за кожен $1", how3: "Обмінюйте зірки на смаколики",
      tHome: "Головна", tMenu: "Меню", tRewards: "Бонуси", tOrders: "Замовлення",
    },
  };

  const seed = () => ({
    cat: "coffee", q: "", bag: [], edit: null, fav: [], shop: "old", when: "asap", useStars: false, stars: 112,
    orders: [{ id: "SEED01", no: "M-417", at: Date.now() - 3 * 864e5, items: [{ id: "flat", opts: { size: "M", milk: "oat", shots: 1, syrup: null, ice: null }, qty: 1 }, { id: "croissant", opts: defaults(item("croissant")), qty: 1 }], total: 8.2, shop: "old", when: "asap", done: true, picked: true }],
  });

  function logo(s, c = "var(--brown)") {
    return `<svg width="${s}" height="${s}" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="${c}"/><path d="M11 17h15v5a7.5 7.5 0 0 1-15 0z" fill="var(--bg)"/><path d="M26 18.5h2a3 3 0 0 1 0 6h-2" fill="none" stroke="var(--bg)" stroke-width="2"/><path d="M15 9.5c-1.4 2 1.4 3 0 5M20 9.5c-1.4 2 1.4 3 0 5" stroke="var(--accent)" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
  }

  Core.start({
    id: "cafe", name: "Moka Lane", home: "home", state: seed, i18n, actions,
    routes: { home, menu, item: itemView, bag, order: orderView, orders, rewards },
    tabs: [{ route: "home", icon: "home", label: "tHome" }, { route: "menu", icon: "cup", label: "tMenu" }, { route: "rewards", icon: "star", label: "tRewards" }, { route: "orders", icon: "receipt", label: "tOrders", badge: () => S().orders.filter(o => stage(o) < 3 && !o.picked).length || "" }],
    tick: r => r === "order" || ((r === "home" || r === "orders") && S().orders.some(o => stage(o) < 2)),
    splash: () => `<div class="splash-logo">${logo(88)}<div class="h1">Moka Lane</div><div class="kick">Coffee · Bakery</div></div>`,
    about: {
      kind: { en: "Coffee shop ordering app", uk: "Додаток для замовлення в кав’ярні" },
      tagline: { en: "Order ahead and skip the line: menu, drink builder, pickup orders and a stars rewards programme.", uk: "Замовляйте заздалегідь без черги: меню, конструктор напою, самовивіз і бонусна програма." },
      features: [
        { en: "Drink builder — the cup illustration changes with size, milk, shots and syrup", uk: "Конструктор напою — склянка змінюється залежно від розміру, молока, шотів і сиропу" },
        { en: "Bag with pickup location, pick-up time and reward redemption", uk: "Кошик із вибором кав’ярні, часу самовивозу й обміном бонусів" },
        { en: "Live order status: received → brewing → ready", uk: "Статус замовлення наживо: прийнято → готуємо → готово" },
        { en: "Stars loyalty programme, order history and one-tap repeat", uk: "Бонусні зірки, історія замовлень і повтор в один дотик" },
        { en: "English / Ukrainian, installable PWA", uk: "Англійська / українська, встановлюється як PWA" },
      ],
    },
  });
})();
