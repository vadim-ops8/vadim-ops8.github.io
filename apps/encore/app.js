/* Encore — concert & theatre tickets as a Telegram Mini App (demo).
   Events by city and genre, an interactive seat map with price zones, QR tickets you can share in Telegram. */
(() => {
  const { icon, t, L, money } = Core;
  const S = () => Core.state;
  const { inTG, haptic, view } = TGKit;

  const CITIES = [{ id: "kyiv", name: { en: "Kyiv", uk: "Київ" } }, { id: "lviv", name: { en: "Lviv", uk: "Львів" } }, { id: "odesa", name: { en: "Odesa", uk: "Одеса" } }];
  const GENRES = [{ id: "concert", name: { en: "Concerts", uk: "Концерти" } }, { id: "standup", name: { en: "Stand-up", uk: "Стендап" } }, { id: "theatre", name: { en: "Theatre", uk: "Театр" } }, { id: "kids", name: { en: "Kids", uk: "Дітям" } }];
  const VENUES = {
    riverside: { name: "Riverside Hall", city: "kyiv", addr: { en: "14 Naberezhna St", uk: "вул. Набережна, 14" } },
    lantern: { name: "Lantern Theatre", city: "lviv", addr: { en: "3 Rynok Sq", uk: "пл. Ринок, 3" } },
    port: { name: "Port Stage", city: "odesa", addr: { en: "1 Harbour Rd", uk: "Портова дорога, 1" } },
    loft: { name: "Loft 21", city: "kyiv", addr: { en: "21 Zavodska St", uk: "вул. Заводська, 21" } },
  };
  const E = (id, genre, venue, title, by, days, time, price, pal, art, desc, o = {}) => ({ id, genre, venue, title, by, days, time, price, pal, art, desc, ...o });
  const EVENTS = [
    E("velvet", "concert", "riverside", { en: "The Velvet Hours", uk: "The Velvet Hours" }, { en: "Indie-rock · album tour", uk: "Інді-рок · тур на підтримку альбому" }, [3, 4], "19:30", 24, ["#ff5c35", "#7b2ff7"], "waves", { en: "Five years, three albums and the loudest quiet band in the country. Two nights only, with a new light show.", uk: "П’ять років, три альбоми й найгучніший тихий гурт країни. Лише два вечори й нове світлове шоу." }, { hot: true }),
    E("vir", "concert", "port", { en: "Oksana Vir", uk: "Оксана Вір" }, { en: "Live with strings quartet", uk: "Наживо зі струнним квартетом" }, [9], "20:00", 30, ["#f7b733", "#fc4a1a"], "sun", { en: "Soulful songs in Ukrainian and English, arranged for voice and strings by the sea.", uk: "Пісні українською та англійською в аранжуванні для голосу й струнних — біля моря." }),
    E("marchenko", "standup", "loft", { en: "Taras Marchenko: Too Honest", uk: "Тарас Марченко: Занадто чесно" }, { en: "Stand-up · 18+", uk: "Стендап · 18+" }, [5, 12], "20:30", 15, ["#00c6ff", "#0072ff"], "mic", { en: "A new hour about family dinners, renovations and why nobody reads the group chat.", uk: "Нова година про сімейні вечері, ремонт і чому ніхто не читає груповий чат." }, { hot: true }),
    E("forest", "theatre", "lantern", { en: "The Forest Song", uk: "Лісова пісня" }, { en: "Drama · new staging", uk: "Драма · нова постановка" }, [6, 7, 14], "19:00", 18, ["#1d976c", "#93f9b9"], "leaves", { en: "Lesya Ukrainka’s classic, staged with live folk music and projection mapping.", uk: "Класика Лесі Українки з живою фолк-музикою та відеомапінгом." }),
    E("aurora", "concert", "loft", { en: "Aurora Nights", uk: "Aurora Nights" }, { en: "Electronic · DJ set till 4 am", uk: "Електроніка · діджей-сет до 4:00" }, [2], "23:00", 20, ["#8e2de2", "#4a00e0"], "rings", { en: "Deep house, analog synths and a room full of lasers.", uk: "Діп-хаус, аналогові синтезатори й зала, повна лазерів." }),
    E("orchestra", "concert", "riverside", { en: "Film Music: Space Themes", uk: "Музика кіно: космос" }, { en: "Symphony orchestra", uk: "Симфонічний оркестр" }, [11, 18], "19:00", 22, ["#141e30", "#4b6cb7"], "stars", { en: "Sixty musicians play the greatest space-movie scores under a starry projection.", uk: "Шістдесят музикантів грають найкращу музику з фільмів про космос під зоряною проєкцією." }),
    E("boom", "kids", "port", { en: "Science Show: Boom!", uk: "Наукове шоу «Бум!»" }, { en: "For ages 5–12", uk: "Для дітей 5–12 років" }, [4, 5], "12:00", 9, ["#f9d423", "#ff4e50"], "bubbles", { en: "Liquid nitrogen, giant bubbles and a rocket launch on stage.", uk: "Рідкий азот, гігантські бульбашки й запуск ракети просто на сцені." }),
    E("improv", "standup", "lantern", { en: "Improv Battle", uk: "Імпров-батл" }, { en: "Comedy · you pick the topics", uk: "Комедія · теми обираєте ви" }, [8], "20:00", 11, ["#ee0979", "#ff6a00"], "mic", { en: "Two teams, no script, the audience decides who wins.", uk: "Дві команди, жодного сценарію, переможця обирає зала." }),
  ];
  const ev = id => EVENTS.find(e => e.id === id);
  const dateOf = (e, i) => Core.ymd(Core.addDays(new Date(), e.days[i]));

  /* seat map: rows curve around the stage; price zones are ordinal, so one hue in three strengths */
  const ROWS = 9, ZONES = [{ id: "vip", rows: [0, 1], k: 2.2, c: "var(--z1)", name: { en: "VIP", uk: "VIP" } }, { id: "a", rows: [2, 3, 4, 5], k: 1.4, c: "var(--z2)", name: { en: "Zone A", uk: "Зона A" } }, { id: "b", rows: [6, 7, 8], k: 1, c: "var(--z3)", name: { en: "Zone B", uk: "Зона B" } }];
  const seatsIn = r => 10 + Math.min(r, 4);
  const zoneOf = r => ZONES.find(z => z.rows.includes(r));
  const seatPrice = (e, r) => Math.round(e.price * zoneOf(r).k);
  const taken = (key, r, s) => { const mid = Math.abs(s - (seatsIn(r) - 1) / 2) / seatsIn(r); return Core.rand(key + r + "-" + s) < .5 - mid * .6 + (r < 2 ? .1 : 0); };
  const MAX = 6;

  /* ---------- poster art ---------- */
  function poster(e, cls = "") {
    const [a, b] = e.pal, uid = "g" + e.id + cls.replace(/\W/g, ""), R = k => Core.rand(e.id + k);
    const shapes = {
      waves: Array.from({ length: 6 }, (_, i) => `<path d="M-10 ${60 + i * 16}q40 -${18 + i * 3} 80 0t80 0t80 0t80 0" fill="none" stroke="#fff" stroke-opacity="${.15 + i * .1}" stroke-width="3"/>`).join(""),
      sun: `<circle cx="210" cy="70" r="46" fill="#fff" opacity=".85"/>${Array.from({ length: 5 }, (_, i) => `<rect x="0" y="${118 + i * 14}" width="320" height="6" fill="#fff" opacity="${.5 - i * .08}"/>`).join("")}`,
      mic: `<circle cx="210" cy="64" r="26" fill="#fff" opacity=".9"/><rect x="204" y="88" width="12" height="60" rx="6" fill="#fff" opacity=".9"/><circle cx="210" cy="64" r="64" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><circle cx="210" cy="64" r="96" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>`,
      leaves: Array.from({ length: 9 }, (_, i) => `<ellipse cx="${40 + R("lx" + i) * 260}" cy="${20 + R("ly" + i) * 150}" rx="${18 + R("lr" + i) * 22}" ry="8" fill="#fff" opacity="${.18 + R("lo" + i) * .4}" transform="rotate(${R("la" + i) * 180} ${40 + R("lx" + i) * 260} ${20 + R("ly" + i) * 150})"/>`).join(""),
      rings: Array.from({ length: 6 }, (_, i) => `<circle cx="200" cy="90" r="${18 + i * 20}" fill="none" stroke="#fff" stroke-opacity="${.55 - i * .08}" stroke-width="${4 - i * .4}"/>`).join(""),
      stars: Array.from({ length: 40 }, (_, i) => `<circle cx="${R("sx" + i) * 320}" cy="${R("sy" + i) * 180}" r="${.6 + R("sr" + i) * 1.8}" fill="#fff" opacity="${.4 + R("so" + i) * .6}"/>`).join("") + `<circle cx="230" cy="70" r="30" fill="#fff" opacity=".12"/><circle cx="222" cy="64" r="30" fill="${b}" opacity=".9"/>`,
      bubbles: Array.from({ length: 12 }, (_, i) => `<circle cx="${R("bx" + i) * 320}" cy="${R("by" + i) * 180}" r="${8 + R("br" + i) * 26}" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`).join(""),
    }[e.art];
    return `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="poster ${cls}"><defs><linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="320" height="180" fill="url(#${uid})"/>${shapes}</svg>`;
  }
  /* pseudo-QR (decorative — encodes nothing) */
  function qr(seed, size = 168) {
    const n = 25, c = size / n; let cells = "";
    const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && Core.rand(seed + x + "," + y) < .48) cells += `<rect x="${x * c}" y="${y * c}" width="${c + .2}" height="${c + .2}"/>`;
    const f = (x, y) => `<rect x="${x * c}" y="${y * c}" width="${7 * c}" height="${7 * c}" fill="#111"/><rect x="${(x + 1) * c}" y="${(y + 1) * c}" width="${5 * c}" height="${5 * c}" fill="#fff"/><rect x="${(x + 2) * c}" y="${(y + 2) * c}" width="${3 * c}" height="${3 * c}" fill="#111"/>`;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="qr"><rect width="${size}" height="${size}" fill="#fff"/><g fill="#111">${cells}</g>${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}</svg>`;
  }

  /* ---------- screens ---------- */
  const dayChip = ymd => { const d = Core.parseYmd(ymd); return `<span class="date-chip"><b>${d.getDate()}</b>${Core.date(d, { month: "short" })}</span>`; };
  const card = e => { const v = VENUES[e.venue]; return `<button class="ev-card" data-go="event/${e.id}"><div class="ev-art">${poster(e)}${dayChip(dateOf(e, 0))}${e.hot ? `<span class="hot">${icon("flame", 12, 2.4)}${t("fewLeft")}</span>` : ""}</div>
      <div class="ev-txt"><b>${Core.esc(L(e.title))}</b><span class="muted small">${v.name} · ${L(CITIES.find(c => c.id === v.city).name)}${e.days.length > 1 ? ` · ${e.days.length} ${t("dates")}` : ""}</span><span class="price">${t("from")} ${money(e.price)}</span></div></button>`; };

  function events() {
    const { city, genre } = S();
    const list = EVENTS.filter(e => (!city || VENUES[e.venue].city === city) && (!genre || e.genre === genre)).sort((a, b) => a.days[0] - b.days[0]);
    const top = !city && !genre ? ev("velvet") : null, upcoming = S().orders.filter(o => o.date >= Core.ymd(new Date()));
    return view(`<header class="hdr"><div class="grow"><div class="logo">ENCORE<i></i></div></div>${Core.langChip()}</header>
      ${upcoming.length ? `<div class="pad"><button class="next-tix" data-go="ticket/${upcoming[0].id}"><span class="ic">${icon("qr", 20)}</span><div class="grow"><b>${Core.esc(L(ev(upcoming[0].ev).title))}</b><div class="tiny">${Core.dayLabel(upcoming[0].date)} · ${Core.hm(ev(upcoming[0].ev).time)} · ${upcoming[0].seats.length} ${Core.plural(upcoming[0].seats.length, { en: ["ticket", "tickets"], uk: ["квиток", "квитки", "квитків"] })}</div></div>${icon("right", 18)}</button></div>` : ""}
      ${top ? `<div class="pad"><button class="feature" data-go="event/${top.id}">${poster(top, "big")}<div class="feature-txt"><span class="kick">${t("featured")}</span><b>${Core.esc(L(top.title))}</b><span>${Core.dayLabel(dateOf(top, 0))} · ${VENUES[top.venue].name}</span></div></button></div>` : ""}
      <div class="hscroll chips-row" data-sx="c"><button class="chip ${!city ? "on" : ""}" data-act="city" data-id="">${t("allCities")}</button>${CITIES.map(c => `<button class="chip ${city === c.id ? "on" : ""}" data-act="city" data-id="${c.id}">${L(c.name)}</button>`).join("")}</div>
      <div class="hscroll chips-row" data-sx="g"><button class="chip line ${!genre ? "on" : ""}" data-act="genre" data-id="">${t("all")}</button>${GENRES.map(g => `<button class="chip line ${genre === g.id ? "on" : ""}" data-act="genre" data-id="${g.id}">${L(g.name)}</button>`).join("")}</div>
      <div class="pad stack" style="margin-top:6px">${list.filter(e => e !== top).map(card).join("") || `<div class="empty">${icon("search", 44)}<div class="h2">${t("nothing")}</div></div>`}</div>`, null);
  }

  function eventView(id) {
    const e = ev(id); if (!e) return events();
    if (S().pick.ev !== id) Core.state.pick = { ev: id, di: 0, seats: [] };
    const v = VENUES[e.venue], di = S().pick.di;
    return view(`<div class="ev-hero">${poster(e, "hero")}${inTG ? "" : `<button class="icon-btn back" data-back="events" aria-label="${t("back")}">${icon("left")}</button>`}<button class="icon-btn share" data-act="shareEv" data-id="${e.id}" aria-label="${t("share")}">${icon("nav", 18)}</button></div>
      <div class="pad ev-body">
        <span class="kick">${L(GENRES.find(g => g.id === e.genre).name)}</span>
        <div class="h1">${Core.esc(L(e.title))}</div><div class="muted">${L(e.by)}</div>
        <div class="facts"><div>${icon("calendar", 18)}<span><b>${Core.dayLabel(dateOf(e, di))}</b><br>${Core.hm(e.time)}</span></div><div>${icon("pin", 18)}<span><b>${v.name}</b><br>${L(v.addr)}, ${L(CITIES.find(c => c.id === v.city).name)}</span></div></div>
        ${e.days.length > 1 ? `<div class="kick" style="margin-top:18px">${t("chooseDate")}</div><div class="chips" style="margin-top:8px">${e.days.map((_, i) => `<button class="chip ${di === i ? "on" : ""}" data-act="di" data-v="${i}">${Core.date(Core.parseYmd(dateOf(e, i)), { weekday: "short", day: "numeric", month: "short" })}</button>`).join("")}</div>` : ""}
        <p style="margin-top:16px">${L(e.desc)}</p>
        <div class="kick" style="margin-top:18px">${t("prices")}</div>
        <div class="zones">${ZONES.map(z => `<div><i style="background:${z.c}"></i><span>${L(z.name)}</span><b>${money(seatPrice(e, z.rows[0]))}</b></div>`).join("")}</div>
      </div>`, { text: t("chooseSeats"), go: `seats/${e.id}` }, false);
  }

  function seats(id) {
    const e = ev(id); if (!e) return events();
    if (S().pick.ev !== id) Core.state.pick = { ev: id, di: 0, seats: [] };
    const p = S().pick, key = e.id + dateOf(e, p.di), sel = p.seats, total = sel.reduce((a, [r]) => a + seatPrice(e, r), 0);
    const W = 340, cx = W / 2; let dots = "";
    for (let r = 0; r < ROWS; r++) {
      const n = seatsIn(r), span = 18.5 * (n - 1), y = 74 + r * 24;
      for (let s = 0; s < n; s++) {
        const x = cx - span / 2 + s * 18.5, curve = Math.pow((x - cx) / (W / 2), 2) * 16, yy = y - curve;
        const isTaken = taken(key, r, s), isSel = sel.some(([a, b]) => a === r && b === s);
        dots += isTaken ? `<rect x="${(x - 7).toFixed(1)}" y="${(yy - 7).toFixed(1)}" width="14" height="14" rx="4" class="seat taken"/>`
          : `<g class="seat-hit" data-act="seat" data-r="${r}" data-s="${s}"><rect x="${(x - 9).toFixed(1)}" y="${(yy - 11).toFixed(1)}" width="18" height="22" fill="transparent"/><rect x="${(x - 7).toFixed(1)}" y="${(yy - 7).toFixed(1)}" width="14" height="14" rx="4" class="seat ${isSel ? "sel" : ""}" style="${isSel ? "" : `fill:${zoneOf(r).c}`}"/>${isSel ? `<path d="M${x - 3.5} ${yy}l2.5 2.5 4.5-5" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>` : ""}</g>`;
      }
      dots += `<text x="12" y="${y - 2}" class="row-n">${r + 1}</text>`;
    }
    return view(`${inTG ? Core.header({ title: t("chooseSeats") }) : Core.header({ title: t("chooseSeats"), back: `event/${e.id}` })}
      <div class="pad"><div class="seat-head"><b>${Core.esc(L(e.title))}</b><span class="muted small">${Core.dayLabel(dateOf(e, p.di))}, ${Core.hm(e.time)} · ${VENUES[e.venue].name}</span></div></div>
      <div class="hall"><svg viewBox="0 0 ${W} 300" class="hall-svg" role="img" aria-label="${t("seatMap")}">
        <path d="M60 30 Q${cx} 6 ${W - 60} 30" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/><text x="${cx}" y="48" text-anchor="middle" class="stage-t">${t("stage")}</text>${dots}</svg></div>
      <div class="pad">
        <div class="legend">${ZONES.map(z => `<span><i style="background:${z.c}"></i>${L(z.name)} · ${money(seatPrice(e, z.rows[0]))}</span>`).join("")}<span><i class="tk"></i>${t("takenL")}</span></div>
        <div class="picked">${sel.length ? sel.map(([r, s]) => `<button class="pick" data-act="seat" data-r="${r}" data-s="${s}"><b>${t("rowSeat", { r: r + 1, s: s + 1 })}</b><span>${L(zoneOf(r).name)} · ${money(seatPrice(e, r))}</span>${icon("x", 14, 2.4)}</button>`).join("") : `<p class="muted small">${t("tapSeats", { n: MAX })}</p>`}</div>
      </div>`, sel.length ? { text: `${t("pay")} ${money(total)} · ${sel.length} ${Core.plural(sel.length, { en: ["ticket", "tickets"], uk: ["квиток", "квитки", "квитків"] })}`, act: "pay" } : { text: t("pickSeats"), act: "pay", disabled: true }, false);
  }

  function ticket(id) {
    const o = S().orders.find(x => x.id === id); if (!o) return tickets();
    const e = ev(o.ev), v = VENUES[e.venue], start = Core.parseYmd(o.date); start.setHours(+e.time.slice(0, 2), +e.time.slice(3));
    const ms = start - Date.now(), dd = Math.floor(ms / 864e5), hh = Math.floor(ms % 864e5 / 36e5);
    return view(`${inTG ? "" : Core.header({ title: t("yourTickets"), back: "tickets" })}
      <div class="pad"><div class="tix-head">${poster(e, "thumb")}<div><b>${Core.esc(L(e.title))}</b><div class="small muted">${Core.dayLabel(o.date)}, ${Core.hm(e.time)}</div><div class="small muted">${v.name}, ${L(v.addr)}</div></div></div>
        ${ms > 0 ? `<div class="countdown">${t("startsIn")} <b>${dd ? t("dh", { d: dd, h: hh }) : t("h", { h: Math.max(1, hh) })}</b></div>` : ""}</div>
      <div class="hscroll tix-row" data-sx="tx">${o.seats.map(([r, s], i) => `<div class="tix"><div class="tix-top"><span class="kick">${t("ticketN", { i: i + 1, n: o.seats.length })}</span><span class="zone-b" style="background:${zoneOf(r).c}">${L(zoneOf(r).name)}</span></div>
        ${qr(o.id + r + s)}<div class="tix-seat"><div><span>${t("row")}</span><b>${r + 1}</b></div><div><span>${t("seat")}</span><b>${s + 1}</b></div><div><span>${t("gate")}</span><b>${r < 2 ? "A" : r < 6 ? "B" : "C"}</b></div></div>
        <div class="tix-code mono">${o.id}-${r + 1}${String(s + 1).padStart(2, "0")}</div></div>`).join("")}</div>
      <div class="pad stack" style="margin-top:14px">
        <div class="grid2"><button class="btn line" data-act="cal" data-id="${o.id}">${icon("calendar", 18)}${t("toCal")}</button><button class="btn line" data-act="shareTix" data-id="${o.id}">${icon("nav", 18)}${t("sendFriend")}</button></div>
        <div class="note small">${icon("info", 16)}<span>${t("entryNote")}</span></div>
      </div>`, null, false);
  }

  function tickets() {
    const today = Core.ymd(new Date()), list = S().orders, up = list.filter(o => o.date >= today), past = list.filter(o => o.date < today);
    const row = o => { const e = ev(o.ev); return `<button class="tix-item ${o.date < today ? "past" : ""}" data-go="ticket/${o.id}">${poster(e, "mini")}<div class="grow"><b>${Core.esc(L(e.title))}</b><div class="tiny muted">${Core.dayLabel(o.date)}, ${Core.hm(e.time)} · ${VENUES[e.venue].name}</div><div class="tiny">${o.seats.map(([r, s]) => t("rowSeat", { r: r + 1, s: s + 1 })).join(", ")}</div></div>${icon("qr", 22)}</button>`; };
    return view(`${Core.header({ title: t("myTickets"), left: true, right: Core.langChip() })}
      <div class="pad stack">${up.length ? up.map(row).join("") : `<div class="empty">${icon("qr", 50)}<div class="h2">${t("noTix")}</div><button class="btn" style="margin-top:16px" data-go="events">${t("findEvent")}</button></div>`}
        ${past.length ? `<div class="kick" style="margin-top:10px">${t("past")}</div>${past.map(row).join("")}` : ""}
        <div class="list" style="margin-top:12px">${Core.langRow()}${Core.resetRow()}</div>
        <p class="tiny muted" style="text-align:center">${inTG ? t("inTG") : t("inBrowser")}</p></div>`, null);
  }

  /* ---------- actions ---------- */
  const actions = {
    city({ id }) { haptic("select"); Core.set(s => s.city = id || null); },
    genre({ id }) { haptic("select"); Core.set(s => s.genre = id || null); },
    di({ v }) { Core.set(s => { s.pick.di = +v; s.pick.seats = []; }); },
    seat({ r, s }) {
      r = +r; s = +s; const sel = S().pick.seats, i = sel.findIndex(([a, b]) => a === r && b === s);
      if (i < 0 && sel.length >= MAX) { haptic("error"); return Core.toast(t("maxSeats", { n: MAX }), "info"); }
      haptic("select"); Core.set(st => i < 0 ? st.pick.seats.push([r, s]) : st.pick.seats.splice(i, 1));
    },
    pay() {
      const p = S().pick; if (!p.seats.length) { haptic("error"); return Core.toast(t("pickSeats"), "info"); }
      TGKit.busy(true);
      setTimeout(() => {
        TGKit.busy(false); const e = ev(p.ev), id = "EN" + Core.uid().slice(0, 4);
        Core.set(s => { s.orders.unshift({ id, ev: e.id, date: dateOf(e, p.di), seats: [...p.seats].sort((a, b) => a[0] - b[0] || a[1] - b[1]), at: Date.now() }); s.pick = { ev: null, di: 0, seats: [] }; });
        haptic("success"); Core.toast(t("paid")); Core.go("ticket/" + id);
      }, 1200);
    },
    shareEv({ id }) { const e = ev(id); TGKit.share(location.href.split("#")[0] + "#/event/" + id, t("shareEvText", { e: L(e.title), d: Core.dayLabel(dateOf(e, 0)) })); },
    shareTix({ id }) { const o = S().orders.find(x => x.id === id), e = ev(o.ev); TGKit.share(location.href.split("#")[0] + "#/event/" + e.id, t("shareTixText", { e: L(e.title), d: Core.dayLabel(o.date), s: o.seats.map(([r, s]) => t("rowSeat", { r: r + 1, s: s + 1 })).join(", ") })); },
    cal({ id }) {
      const o = S().orders.find(x => x.id === id), e = ev(o.ev), st = Core.parseYmd(o.date); st.setHours(+e.time.slice(0, 2), +e.time.slice(3));
      const en = new Date(st.getTime() + 2 * 36e5), f = d => d.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Encore demo//EN", "BEGIN:VEVENT", `UID:${o.id}@encore.demo`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(st)}`, `DTEND:${f(en)}`, `SUMMARY:${L(e.title)}`, `LOCATION:${VENUES[e.venue].name}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      if (inTG) return Core.toast(t("calTG"), "info");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "encore-" + o.id + ".ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
  };

  const i18n = {
    en: {
      fewLeft: "Few left", dates: "dates", from: "from", featured: "This week’s highlight", allCities: "All cities", all: "All", nothing: "Nothing here yet",
      back: "Back", share: "Share", chooseDate: "Choose a date", prices: "Prices", chooseSeats: "Choose seats", seatMap: "Seat map", stage: "STAGE", takenL: "Taken",
      rowSeat: "Row {r}, seat {s}", tapSeats: "Tap seats on the map — up to {n} per order.", pay: "Pay", pickSeats: "Pick your seats", maxSeats: "Up to {n} seats per order", paid: "Done! Your tickets are here",
      yourTickets: "Your tickets", startsIn: "Starts in", dh: "{d} d {h} h", h: "{h} h", ticketN: "Ticket {i} of {n}", row: "Row", seat: "Seat", gate: "Gate",
      toCal: "Calendar", sendFriend: "Send to a friend", entryNote: "Show the QR at the entrance — screen brightness up. Each ticket lets one person in.", calTG: "Calendar export works in the browser version",
      myTickets: "My tickets", noTix: "No tickets yet", findEvent: "Find an event", past: "Past",
      shareEvText: "Let’s go? {e} — {d}", shareTixText: "I got tickets for {e} ({d}): {s} 🎟",
      inTG: "Running inside Telegram", inBrowser: "Browser preview — in Telegram it uses the native buttons and your theme",
      tEvents: "Events", tTickets: "Tickets",
    },
    uk: {
      fewLeft: "Мало квитків", dates: "дати", from: "від", featured: "Головне цього тижня", allCities: "Усі міста", all: "Усе", nothing: "Поки нічого немає",
      back: "Назад", share: "Поділитися", chooseDate: "Оберіть дату", prices: "Ціни", chooseSeats: "Обрати місця", seatMap: "Схема залу", stage: "СЦЕНА", takenL: "Зайнято",
      rowSeat: "Ряд {r}, місце {s}", tapSeats: "Торкніться місць на схемі — до {n} в одному замовленні.", pay: "Оплатити", pickSeats: "Оберіть місця", maxSeats: "Не більше {n} місць в одному замовленні", paid: "Готово! Ваші квитки тут",
      yourTickets: "Ваші квитки", startsIn: "До початку", dh: "{d} дн. {h} год", h: "{h} год", ticketN: "Квиток {i} з {n}", row: "Ряд", seat: "Місце", gate: "Вхід",
      toCal: "У календар", sendFriend: "Надіслати другу", entryNote: "Покажіть QR на вході, збільште яскравість екрана. Один квиток — одна людина.", calTG: "Експорт у календар працює у версії для браузера",
      myTickets: "Мої квитки", noTix: "Квитків ще немає", findEvent: "Знайти подію", past: "Минулі",
      shareEvText: "Підемо? {e} — {d}", shareTixText: "Я взяв(-ла) квитки на {e} ({d}): {s} 🎟",
      inTG: "Працює всередині Telegram", inBrowser: "Перегляд у браузері — у Telegram будуть рідні кнопки й ваша тема",
      tEvents: "Афіша", tTickets: "Квитки",
    },
  };

  const seed = () => ({
    city: null, genre: null, pick: { ev: null, di: 0, seats: [] },
    orders: [{ id: "EN7Q2K", ev: "forest", date: Core.ymd(Core.addDays(new Date(), -20)), seats: [[4, 6], [4, 7]], at: Date.now() - 30 * 864e5 }],
  });

  TGKit.init({ name: "Encore", home: "events", tabs: ["events", "tickets"], actions, accent: "#ff5c35" });
  Core.start({
    id: "encore", name: "Encore", home: "events", state: seed, i18n, actions,
    routes: { events, event: eventView, seats, ticket, tickets },
    tabs: [{ route: "events", icon: "sparkle", label: "tEvents" }, { route: "tickets", icon: "qr", label: "tTickets", badge: () => S().orders.filter(o => o.date >= Core.ymd(new Date())).length || "" }],
    after: name => TGKit.sync(name),
    splash: inTG ? null : () => `<div class="splash-logo"><div class="logo big">ENCORE<i></i></div><div class="kick">Tickets · Telegram Mini App</div></div>`,
    about: {
      kind: { en: "Telegram Mini App · event tickets", uk: "Telegram Mini App · квитки на події" },
      tagline: { en: "Concert, stand-up and theatre tickets without leaving Telegram — pick seats on the map and share the ticket with a friend.", uk: "Квитки на концерти, стендап і театр, не виходячи з Telegram: місця на схемі залу й квиток, яким можна поділитися з другом." },
      features: [
        { en: "Events by city and genre, multiple dates per show", uk: "Афіша за містом і жанром, кілька дат для події" },
        { en: "Interactive seat map with price zones and taken seats", uk: "Інтерактивна схема залу: цінові зони й зайняті місця" },
        { en: "QR tickets with row, seat, gate and a countdown", uk: "QR-квитки з рядом, місцем, входом і зворотним відліком" },
        { en: "Share an event or tickets to any Telegram chat; .ics calendar export", uk: "Поділитися подією чи квитками в будь-який чат Telegram; експорт у календар" },
        { en: "Native Telegram MainButton, BackButton, haptics and theme", uk: "Рідні MainButton і BackButton Telegram, вібрація та тема" },
      ],
    },
  });
  TGKit.mount();
})();
