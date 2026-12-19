/* Basilico — Italian restaurant app: delivery, pizza builder, live order tracking, table booking (demo). */
(() => {
  const { icon, t, L, money } = Core;
  const S = () => Core.state;

  const CATS = [
    { id: "pizza", name: { en: "Pizza", uk: "Піца" } },
    { id: "pasta", name: { en: "Pasta", uk: "Паста" } },
    { id: "start", name: { en: "Starters", uk: "Закуски" } },
    { id: "dolci", name: { en: "Desserts", uk: "Десерти" } },
    { id: "drinks", name: { en: "Drinks", uk: "Напої" } },
  ];
  /* toppings: colour + shape drawn on the pizza */
  const TOP = {
    basil: { name: { en: "Basil", uk: "Базилік" }, c: "#2f7d3b", shape: "leaf" },
    salami: { name: { en: "Spicy salami", uk: "Гостра салямі" }, c: "#b3261e", shape: "disc" },
    mush: { name: { en: "Mushrooms", uk: "Гриби" }, c: "#c9a77c", shape: "mush" },
    olive: { name: { en: "Olives", uk: "Оливки" }, c: "#2b2b2b", shape: "ring" },
    chili: { name: { en: "Chili", uk: "Чилі" }, c: "#e8590c", shape: "slice" },
    prosc: { name: { en: "Prosciutto", uk: "Прошуто" }, c: "#e58a8a", shape: "ribbon" },
    rucola: { name: { en: "Rucola", uk: "Рукола" }, c: "#5c9a3c", shape: "leaf" },
    pepper: { name: { en: "Peppers", uk: "Перець" }, c: "#f2b705", shape: "slice" },
    gorgo: { name: { en: "Gorgonzola", uk: "Горгонзола" }, c: "#f4ecd2", shape: "blob" },
  };
  const EXTRAS = ["basil", "salami", "mush", "olive", "chili", "prosc", "rucola", "pepper", "gorgo"];
  const D = (id, cat, en, uk, price, o = {}) => ({ id, cat, name: { en, uk }, price, ...o });
  const MENU = [
    D("margherita", "pizza", "Margherita", "Маргарита", 9.5, { pizza: ["basil"], popular: true, veg: true, desc: { en: "San Marzano tomatoes, fior di latte, basil, olive oil. Baked at 450 °C.", uk: "Томати Сан-Марцано, фіор-ді-латте, базилік, оливкова олія. Випікаємо за 450 °C." } }),
    D("diavola", "pizza", "Diavola", "Дьявола", 11.9, { pizza: ["salami", "chili"], popular: true, hot: true, desc: { en: "Spicy Calabrian salami, chili and a drizzle of hot honey.", uk: "Гостра калабрійська салямі, чилі й трохи пікантного меду." } }),
    D("prosciutto", "pizza", "Prosciutto e Rucola", "Прошуто й рукола", 13.5, { pizza: ["prosc", "rucola"], desc: { en: "Parma ham and rucola added after baking, shaved Grana Padano.", uk: "Пармська шинка й рукола після випікання, стружка Грана Падано." } }),
    D("funghi", "pizza", "Funghi", "Фунгі", 10.9, { pizza: ["mush", "basil"], veg: true, desc: { en: "Roasted mushrooms, thyme, garlic oil.", uk: "Запечені гриби, чебрець, часникова олія." } }),
    D("quattro", "pizza", "Quattro Formaggi", "Чотири сири", 12.5, { pizza: ["gorgo"], bianca: true, veg: true, desc: { en: "White base: mozzarella, gorgonzola, taleggio and parmesan.", uk: "Біла основа: моцарела, горгонзола, таледжо й пармезан." } }),
    D("vegetariana", "pizza", "Vegetariana", "Вегетаріана", 11.5, { pizza: ["pepper", "mush", "olive"], veg: true, desc: { en: "Peppers, mushrooms, Taggiasca olives.", uk: "Перець, гриби, оливки Таджаска." } }),
    D("carbonara", "pasta", "Spaghetti Carbonara", "Спагеті карбонара", 11, { dish: "pasta", sauce: "#f1d48a", bits: "#7a3b22", popular: true, desc: { en: "Guanciale, egg yolk, pecorino romano, black pepper. No cream.", uk: "Гуанчале, жовток, пекоріно романо, чорний перець. Без вершків." } }),
    D("pomodoro", "pasta", "Pomodoro", "Помодоро", 9, { dish: "pasta", sauce: "#d9412b", bits: "#2f7d3b", veg: true, desc: { en: "Slow-cooked tomato sauce, basil and parmesan.", uk: "Томатний соус, що томиться годинами, базилік і пармезан." } }),
    D("pesto", "pasta", "Trofie al Pesto", "Трофі з песто", 10.5, { dish: "pasta", sauce: "#7fae3f", bits: "#f4ecd2", veg: true, desc: { en: "Genovese basil pesto, pine nuts, green beans.", uk: "Генуезьке песто, кедрові горіхи, зелена квасоля." } }),
    D("lasagne", "pasta", "Lasagne", "Лазанья", 12, { dish: "lasagne", desc: { en: "Eight layers, beef ragù, béchamel. Baked to order.", uk: "Вісім шарів, рагу з яловичини, бешамель. Запікаємо під замовлення." } }),
    D("bruschetta", "start", "Bruschetta", "Брускета", 6.5, { dish: "bruschetta", veg: true, desc: { en: "Grilled sourdough, cherry tomatoes, garlic, basil.", uk: "Грильована хлібина на заквасці, черрі, часник, базилік." } }),
    D("burrata", "start", "Burrata", "Бурата", 9.5, { dish: "burrata", veg: true, popular: true, desc: { en: "Creamy burrata from Puglia with tomatoes and pesto.", uk: "Ніжна бурата з Апулії з томатами й песто." } }),
    D("arancini", "start", "Arancini", "Аранчіні", 7, { dish: "arancini", desc: { en: "Three crispy risotto balls with ragù and mozzarella.", uk: "Три хрусткі кульки з різото, рагу й моцарели." } }),
    D("tiramisu", "dolci", "Tiramisù", "Тірамісу", 6.5, { dish: "tiramisu", popular: true, desc: { en: "Mascarpone, savoiardi, espresso, cocoa. Nonna's recipe.", uk: "Маскарпоне, савоярді, еспресо, какао. Рецепт бабусі." } }),
    D("pannacotta", "dolci", "Panna Cotta", "Панакота", 5.9, { dish: "pannacotta", desc: { en: "Vanilla cream with a wild berry sauce.", uk: "Ванільні вершки з соусом із лісових ягід." } }),
    D("cannoli", "dolci", "Cannoli", "Каноллі", 5.5, { dish: "cannoli", desc: { en: "Sicilian pastry tubes with ricotta and pistachio.", uk: "Сицилійські трубочки з рикотою й фісташками." } }),
    D("limonata", "drinks", "Limonata", "Лимонад", 3.5, { dish: "bottle", liquid: "#f5df6b", desc: { en: "Sicilian lemonade, 330 ml.", uk: "Сицилійський лимонад, 330 мл." } }),
    D("aranciata", "drinks", "Aranciata", "Апельсинова газована вода", 3.5, { dish: "bottle", liquid: "#f39b2b", desc: { en: "Blood-orange soda, 330 ml.", uk: "Газована вода з червоним апельсином, 330 мл." } }),
    D("acqua", "drinks", "Sparkling water", "Газована вода", 2.5, { dish: "bottle", liquid: "#d7ecf3", desc: { en: "San Pellegrino, 500 ml.", uk: "Сан-Пеллегріно, 500 мл." } }),
  ];
  const item = id => MENU.find(m => m.id === id);
  const SIZES = [{ id: "S", cm: 25, add: -2 }, { id: "M", cm: 30, add: 0 }, { id: "L", cm: 35, add: 3.5 }];
  const CRUSTS = [{ id: "classic", name: { en: "Classic", uk: "Класичне" }, add: 0 }, { id: "thin", name: { en: "Thin", uk: "Тонке" }, add: 0 }, { id: "gf", name: { en: "Gluten-free", uk: "Без глютену" }, add: 1.5 }];
  const EXTRA_PRICE = 1.2, DELIVERY = 2.9, FREE_FROM = 30, PROMO = "CIAO10";
  const ADDR = [{ id: "home", icon: "home", name: { en: "Home", uk: "Дім" }, addr: { en: "24 Chestnut Ave, apt 8", uk: "просп. Каштановий, 24, кв. 8" } }, { id: "work", icon: "card", name: { en: "Work", uk: "Робота" }, addr: { en: "5 Mill Street, 3rd floor", uk: "вул. Млинова, 5, 3-й поверх" } }];
  const ZONES = [{ id: "hall", name: { en: "Main hall", uk: "Головна зала" } }, { id: "window", name: { en: "By the window", uk: "Біля вікна" } }, { id: "terrace", name: { en: "Winter terrace", uk: "Зимова тераса" } }];
  const TIMES = ["12:00", "13:00", "14:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"];

  const defaults = m => m.pizza ? { size: "M", crust: "classic", extra: [] } : {};
  const unitPrice = (m, o) => m.price + (m.pizza ? (SIZES.find(s => s.id === o.size)?.add || 0) + (CRUSTS.find(c => c.id === o.crust)?.add || 0) + o.extra.length * EXTRA_PRICE : 0);
  const optText = (m, o) => m.pizza ? [`${SIZES.find(s => s.id === o.size).cm} ${Core.lang === "uk" ? "см" : "cm"}`, o.crust !== "classic" && L(CRUSTS.find(c => c.id === o.crust).name), ...o.extra.map(x => "+ " + L(TOP[x].name).toLowerCase())].filter(Boolean).join(" · ") : "";
  const bagCount = () => S().bag.reduce((a, b) => a + b.qty, 0);
  const bagSum = () => S().bag.reduce((a, b) => a + unitPrice(item(b.id), b.opts) * b.qty, 0);
  const num = n => String(n).replace(".", Core.lang === "uk" ? "," : ".");

  /* ---------- illustrations ---------- */
  function pizza(m, o = defaults(m), cls = "") {
    const tops = [...new Set([...m.pizza, ...(o.extra || [])])], uid = "p" + Math.round(Core.rand(m.id + tops.join()) * 1e6);
    const r = o.size === "S" ? 40 : o.size === "L" ? 47 : 44, thin = o.crust === "thin";
    let bits = "";
    tops.forEach((k, ti) => {
      const T = TOP[k];
      for (let i = 0; i < 7; i++) {
        const a = Core.rand(m.id + k + i) * Math.PI * 2 + ti, d = Math.sqrt(Core.rand(k + i + "d")) * (r - 14), x = (50 + Math.cos(a) * d).toFixed(1), y = (50 + Math.sin(a) * d).toFixed(1), rot = Math.round(Core.rand(k + i + "r") * 360);
        bits += T.shape === "disc" ? `<circle cx="${x}" cy="${y}" r="5.4" fill="${T.c}"/><circle cx="${+x - 1.4}" cy="${+y - 1}" r="1" fill="#f6d0c4"/>`
          : T.shape === "leaf" ? `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.6" fill="${T.c}" transform="rotate(${rot} ${x} ${y})"/>`
          : T.shape === "mush" ? `<path d="M${+x - 4.5} ${y}a4.5 4 0 0 1 9 0z" fill="${T.c}" transform="rotate(${rot} ${x} ${y})"/><rect x="${+x - 1.3}" y="${y}" width="2.6" height="3" fill="#e8d6b8" transform="rotate(${rot} ${x} ${y})"/>`
          : T.shape === "ring" ? `<circle cx="${x}" cy="${y}" r="2.6" fill="none" stroke="${T.c}" stroke-width="1.8"/>`
          : T.shape === "slice" ? `<path d="M${+x - 4} ${y}q4 -4 8 0" fill="none" stroke="${T.c}" stroke-width="2.2" stroke-linecap="round" transform="rotate(${rot} ${x} ${y})"/>`
          : T.shape === "ribbon" ? `<path d="M${+x - 6} ${y}c2-3 4 3 6 0s4 3 6 0" fill="none" stroke="${T.c}" stroke-width="3.4" stroke-linecap="round" transform="rotate(${rot} ${x} ${y})"/>`
          : `<circle cx="${x}" cy="${y}" r="3.4" fill="${T.c}" stroke="#d9cfae" stroke-width=".6"/>`;
      }
    });
    const cheese = Array.from({ length: 9 }, (_, i) => { const a = i * .7, d = (i % 3) * 9 + 6; return `<circle cx="${(50 + Math.cos(a) * d).toFixed(1)}" cy="${(50 + Math.sin(a) * d).toFixed(1)}" r="${6 + (i % 2) * 2}" fill="#fbf0cf"/>`; }).join("");
    return `<svg viewBox="0 0 100 100" class="art pizza ${cls}"><defs><radialGradient id="${uid}"><stop offset=".82" stop-color="#e9b26b"/><stop offset="1" stop-color="#c47a3a"/></radialGradient></defs>
      <circle cx="50" cy="52" r="${r + 1}" fill="#000" opacity=".1"/><circle cx="50" cy="50" r="${r}" fill="url(#${uid})"/>
      <circle cx="50" cy="50" r="${r - (thin ? 4 : 7)}" fill="${m.bianca ? "#f6ebcf" : "#d9412b"}"/>${m.bianca ? "" : cheese}${bits}
      ${[0, 1, 2, 3].map(i => `<circle cx="${50 + Math.cos(i * 1.7 + 1) * (r - 3)}" cy="${50 + Math.sin(i * 1.7 + 1) * (r - 3)}" r="1.6" fill="#7b3f1d" opacity=".55"/>`).join("")}</svg>`;
  }
  function dish(m, cls = "") {
    const plate = `<ellipse cx="50" cy="62" rx="44" ry="26" fill="#fff"/><ellipse cx="50" cy="62" rx="44" ry="26" fill="none" stroke="#e7dccd" stroke-width="1.4"/><ellipse cx="50" cy="61" rx="32" ry="18" fill="none" stroke="#efe6da" stroke-width="1"/>`;
    const k = {
      pasta: () => `${Array.from({ length: 8 }, (_, i) => `<path d="M${26 + i * 6} ${50 + (i % 3) * 4}c6-8 10 8 16 0s10 8 14 0" fill="none" stroke="#f0c768" stroke-width="3" stroke-linecap="round"/>`).join("")}<ellipse cx="50" cy="56" rx="14" ry="7" fill="${m.sauce}" opacity=".85"/>${[[44, 54], [55, 57], [50, 52], [58, 53]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${m.bits}"/>`).join("")}`,
      lasagne: () => `<path d="M28 48h44v20H28z" fill="#e8a35a"/>${[52, 57, 62].map(y => `<path d="M28 ${y}h44" stroke="#b8402b" stroke-width="2.6"/>`).join("")}<path d="M28 48h44l-6-6H34z" fill="#f2c574"/><path d="M34 42c4 2 8-1 12 1s8-1 12 1 6 0 8-1" stroke="#a5531f" stroke-width="2" fill="none"/>`,
      bruschetta: () => [[34, 56, -10], [56, 58, 8]].map(([x, y, r]) => `<g transform="rotate(${r} ${x + 8} ${y})"><rect x="${x - 6}" y="${y - 8}" width="28" height="16" rx="7" fill="#d9a35f"/><rect x="${x - 3}" y="${y - 6}" width="22" height="11" rx="5" fill="#f1d39b"/>${[0, 6, 12].map(d => `<circle cx="${x + 2 + d}" cy="${y - 2 + (d % 4)}" r="3" fill="#d9412b"/>`).join("")}<ellipse cx="${x + 10}" cy="${y - 4}" rx="3.4" ry="1.8" fill="#2f7d3b"/></g>`).join(""),
      burrata: () => `<circle cx="40" cy="62" r="5" fill="#d9412b"/><circle cx="62" cy="64" r="5" fill="#e65b3a"/><circle cx="66" cy="54" r="4" fill="#d9412b"/><circle cx="50" cy="54" r="15" fill="#fbf7ee"/><path d="M42 46c4-4 12-4 16 0" stroke="#efe3c8" stroke-width="2" fill="none"/><path d="M40 66c6 3 14 3 20 0" stroke="#7fae3f" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="40" rx="5" ry="2.4" fill="#2f7d3b"/>`,
      arancini: () => [[38, 58], [62, 58], [50, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#d98a35"/><circle cx="${x - 3}" cy="${y - 4}" r="3" fill="#f0b867" opacity=".8"/>`).join("") + `<circle cx="50" cy="68" r="4" fill="#d9412b" opacity=".7"/>`,
      tiramisu: () => `<path d="M30 46h40v20H30z" fill="#f4e6c8"/><path d="M30 52h40M30 59h40" stroke="#7a4a2a" stroke-width="3"/><path d="M30 46h40l-6-5H36z" fill="#5a3423"/><circle cx="44" cy="43.5" r=".9" fill="#3a2015"/><circle cx="56" cy="43" r=".9" fill="#3a2015"/>`,
      pannacotta: () => `<path d="M34 64c0-16 6-24 16-24s16 8 16 24z" fill="#fbf2df"/><path d="M36 48c4-6 9-8 14-8s10 2 14 8c-6-2-8 3-14 3s-8-5-14-3z" fill="#a3203a"/><ellipse cx="50" cy="66" rx="22" ry="5" fill="#a3203a" opacity=".55"/><circle cx="46" cy="42" r="2" fill="#c8344c"/>`,
      cannoli: () => [[30, 52, -14], [48, 58, 10]].map(([x, y, r]) => `<g transform="rotate(${r} ${x + 12} ${y})"><rect x="${x}" y="${y - 7}" width="26" height="14" rx="7" fill="#d4934a"/><ellipse cx="${x}" cy="${y}" rx="4" ry="7" fill="#fbf6ea"/><ellipse cx="${x + 26}" cy="${y}" rx="4" ry="7" fill="#fbf6ea"/><circle cx="${x - 1}" cy="${y - 2}" r="1.5" fill="#7fae3f"/><circle cx="${x + 27}" cy="${y + 2}" r="1.5" fill="#7fae3f"/></g>`).join(""),
      bottle: () => `<path d="M43 14h14v10l5 8v42a4 4 0 0 1-4 4H42a4 4 0 0 1-4-4V32l5-8z" fill="${m.liquid}" opacity=".9"/><path d="M43 14h14v10l5 8v6H38v-6l5-8z" fill="#fff" opacity=".35"/><rect x="38" y="46" width="24" height="16" fill="#fff" opacity=".85"/><path d="M42 54h16" stroke="#e2412b" stroke-width="2"/><rect x="42" y="10" width="16" height="5" rx="1.5" fill="#2f6b3b"/><path d="M42 30v40" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/>`,
    }[m.dish]();
    return `<svg viewBox="0 0 100 90" class="art dish ${cls}">${m.dish === "bottle" ? `<ellipse cx="50" cy="80" rx="18" ry="3" fill="#000" opacity=".1"/>` : plate}${k}</svg>`;
  }
  const art = (m, o, cls) => m.pizza ? pizza(m, o, cls) : dish(m, cls);

  /* ---------- order status: demo runs fast ---------- */
  const T_OVEN = 5, T_ROAD = 15, T_DONE = 45;
  const stage = o => { const s = (Date.now() - o.at) / 1000; if (o.done) return 3; return s < T_OVEN ? 0 : s < T_ROAD ? 1 : s < T_DONE ? 2 : 3; };
  const routePts = [[12, 50], [12, 30], [46, 30], [46, 16], [84, 16], [84, 9]];
  function along(f) {
    const seg = routePts.slice(1).map((p, i) => Math.hypot(p[0] - routePts[i][0], p[1] - routePts[i][1])), tot = seg.reduce((a, b) => a + b);
    let d = f * tot;
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const a = routePts[i], b = routePts[i + 1], k = d / seg[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } d -= seg[i]; }
    return routePts.at(-1);
  }

  /* ---------- screens ---------- */
  const bagBtn = () => `<button class="icon-btn" data-go="bag" aria-label="${t("bag")}">${icon("bag", 21)}${bagCount() ? `<span class="dot">${bagCount()}</span>` : ""}</button>`;
  const bagDock = () => bagCount() ? `<button class="bagbar" data-go="bag"><span class="n">${bagCount()}</span><span class="grow">${t("viewBag")}</span><b>${money(bagSum())}</b></button>` : "";
  const tags = m => `${m.veg ? `<span class="tagv" title="${t("veg")}">${icon("leaf", 12, 2.4)}</span>` : ""}${m.hot ? `<span class="tagh" title="${t("hot")}">${icon("flame", 12, 2.2)}</span>` : ""}`;
  const tile = m => `<div class="tile"><button class="tile-art" data-go="item/${m.id}">${art(m)}</button>
      <button class="tile-txt" data-go="item/${m.id}"><b>${L(m.name)} ${tags(m)}</b><span>${m.pizza ? t("from") + " " : ""}${money(m.pizza ? m.price + SIZES[0].add : m.price)}</span></button>
      <button class="add" data-act="quickAdd" data-id="${m.id}" aria-label="${t("add")}">${icon("plus", 18, 2.6)}</button></div>`;

  function home() {
    const active = S().orders.find(o => stage(o) < 3), week = item("diavola"), nextRes = S().res.find(r => r.date >= Core.ymd(new Date()));
    return {
      body: `<header class="hdr"><div class="brand">${logo(32)}<span>Basilico</span></div>${Core.langChip()}${bagBtn()}</header>
      <div class="pad"><div class="h1 greet">${t("ciao")}<br><span>${t("hungry")}</span></div></div>
      ${active ? `<div class="pad" style="margin-top:16px"><button class="live card" data-go="order/${active.id}"><span class="ic">${icon(["receipt", "flame", "scooter"][stage(active)], 20)}</span><div class="grow"><b>${t("st" + stage(active))}</b><div class="muted small">${t("orderNo")} ${active.no} · ${t("eta", { m: eta(active) })}</div></div><span class="pulse"></span></button></div>` : ""}
      <div class="pad" style="margin-top:16px"><button class="hero" data-go="item/${week.id}"><div class="hero-txt"><span class="kick">${t("ofWeek")}</span><b>${L(week.name)}</b><span class="small">${t("ofWeekSub")}</span><span class="pill">${t("orderNow")} ${icon("right", 14, 2.6)}</span></div>${pizza(week, defaults(week), "spin")}</button></div>
      <div class="hscroll cats-big" data-sx="hc" style="margin-top:20px">${CATS.map(c => `<button data-act="catGo" data-id="${c.id}"><span>${art(MENU.find(m => m.cat === c.id))}</span>${L(c.name)}</button>`).join("")}</div>
      <section class="sec"><div class="sec-h"><h2>${t("popular")}</h2><button data-go="menu">${t("fullMenu")}</button></div>
        <div class="grid pad">${MENU.filter(m => m.popular).map(tile).join("")}</div></section>
      <div class="pad" style="margin-top:22px"><button class="table-card" data-go="table"><span class="ic">${icon("utensils", 22)}</span><div class="grow"><b>${nextRes ? t("yourTable") : t("bookTable")}</b><div class="small">${nextRes ? `${Core.dayLabel(nextRes.date)}, ${Core.hm(nextRes.time)} · ${guestsW(nextRes.guests)}` : t("bookTableSub")}</div></div>${icon("right", 20)}</button></div>`,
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
        ${cat === "pizza" && !q ? `<div class="pad"><div class="note small">${icon("sparkle", 16)}<span>${t("pizzaNote")}</span></div></div>` : ""}
        <div class="grid pad" style="margin-top:14px">${list.map(tile).join("") || `<div class="empty" style="grid-column:1/-1">${icon("search", 44)}<div class="h2">${t("nothing")}</div></div>`}</div>`,
      dock: bagDock(),
    };
  }

  function itemView(id) {
    const m = item(id); if (!m) return menu();
    const o = S().edit?.id === id ? S().edit.opts : (S().edit = { id, opts: defaults(m), qty: 1 }).opts;
    const qty = S().edit.qty, price = unitPrice(m, o) * qty;
    const opt = (key, val, label, extra) => `<button class="opt ${o[key] === val ? "on" : ""}" data-act="opt" data-k="${key}" data-v="${val}"><span>${label}</span>${extra ? `<small>${extra}</small>` : ""}</button>`;
    return {
      tabs: false,
      body: `<div class="item-hero"><div class="hdr transparent"><button class="icon-btn" data-back="menu">${icon("left")}</button><div class="grow"></div><button class="icon-btn ${S().fav.includes(id) ? "faved" : ""}" data-act="fav" data-id="${id}">${icon("heart", 20)}</button></div>${art(m, o, "big")}</div>
        <div class="pad item-body">
          <div class="row between"><div class="h1">${L(m.name)}</div><div class="row" style="gap:6px">${tags(m)}</div></div>
          <p class="muted" style="margin-top:6px">${L(m.desc)}</p>
          ${m.pizza ? `<div class="group"><div class="kick">${t("size")}</div><div class="opts">${SIZES.map(s => opt("size", s.id, `${s.cm} ${Core.lang === "uk" ? "см" : "cm"}`, money(m.price + s.add))).join("")}</div></div>
          <div class="group"><div class="kick">${t("crust")}</div><div class="opts">${CRUSTS.map(c => opt("crust", c.id, L(c.name), c.add ? "+" + money(c.add) : "")).join("")}</div></div>
          <div class="group"><div class="row between"><div class="kick">${t("extras")}</div><span class="tiny muted">+${money(EXTRA_PRICE)} ${t("each")}</span></div>
            <div class="extras">${EXTRAS.filter(x => !m.pizza.includes(x)).map(x => `<button class="extra ${o.extra.includes(x) ? "on" : ""}" data-act="extra" data-x="${x}"><i style="background:${TOP[x].c}"></i><span class="grow">${L(TOP[x].name)}</span><span class="check">${icon("check", 15, 3)}</span></button>`).join("")}</div></div>` : ""}
        </div>`,
      dock: `<div class="row"><div class="qty big"><button data-act="qty" data-d="-1">${icon("minus", 18)}</button><span>${qty}</span><button data-act="qty" data-d="1">${icon("plus", 18)}</button></div>
        <button class="btn grow" data-act="addEdit">${t("addToBag")} <span class="sub">· ${money(price)}</span></button></div>`,
    };
  }

  function totals() {
    const sub = bagSum(), deliv = S().mode === "delivery" && sub < FREE_FROM ? DELIVERY : 0;
    const disc = S().promoOn ? Math.round(sub * 10) / 100 : 0, tip = S().mode === "delivery" ? S().tip : 0;
    return { sub, deliv, disc, tip, total: Math.max(0, sub + deliv - disc + tip) };
  }
  function bag() {
    const b = S().bag;
    if (!b.length) return { tabs: false, body: `${Core.header({ title: t("bag"), back: "menu" })}<div class="empty">${icon("bag", 56)}<div class="h2">${t("bagEmpty")}</div><p>${t("bagEmptySub")}</p><button class="btn" style="margin-top:18px" data-go="menu">${t("browse")}</button></div>` };
    const x = totals(), del = S().mode === "delivery";
    return {
      tabs: false,
      body: `${Core.header({ title: t("bag"), back: "menu" })}
        <div class="pad stack">
          <div class="seg"><button class="${del ? "on" : ""}" data-act="mode" data-v="delivery">${t("delivery")}</button><button class="${del ? "" : "on"}" data-act="mode" data-v="pickup">${t("pickup")}</button></div>
          <div class="list">${b.map((y, i) => { const m = item(y.id); return `<div class="item bag-row"><div class="mini">${art(m, y.opts)}</div><div class="grow"><b>${L(m.name)}</b><div class="muted tiny">${optText(m, y.opts) || "&nbsp;"}</div><div class="price small">${money(unitPrice(m, y.opts) * y.qty)}</div></div>
            <div class="qty"><button data-act="bagQty" data-i="${i}" data-d="-1">${y.qty === 1 ? icon("trash", 15) : icon("minus", 15)}</button><span>${y.qty}</span><button data-act="bagQty" data-i="${i}" data-d="1">${icon("plus", 15)}</button></div></div>`; }).join("")}</div>
          ${del ? `${x.sub < FREE_FROM ? `<div class="note small">${icon("scooter", 16)}<span>${t("freeFrom", { n: money(FREE_FROM - x.sub) })}</span></div>` : `<div class="note ok small">${icon("check", 16)}<span>${t("freeDel")}</span></div>`}
          <div class="kick" style="margin-top:8px">${t("deliverTo")}</div>
          <div class="list">${ADDR.map(a => `<button class="item pick ${S().addr === a.id ? "on" : ""}" data-act="addr" data-id="${a.id}"><span class="ic">${icon(a.icon, 19)}</span><div class="grow"><b>${L(a.name)}</b><div class="muted tiny">${L(a.addr)}</div></div><span class="radio"></span></button>`).join("")}</div>
          <div class="kick" style="margin-top:8px">${t("tipT")}</div>
          <div class="chips">${[0, 1, 2, 3].map(v => `<button class="chip ${S().tip === v ? "on" : ""}" data-act="tip" data-v="${v}">${v ? money(v) : t("noTip")}</button>`).join("")}</div>`
          : `<div class="list"><div class="item"><span class="ic">${icon("pin", 19)}</span><div class="grow"><b>Basilico · ${t("center")}</b><div class="muted tiny">${t("shopAddr")} · ${t("readyIn")}</div></div></div></div>`}
          <div class="promo">${S().promoOn ? `<div class="note ok small grow">${icon("tag", 16)}<span>${t("promoOk", { c: PROMO })}</span></div><button class="btn sm line" data-act="promoOff">${icon("x", 15)}</button>`
            : `<input class="input" data-model="promo" placeholder="${t("promoPh")}" value="${Core.esc(S().promo || "")}"><button class="btn sm" data-act="promo">${t("apply")}</button>`}</div>
          <div class="card sums"><div class="row between"><span class="muted">${t("subtotal")}</span><span>${money(x.sub)}</span></div>
            ${del ? `<div class="row between"><span class="muted">${t("delivery")}</span><span>${x.deliv ? money(x.deliv) : t("free")}</span></div>` : ""}
            ${x.disc ? `<div class="row between ok"><span>${t("promo")} ${PROMO}</span><span>−${money(x.disc)}</span></div>` : ""}
            ${x.tip ? `<div class="row between"><span class="muted">${t("tip")}</span><span>${money(x.tip)}</span></div>` : ""}
            <div class="row between total"><b>${t("total")}</b><b>${money(x.total)}</b></div></div>
          <button class="item card pay" data-act="fake" data-msg="payMsg"><span class="ic">${icon("card", 19)}</span><span class="grow">Visa •••• 4242</span>${icon("right", 18)}</button>
        </div>`,
      dock: `<button class="btn block" data-act="place">${t("placeOrder")} <span class="sub">· ${money(x.total)}</span></button>`,
    };
  }

  const eta = o => Math.max(1, Math.ceil((o.mode === "pickup" ? 20 : 35) * (1 - Math.min(1, (Date.now() - o.at) / 1000 / T_DONE))));
  function orderView(id) {
    const o = S().orders.find(x => x.id === id); if (!o) return orders();
    const st = stage(o), del = o.mode === "delivery";
    const steps = del ? [["st0", "receipt"], ["st1", "flame"], ["st2", "scooter"], ["st3", "home"]] : [["st0", "receipt"], ["st1", "flame"], ["stReady", "bag"]];
    const sti = del ? st : Math.min(st, 2);
    const f = st < 2 ? 0 : st === 3 ? 1 : ((Date.now() - o.at) / 1000 - T_ROAD) / (T_DONE - T_ROAD), [cx, cy] = along(f);
    const map = `<div class="map"><svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice">
        <rect width="100" height="60" fill="#efe7da"/>${[12, 30, 46, 66, 84].map(x => `<path d="M${x} 0V60" stroke="#fff" stroke-width="3"/>`).join("")}${[16, 30, 44].map(y => `<path d="M0 ${y}H100" stroke="#fff" stroke-width="3"/>`).join("")}
        <rect x="50" y="33" width="12" height="8" rx="2" fill="#cfe3c2"/><rect x="70" y="20" width="10" height="7" rx="2" fill="#cfe3c2"/><path d="M0 52 100 49V60H0z" fill="#cde3ee"/>
        <polyline points="${routePts.map(p => p.join(",")).join(" ")}" fill="none" stroke="#e2412b" stroke-width="1.6" stroke-dasharray=".5 3" stroke-linecap="round"/>
        <circle cx="12" cy="50" r="3.6" fill="#2f6b3b"/><circle cx="84" cy="9" r="3.6" fill="#e2412b"/><circle cx="84" cy="9" r="1.4" fill="#fff"/>
        ${st >= 2 ? `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})"><g transform="scale(.75)"><circle r="6.5" fill="#fff" stroke="#e2412b" stroke-width="1.6"/><path d="M-3 1.5h4l1.5-3h2M-2.5 1.5a1.4 1.4 0 1 0 .01 0M3.5 1.5a1.4 1.4 0 1 0 .01 0" stroke="#2a1f1a" stroke-width="1.1" fill="none"/></g></g>` : ""}</svg>
        <span class="lbl a">Basilico</span><span class="lbl b">${L(ADDR.find(a => a.id === o.addr).name)}</span></div>`;
    return {
      tabs: false,
      body: `${Core.header({ title: t("orderNo") + " " + o.no, back: "home" })}
        <div class="pad">
          ${del ? map : `<div class="oven">${pizza(item(o.items.find(i => item(i.id).pizza)?.id || "margherita"), undefined, st < 2 ? "spin" : "")}</div>`}
          <div style="text-align:center;margin-top:16px"><div class="h1">${st === 3 && del ? t("st3T") : !del && st >= 2 ? t("readyT") : t("st" + st + "T")}</div>
            <p class="muted" style="margin-top:6px">${st === 3 && del ? t("enjoy") : !del && st >= 2 ? t("readySub") : t("etaLong", { m: eta(o) })}</p></div>
          ${del && st === 2 ? `<div class="card courier"><div class="ava">M</div><div class="grow"><b>Marco</b><div class="muted tiny">${t("courier")} · ★ 4.9</div></div><button class="icon-btn" data-act="fake" data-msg="callMsg">${icon("phone", 18)}</button></div>` : ""}
          <div class="card" style="margin-top:16px"><div class="timeline">${steps.map(([k, ic], i) => `<div class="tl ${i < sti || (i === sti && (st === 3 || (!del && st >= 2))) ? "done" : i === sti ? "now" : ""}"><span class="node">${icon(i < sti || (i === sti && (st === 3 || (!del && st >= 2))) ? "check" : ic, 15, 2.6)}</span><div><b>${t(k)}</b><div class="muted tiny">${t(k + "S")}</div></div></div>`).join("")}</div></div>
          <div class="list" style="margin-top:14px">${o.items.map(x => `<div class="item"><div class="mini">${art(item(x.id), x.opts)}</div><div class="grow"><b>${x.qty}× ${L(item(x.id).name)}</b><div class="muted tiny">${optText(item(x.id), x.opts)}</div></div></div>`).join("")}
            <div class="item"><span class="grow b">${t("total")}</span><b>${money(o.total)}</b></div></div>
        </div>`,
      dock: st === 3 && !o.rated ? `<div class="rate"><span class="small b">${t("rateQ")}</span><div class="stars">${[1, 2, 3, 4, 5].map(n => `<button data-act="rate" data-id="${o.id}" data-n="${n}">${icon("star", 28, 1.6)}</button>`).join("")}</div></div>` : "",
    };
  }

  function orders() {
    const list = S().orders;
    return `${Core.header({ title: t("orders"), left: true, right: Core.langChip() })}
      <div class="pad stack">${list.length ? list.map(o => `<div class="card ord">
        <div class="row between"><div><b>${t("orderNo")} ${o.no}</b><div class="muted tiny">${Core.date(o.at, { day: "numeric", month: "short" })}, ${Core.time(o.at)} · ${t(o.mode)}</div></div>
          ${stage(o) < 3 ? `<span class="badge">${t("inProgress")}</span>` : `<span class="badge mute">${o.rated ? "★ " + o.rated : t("completed")}</span>`}</div>
        <div class="row" style="margin-top:12px"><div class="arts">${o.items.slice(0, 4).map(x => `<span>${art(item(x.id), x.opts)}</span>`).join("")}</div><div class="grow"></div><b>${money(o.total)}</b></div>
        <div class="grid2" style="margin-top:12px"><button class="btn line sm" data-go="order/${o.id}">${stage(o) < 3 ? t("track") : t("details")}</button><button class="btn sm" data-act="reorder" data-id="${o.id}">${icon("refresh", 16)}${t("repeat")}</button></div>
      </div>`).join("") : `<div class="empty">${icon("receipt", 52)}<div class="h2">${t("noOrders")}</div><button class="btn" style="margin-top:18px" data-go="menu">${t("browse")}</button></div>`}
      <div class="list" style="margin-top:6px">${Core.langRow()}${Core.resetRow()}</div></div>`;
  }

  /* ---------- table booking ---------- */
  const guestsW = n => n + " " + Core.plural(n, { en: ["guest", "guests"], uk: ["гість", "гості", "гостей"] });
  const busy = (date, time, zone, guests) => Core.rand(date + time + zone) < (guests > 4 ? .55 : .3);
  const past = (date, time) => { const [h, m] = time.split(":").map(Number), d = Core.parseYmd(date); d.setHours(h, m); return d < Date.now() + 30 * 6e4; };
  function table() {
    const first = TIMES.every(x => past(Core.ymd(new Date()), x)) ? 1 : 0;
    const tb = S().tb, days = Array.from({ length: 10 }, (_, i) => Core.ymd(Core.addDays(new Date(), i + first)));
    if (!days.includes(tb.date)) tb.date = days[0];
    const free = TIMES.filter(x => !past(tb.date, x) && !busy(tb.date, x, tb.zone, tb.guests));
    const upcoming = S().res.filter(r => r.date >= days[0]).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    return {
      body: `${Core.header({ title: t("tTable"), left: true, right: Core.langChip() })}
      <div class="pad stack">
        ${upcoming.map(r => `<div class="res-card"><div class="row between"><span class="kick">${t("yourTable")}</span><span class="badge ok">${t("confirmed")}</span></div>
          <div class="h2" style="margin-top:6px">${Core.dayLabel(r.date)}, ${Core.hm(r.time)}</div><div class="small">${guestsW(r.guests)} · ${L(ZONES.find(z => z.id === r.zone).name)}${r.note ? " · “" + Core.esc(r.note) + "”" : ""}</div>
          <button class="link" data-act="cancelRes" data-id="${r.id}">${t("cancelRes")}</button></div>`).join("")}
        <div class="kick" style="margin-top:6px">${t("guests")}</div>
        <div class="card row between"><span class="row">${icon("users", 20)}<b>${guestsW(tb.guests)}</b></span><div class="qty"><button data-act="guests" data-d="-1">${icon("minus", 16)}</button><span>${tb.guests}</span><button data-act="guests" data-d="1">${icon("plus", 16)}</button></div></div>
        ${tb.guests > 8 ? `<div class="note small">${icon("info", 16)}<span>${t("bigGroup")}</span></div>` : ""}
        <div class="kick" style="margin-top:6px">${t("date")}</div>
      </div>
      <div class="hscroll days" data-sx="days">${days.map(d => { const x = Core.parseYmd(d); return `<button class="day ${tb.date === d ? "on" : ""}" data-act="tbDate" data-v="${d}"><span>${Core.date(x, { weekday: "short" })}</span><b>${x.getDate()}</b></button>`; }).join("")}</div>
      <div class="pad stack" style="margin-top:12px">
        <div class="kick">${t("zone")}</div>
        <div class="seg">${ZONES.map(z => `<button class="${tb.zone === z.id ? "on" : ""}" data-act="tbZone" data-v="${z.id}">${L(z.name)}</button>`).join("")}</div>
        <div class="row between" style="margin-top:6px"><span class="kick">${t("time")}</span><span class="tiny muted">${t("freeN", { n: free.length })}</span></div>
        <div class="times">${TIMES.map(x => { const off = past(tb.date, x) || busy(tb.date, x, tb.zone, tb.guests); return `<button class="chip ${off ? "off" : ""} ${tb.time === x && !off ? "on" : ""}" data-act="tbTime" data-v="${x}">${Core.hm(x)}</button>`; }).join("")}</div>
        <div class="field" style="margin-top:6px"><label>${t("noteL")}</label><input class="input" data-model="tb.note" placeholder="${t("notePh")}" value="${Core.esc(tb.note || "")}"></div>
      </div>`,
      dock: `<button class="btn block" data-act="book" ${tb.time && free.includes(tb.time) && tb.guests <= 8 ? "" : "disabled"}>${tb.time && free.includes(tb.time) ? t("bookAt", { d: Core.dayLabel(tb.date), t: Core.hm(tb.time) }) : t("pickTime")}</button>`,
    };
  }
  function booked(id) {
    const r = S().res.find(x => x.id === id); if (!r) return table();
    return {
      tabs: false,
      body: `<div class="success"><div class="burst">${icon("check", 46, 2.6)}</div><div class="h1">${t("bookedT")}</div>
        <p class="muted" style="margin-top:10px">${t("bookedSub", { d: Core.dayLabel(r.date).toLowerCase(), t: Core.hm(r.time), g: guestsW(r.guests) })}</p>
        <div class="card" style="margin-top:24px;text-align:left"><div class="row between"><span class="muted">${t("zone")}</span><b>${L(ZONES.find(z => z.id === r.zone).name)}</b></div><div class="row between" style="margin-top:8px"><span class="muted">${t("code")}</span><b class="mono">${r.id}</b></div></div>
        <p class="tiny muted" style="margin-top:14px">${t("holdNote")}</p></div>`,
      dock: `<div class="grid2"><button class="btn line" data-act="fake" data-msg="calMsg">${icon("calendar", 18)}${t("toCal")}</button><button class="btn" data-go="table">${t("done")}</button></div>`,
    };
  }

  /* ---------- actions ---------- */
  const actions = {
    cat({ id }) { Core.set(s => s.cat = id); },
    catGo({ id }) { Core.set(s => { s.cat = id; s.q = ""; }); Core.go("menu"); },
    quickAdd({ id }) { const m = item(id); addToBag(id, defaults(m), 1); Core.toast(t("added", { x: L(m.name) })); },
    opt({ k, v }) { Core.set(s => s.edit.opts[k] = v); },
    extra({ x }) { Core.set(s => { const e = s.edit.opts.extra, i = e.indexOf(x); i < 0 ? e.push(x) : e.splice(i, 1); }); },
    qty({ d }) { Core.set(s => s.edit.qty = Math.min(9, Math.max(1, s.edit.qty + +d))); },
    fav({ id }) { Core.set(s => { const i = s.fav.indexOf(id); i < 0 ? s.fav.push(id) : s.fav.splice(i, 1); }); Core.toast(t(S().fav.includes(id) ? "faved" : "unfaved"), "heart"); },
    addEdit() { const e = S().edit; addToBag(e.id, structuredClone(e.opts), e.qty); Core.toast(t("added", { x: L(item(e.id).name) })); Core.state.edit = null; Core.back("menu"); },
    bagQty({ i, d }) { Core.set(s => { s.bag[i].qty += +d; if (s.bag[i].qty < 1) s.bag.splice(i, 1); }); },
    mode({ v }) { Core.set(s => s.mode = v); },
    addr({ id }) { Core.set(s => s.addr = id); },
    tip({ v }) { Core.set(s => s.tip = +v); },
    promo() { const ok = (S().promo || "").trim().toUpperCase() === PROMO; if (ok) Core.set(s => s.promoOn = true); Core.toast(t(ok ? "promoDone" : "promoBad"), ok ? "tag" : "info"); },
    promoOff() { Core.set(s => { s.promoOn = false; s.promo = ""; }); },
    place() {
      const id = Core.uid(), no = "B-" + (100 + Math.floor(Math.random() * 900)), x = totals();
      Core.set(s => { s.orders.unshift({ id, no, at: Date.now(), items: s.bag, total: x.total, mode: s.mode, addr: s.addr }); s.bag = []; s.promoOn = false; s.promo = ""; });
      Core.go("order/" + id);
    },
    rate({ id, n }) { Core.set(s => { const o = s.orders.find(x => x.id === id); o.rated = +n; o.done = true; }); Core.toast(t("thanks"), "heart"); },
    reorder({ id }) { S().orders.find(x => x.id === id).items.forEach(x => addToBag(x.id, structuredClone(x.opts), x.qty)); Core.go("bag"); },
    guests({ d }) { Core.set(s => s.tb.guests = Math.min(12, Math.max(1, s.tb.guests + +d))); },
    tbDate({ v }) { Core.set(s => { s.tb.date = v; s.tb.time = null; }); },
    tbZone({ v }) { Core.set(s => s.tb.zone = v); },
    tbTime({ v }) { Core.set(s => s.tb.time = v); },
    book() {
      const tb = S().tb, id = "T" + Core.uid().slice(0, 5);
      Core.set(s => { s.res.push({ id, date: tb.date, time: tb.time, guests: tb.guests, zone: tb.zone, note: (tb.note || "").trim().slice(0, 80) }); s.tb.time = null; s.tb.note = ""; });
      Core.go("booked/" + id);
    },
    cancelRes({ id }) { Core.set(s => s.res = s.res.filter(r => r.id !== id)); Core.toast(t("resCancelled"), "x"); },
    fake({ msg }) { Core.toast(t(msg), "info"); },
  };
  function addToBag(id, opts, qty) {
    Core.set(s => { const same = s.bag.find(b => b.id === id && JSON.stringify(b.opts) === JSON.stringify(opts)); same ? same.qty += qty : s.bag.push({ id, opts, qty }); });
  }

  const i18n = {
    en: {
      ciao: "Ciao, Sofia!", hungry: "What are we eating today?", ofWeek: "Pizza of the week", ofWeekSub: "Spicy salami, chili, hot honey", orderNow: "Order now",
      popular: "Popular", fullMenu: "Full menu", add: "Add", from: "from", viewBag: "View bag", veg: "Vegetarian", hot: "Spicy",
      bookTable: "Book a table", bookTableSub: "Dinner at Basilico — pick a time in two taps", yourTable: "Your table",
      menu: "Menu", searchPh: "Search pizza, pasta, desserts", nothing: "Nothing found", pizzaNote: "Tap a pizza to choose size, crust and extra toppings.",
      size: "Size", crust: "Crust", extras: "Extra toppings", each: "each", addToBag: "Add to bag", added: "{x} added to bag", faved: "Saved to favourites", unfaved: "Removed from favourites",
      bag: "Your order", bagEmpty: "Your bag is empty", bagEmptySub: "A warm pizza is 35 minutes away.", browse: "Browse menu",
      delivery: "Delivery", pickup: "Pickup", deliverTo: "Deliver to", freeFrom: "Add {n} more for free delivery", freeDel: "Free delivery unlocked",
      tipT: "Tip for the courier", tip: "Tip", noTip: "No tip", center: "City centre", shopAddr: "9 Olive Square", readyIn: "ready in ~20 min",
      promoPh: "Promo code (try CIAO10)", apply: "Apply", promo: "Promo", promoOk: "{c} applied — 10% off", promoDone: "Promo code applied", promoBad: "This code doesn't work",
      subtotal: "Subtotal", free: "Free", placeOrder: "Place order", payMsg: "Payment methods — demo only",
      orderNo: "Order", eta: "~{m} min", etaLong: "Arriving in about {m} min",
      st0: "Order received", st1: "In the oven", st2: "On the way", st3: "Delivered", stReady: "Ready for pickup",
      st0S: "The kitchen has your order", st1S: "Wood-fired at 450 °C", st2S: "Marco is riding to you", st3S: "Buon appetito!", stReadyS: "Collect it at the counter",
      st0T: "Grazie! Order received", st1T: "Your pizza is in the oven", st2T: "On its way to you", st3T: "Delivered!", readyT: "Ready for pickup!", readySub: "Show your order number at the counter.",
      courier: "Your courier", callMsg: "Calling the courier — demo only", enjoy: "Buon appetito! How was everything?", rateQ: "Rate your order", thanks: "Grazie for your rating!",
      orders: "Orders", inProgress: "In progress", completed: "Completed", details: "Details", track: "Track", repeat: "Repeat", noOrders: "No orders yet",
      tTable: "Book a table", guests: "Guests", date: "Date", zone: "Seating", time: "Time", freeN: "{n} free", noteL: "Special request", notePh: "Birthday, high chair, allergies…",
      bigGroup: "For groups over 8, please call us — we'll set up a long table.", pickTime: "Pick a time", bookAt: "Book · {d}, {t}",
      confirmed: "Confirmed", cancelRes: "Cancel reservation", resCancelled: "Reservation cancelled",
      bookedT: "Table booked!", bookedSub: "See you {d} at {t}, {g}.", code: "Booking code", holdNote: "We hold the table for 15 minutes. You'll get a reminder 2 hours before.", toCal: "Calendar", calMsg: "Added to calendar — demo only",
      tHome: "Home", tMenu: "Menu", tTableS: "Table", tOrders: "Orders",
    },
    uk: {
      ciao: "Чао, Софіє!", hungry: "Що їмо сьогодні?", ofWeek: "Піца тижня", ofWeekSub: "Гостра салямі, чилі, пікантний мед", orderNow: "Замовити",
      popular: "Популярне", fullMenu: "Усе меню", add: "Додати", from: "від", viewBag: "Кошик", veg: "Вегетаріанське", hot: "Гостре",
      bookTable: "Забронювати столик", bookTableSub: "Вечеря в Basilico — оберіть час у два дотики", yourTable: "Ваш столик",
      menu: "Меню", searchPh: "Піца, паста, десерти", nothing: "Нічого не знайдено", pizzaNote: "Торкніться піци, щоб обрати розмір, тісто й додаткові інгредієнти.",
      size: "Розмір", crust: "Тісто", extras: "Додаткові інгредієнти", each: "за кожен", addToBag: "До кошика", added: "{x} — у кошику", faved: "Додано в улюблене", unfaved: "Видалено з улюбленого",
      bag: "Ваше замовлення", bagEmpty: "Кошик порожній", bagEmptySub: "Гаряча піца — за 35 хвилин від вас.", browse: "До меню",
      delivery: "Доставка", pickup: "Самовивіз", deliverTo: "Куди доставити", freeFrom: "Додайте ще {n} — і доставка безкоштовна", freeDel: "Доставка безкоштовна",
      tipT: "Чайові кур’єрові", tip: "Чайові", noTip: "Без чайових", center: "Центр", shopAddr: "пл. Оливкова, 9", readyIn: "буде готово за ~20 хв",
      promoPh: "Промокод (спробуйте CIAO10)", apply: "Застосувати", promo: "Промокод", promoOk: "{c} застосовано — знижка 10 %", promoDone: "Промокод застосовано", promoBad: "Цей код не діє",
      subtotal: "Сума", free: "Безкоштовно", placeOrder: "Замовити", payMsg: "Способи оплати — лише демо",
      orderNo: "Замовлення", eta: "~{m} хв", etaLong: "Будемо приблизно за {m} хв",
      st0: "Замовлення прийнято", st1: "У печі", st2: "У дорозі", st3: "Доставлено", stReady: "Можна забирати",
      st0S: "Кухня вже отримала замовлення", st1S: "Випікаємо на дровах за 450 °C", st2S: "Марко вже їде до вас", st3S: "Смачного!", stReadyS: "Заберіть на стійці видачі",
      st0T: "Дякуємо! Замовлення прийнято", st1T: "Ваша піца в печі", st2T: "Уже їде до вас", st3T: "Доставлено!", readyT: "Можна забирати!", readySub: "Назвіть номер замовлення на стійці.",
      courier: "Ваш кур’єр", callMsg: "Дзвінок кур’єрові — лише демо", enjoy: "Смачного! Як вам усе?", rateQ: "Оцініть замовлення", thanks: "Дякуємо за оцінку!",
      orders: "Замовлення", inProgress: "Виконується", completed: "Виконано", details: "Деталі", track: "Відстежити", repeat: "Повторити", noOrders: "Замовлень ще немає",
      tTable: "Бронювання столика", guests: "Гості", date: "Дата", zone: "Де сісти", time: "Час", freeN: "вільно: {n}", noteL: "Побажання", notePh: "День народження, дитячий стілець, алергії…",
      bigGroup: "Для компаній понад 8 осіб зателефонуйте нам — підготуємо довгий стіл.", pickTime: "Оберіть час", bookAt: "Забронювати · {d}, {t}",
      confirmed: "Підтверджено", cancelRes: "Скасувати бронювання", resCancelled: "Бронювання скасовано",
      bookedT: "Столик заброньовано!", bookedSub: "Чекаємо вас {d} о {t}, {g}.", code: "Код бронювання", holdNote: "Тримаємо столик 15 хвилин. Нагадаємо за 2 години.", toCal: "У календар", calMsg: "Додано в календар — лише демо",
      tHome: "Головна", tMenu: "Меню", tTableS: "Столик", tOrders: "Замовлення",
    },
  };

  const seed = () => ({
    cat: "pizza", q: "", bag: [], edit: null, fav: [], mode: "delivery", addr: "home", tip: 1, promo: "", promoOn: false,
    tb: { date: Core.ymd(new Date()), guests: 2, zone: "hall", time: null, note: "" }, res: [],
    orders: [{ id: "SEED01", no: "B-238", at: Date.now() - 4 * 864e5, mode: "delivery", addr: "home", items: [{ id: "margherita", opts: { size: "L", crust: "classic", extra: ["olive"] }, qty: 1 }, { id: "tiramisu", opts: {}, qty: 2 }], total: 29.2, done: true, rated: 5 }],
  });

  function logo(s) {
    return `<svg width="${s}" height="${s}" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#e2412b"/><circle cx="20" cy="20" r="13" fill="#f2c063"/><circle cx="20" cy="20" r="10" fill="#fbf7f2"/><path d="M20 28c-5-4-6-10 0-17 6 7 5 13 0 17z" fill="#2f6b3b"/><path d="M20 27V14" stroke="#fbf7f2" stroke-width="1.2"/></svg>`;
  }

  Core.start({
    id: "food", name: "Basilico", home: "home", state: seed, i18n, actions,
    routes: { home, menu, item: itemView, bag, order: orderView, orders, table, booked },
    tabs: [{ route: "home", icon: "home", label: "tHome" }, { route: "menu", icon: "utensils", label: "tMenu" }, { route: "table", icon: "calendar", label: "tTableS" }, { route: "orders", icon: "receipt", label: "tOrders", badge: () => S().orders.filter(o => stage(o) < 3).length || "" }],
    tick: r => r === "order" || ((r === "home" || r === "orders") && S().orders.some(o => stage(o) < 3)),
    splash: () => `<div class="splash-logo">${logo(88)}<div class="h1">Basilico</div><div class="kick">Pizza · Pasta · Vino</div></div>`,
    about: {
      kind: { en: "Restaurant & delivery app", uk: "Додаток ресторану з доставкою" },
      tagline: { en: "An Italian restaurant in your pocket: delivery, a pizza builder, live courier tracking and table booking.", uk: "Італійський ресторан у кишені: доставка, конструктор піци, кур’єр на карті й бронювання столика." },
      features: [
        { en: "Pizza builder — the pizza redraws with size, crust and every extra topping", uk: "Конструктор піци — піца перемальовується з розміром, тістом і кожним інгредієнтом" },
        { en: "Delivery or pickup, free-delivery threshold, courier tip and promo codes", uk: "Доставка чи самовивіз, поріг безкоштовної доставки, чайові й промокоди" },
        { en: "Live tracking: oven → courier moving on the map → delivered, then rating", uk: "Відстеження наживо: піч → кур’єр рухається картою → доставлено, далі оцінка" },
        { en: "Table booking with guests, seating zone and real free slots", uk: "Бронювання столика: гості, зона залу й справді вільний час" },
        { en: "English / Ukrainian, installable PWA", uk: "Англійська / українська, встановлюється як PWA" },
      ],
    },
  });
})();
