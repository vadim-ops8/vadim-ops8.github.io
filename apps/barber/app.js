/* Brass & Blade — barbershop booking app (demo). */
(() => {
  const { icon, t, L, money } = Core;
  const S = () => Core.state;

  const SERVICES = [
    { id: "cut", name: { en: "Classic Haircut", uk: "Класична стрижка" }, desc: { en: "Scissor & clipper cut, wash and style", uk: "Ножиці й машинка, миття та укладка" }, price: 35, dur: 45, popular: true },
    { id: "fade", name: { en: "Skin Fade", uk: "Скін-фейд" }, desc: { en: "Seamless fade down to the skin", uk: "Плавний перехід до нуля" }, price: 40, dur: 50, popular: true },
    { id: "combo", name: { en: "Haircut + Beard", uk: "Стрижка + борода" }, desc: { en: "Our signature full service", uk: "Наш фірмовий повний догляд" }, price: 52, dur: 70, popular: true, tag: { en: "Best value", uk: "Вигідно" } },
    { id: "beard", name: { en: "Beard Trim & Shape", uk: "Моделювання бороди" }, desc: { en: "Line-up, trim and beard oil", uk: "Контур, підрівнювання й олія для бороди" }, price: 22, dur: 25, popular: true },
    { id: "shave", name: { en: "Hot Towel Shave", uk: "Гоління з гарячим рушником" }, desc: { en: "Straight razor, hot towels, balm", uk: "Небезпечна бритва, гарячі рушники, бальзам" }, price: 30, dur: 35 },
    { id: "grey", name: { en: "Grey Blending", uk: "Камуфляж сивини" }, desc: { en: "Natural tone, no harsh dye", uk: "Природний тон без різкого фарбування" }, price: 28, dur: 30 },
    { id: "kids", name: { en: "Kids Cut", uk: "Дитяча стрижка" }, desc: { en: "For young gentlemen under 12", uk: "Для юних джентльменів до 12 років" }, price: 25, dur: 30 },
    { id: "head", name: { en: "Head Shave", uk: "Гоління голови" }, desc: { en: "Smooth straight-razor finish", uk: "Ідеально гладко небезпечною бритвою" }, price: 30, dur: 30 },
  ];
  const BARBERS = [
    { id: "marcus", name: { en: "Marcus", uk: "Маркус" }, gen: "Маркуса", role: { en: "Senior Barber", uk: "Старший барбер" }, rating: 4.9, reviews: 214, years: 12, skills: ["fade", "cut", "grey"],
      bio: { en: "Fades, tapers and sharp line-ups. Twelve years behind the chair and still obsessed with clean transitions.", uk: "Фейди, тейпери й чіткі контури. Дванадцять років за кріслом — і досі одержимий чистими переходами." },
      av: { bg: "#3a2f22", skin: "#8d5a3b", hair: "#1b1410", style: 0, beard: 1, shirt: "#d4a85a" } },
    { id: "oleh", name: { en: "Oleh", uk: "Олег" }, gen: "Олега", role: { en: "Master Barber", uk: "Майстер-барбер" }, rating: 5.0, reviews: 187, years: 15, skills: ["shave", "cut", "head"],
      bio: { en: "Classic gentleman cuts and hot towel shaves. Ask him about the history of the straight razor.", uk: "Класичні джентльменські стрижки та гоління з гарячим рушником. Спитайте його про історію небезпечної бритви." },
      av: { bg: "#2b2a33", skin: "#e0b48f", hair: "#6b4a2e", style: 1, beard: 2, shirt: "#4b5a6b" } },
    { id: "leo", name: { en: "Leo", uk: "Лео" }, gen: "Лео", role: { en: "Beard Specialist", uk: "Спеціаліст із бороди" }, rating: 4.8, reviews: 156, years: 7, skills: ["beard", "combo", "shave"],
      bio: { en: "Beards are his canvas. Precise shaping, sculpted line-ups and the best beard-care advice in town.", uk: "Борода — його полотно. Точне моделювання, скульптурні контури й найкращі поради з догляду в місті." },
      av: { bg: "#203029", skin: "#c68e6a", hair: "#2a1d14", style: 2, beard: 1, shirt: "#7d9b76" } },
    { id: "sam", name: { en: "Sam", uk: "Сем" }, gen: "Сема", role: { en: "Barber", uk: "Барбер" }, rating: 4.7, reviews: 68, years: 3, skills: ["kids", "fade", "cut"],
      bio: { en: "Modern textured crops and kids' cuts. Patient, friendly and always on top of the latest trends.", uk: "Сучасні текстуровані кропи та дитячі стрижки. Терплячий, привітний і завжди в курсі трендів." },
      av: { bg: "#33241f", skin: "#f1c7a5", hair: "#b5763b", style: 1, beard: 0, shirt: "#a64b3c" } },
  ];
  const REVIEWS = [
    { who: "James R.", text: { en: "Best fade I've had in years. Booking took ten seconds.", uk: "Найкращий фейд за останні роки. Запис зайняв десять секунд." } },
    { who: "Daniel K.", text: { en: "Proper old-school service, hot towel and all. Coming back.", uk: "Справжній олдскульний сервіс, із гарячим рушником. Повернуся ще." } },
    { who: "Andrii M.", text: { en: "Listened to exactly what I wanted. Beard has never looked better.", uk: "Почув саме те, що я хотів. Борода ще ніколи не виглядала краще." } },
    { who: "Chris P.", text: { en: "Great vibe, great music, sharp result. Worth every dollar.", uk: "Чудова атмосфера, музика й бездоганний результат. Вартий кожного долара." } },
  ];
  const svc = id => SERVICES.find(s => s.id === id), brb = id => BARBERS.find(b => b.id === id);
  const STAMPS = 10;

  /* ---------- illustrated avatar ---------- */
  function avatar(b, size = 56, r = 18) {
    const a = b.av;
    const hair = [
      "M26 33c0-11 6-16 14-16s14 5 14 16c-3-5-8-7-14-7s-11 2-14 7z",
      "M25 34c-1-14 7-21 17-21 8 0 14 5 13 12-1 3-1 6-1 9-3-5-9-8-15-8-6 0-11 3-14 8z",
      "M26.5 31c0-9 6-14 13.5-14S53.5 22 53.5 31c-4-3.5-8.5-4.5-13.5-4.5S30.5 27.5 26.5 31z",
    ][a.style];
    const beard = a.beard === 1 ? `<path d="M26 37c0 12 6 19 14 19s14-7 14-19c-2 4-6 6-14 6s-12-2-14-6z" fill="${a.hair}"/>`
      : a.beard === 2 ? `<path d="M33 45c2-2 4.5-2 7-1 2.5-1 5-1 7 1-2 1-4.5 1.5-7 1-2.5.5-5 0-7-1z" fill="${a.hair}"/><path d="M36 51c1.5 3 6.5 3 8 0-1.5 1-6.5 1-8 0z" fill="${a.hair}"/>` : "";
    return `<svg width="${size}" height="${size}" viewBox="0 0 80 80" style="border-radius:${r}px;display:block"><rect width="80" height="80" fill="${a.bg}"/>
      <circle cx="62" cy="16" r="22" fill="#fff" opacity=".04"/>
      <path d="M12 80c2-15 13-22 28-22s26 7 28 22z" fill="${a.shirt}"/><path d="M33 58l7 9 7-9z" fill="#f3ede2" opacity=".85"/>
      <rect x="34" y="46" width="12" height="13" rx="4" fill="${a.skin}"/><ellipse cx="40" cy="36" rx="14" ry="16.5" fill="${a.skin}"/>
      <ellipse cx="26.5" cy="37" rx="2.5" ry="4" fill="${a.skin}"/><ellipse cx="53.5" cy="37" rx="2.5" ry="4" fill="${a.skin}"/>
      <path d="${hair}" fill="${a.hair}"/>${beard}
      <circle cx="35" cy="36" r="1.4" fill="#1a120c"/><circle cx="45" cy="36" r="1.4" fill="#1a120c"/>
      <path d="M32 31.5q3-1.6 6 0M42 31.5q3-1.6 6 0" stroke="${a.hair}" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
  }
  const anyAvatar = (size = 56) => `<div class="any-av" style="width:${size}px;height:${size}px">${icon("users", size * .42)}</div>`;
  const stars = r => `<span class="stars">${icon("star", 13, 0)}<b>${r.toFixed(1)}</b></span>`;
  const whenTxt = d => { const l = Core.dayLabel(d), rel = l === t("today") || l === t("tomorrow"); return rel ? l.toLowerCase() : (Core.lang === "en" ? "on " : "") + l; };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const durTxt = m => m >= 60 ? `${Math.floor(m / 60)} ${Core.lang === "uk" ? "год" : "h"}${m % 60 ? " " + (m % 60) + " " + t("min") : ""}` : `${m} ${t("min")}`;

  /* ---------- availability ---------- */
  const SLOT_TIMES = []; for (let m = 600; m <= 1170; m += 30) SLOT_TIMES.push(`${Math.floor(m / 60)}:${m % 60 ? "30" : "00"}`);
  const toMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  function busy(barberId, day, time, dur) {
    const start = toMin(time);
    if (start + dur > 20 * 60) return true;
    if (day === Core.ymd(new Date())) { const n = new Date(); if (start < n.getHours() * 60 + n.getMinutes() + 30) return true; }
    if (S().bookings.some(b => b.status === "upcoming" && b.date === day && b.barber === barberId && Math.abs(toMin(b.time) - start) < 60)) return true;
    return Core.rand(barberId + day + time) < .36;
  }
  const freeBarber = (day, time, dur) => BARBERS.find(b => !busy(b.id, day, time, dur));
  const draftTotals = () => { const list = S().draft.services.map(svc); return { list, price: list.reduce((a, s) => a + s.price, 0), dur: list.reduce((a, s) => a + s.dur, 0) }; };
  const upcoming = () => S().bookings.filter(b => b.status === "upcoming" && new Date(Core.parseYmd(b.date).getTime() + toMin(b.time) * 6e4) > new Date()).sort((a, b) => (a.date + a.time.padStart(5, "0")).localeCompare(b.date + b.time.padStart(5, "0")));
  const past = () => S().bookings.filter(b => !upcoming().includes(b)).sort((a, b) => b.date.localeCompare(a.date));

  /* ---------- screens ---------- */
  function greeting() { const h = new Date().getHours(); return t(h < 12 ? "morning" : h < 18 ? "afternoon" : "evening"); }

  function home() {
    const next = upcoming()[0];
    const hero = next ? `
      <div class="next card">
        <div class="row between"><span class="badge">${icon("calendar", 13)}${t("nextVisit")}</span><button class="link" data-go="bookings">${t("details")}</button></div>
        <div class="row" style="margin-top:14px">${avatar(brb(next.barber), 54, 16)}
          <div class="grow"><div class="h2">${Core.dayLabel(next.date)}, ${Core.hm(next.time)}</div>
          <div class="muted small ell">${next.services.map(id => L(svc(id).name)).join(" · ")}</div>
          <div class="small">${t("with")} ${L(brb(next.barber).name)}</div></div></div>
      </div>` : `
      <div class="hero">
        <div class="hero-pole"></div>
        <div class="kick">${t("since")}</div>
        <div class="h1">${t("heroTitle")}</div>
        <p class="muted">${t("heroSub")}</p>
        <button class="btn" data-act="startBooking">${icon("calendar", 19)}${t("bookNow")}</button>
      </div>`;
    const stamps = S().stamps % STAMPS;
    return `
      <header class="hdr"><div class="grow"><div class="muted small">${greeting()}</div><div class="h2">${t("hello")}</div></div>${Core.langChip()}</header>
      <div class="pad">${hero}</div>
      ${next ? `<div class="pad" style="margin-top:12px"><button class="btn block" data-act="startBooking">${icon("plus", 19)}${t("bookAnother")}</button></div>` : ""}
      <section class="sec"><div class="sec-h"><h2>${t("popular")}</h2><button data-go="services">${t("seeAll")}</button></div>
        <div class="hscroll" data-sx="pop">${SERVICES.filter(s => s.popular).map(s => `
          <button class="svc-tile" data-act="quickService" data-id="${s.id}">
            <span class="ic">${icon("scissors", 20)}</span>
            <b>${L(s.name)}</b><span class="muted small">${durTxt(s.dur)}</span><span class="price">${money(s.price)}</span>
          </button>`).join("")}</div></section>
      <section class="sec"><div class="sec-h"><h2>${t("ourBarbers")}</h2></div>
        <div class="hscroll" data-sx="team">${BARBERS.map(b => `
          <button class="barber-tile" data-go="profile-barber/${b.id}">${avatar(b, 120, 20)}
            <b>${L(b.name)}</b><span class="muted small">${L(b.role)}</span>${stars(b.rating)}</button>`).join("")}</div></section>
      <section class="sec pad">
        <div class="loyalty">
          <div class="row between"><div><div class="kick">${t("loyalty")}</div><div class="h2">${t("stampsLeft", { n: STAMPS - stamps })}</div></div>${icon("gift", 28)}</div>
          <div class="stamps">${Array.from({ length: STAMPS }, (_, i) => `<i class="${i < stamps ? "on" : ""}">${i < stamps ? icon("scissors", 14) : i === STAMPS - 1 ? icon("gift", 14) : ""}</i>`).join("")}</div>
        </div>
      </section>
      <section class="sec pad">
        <div class="card shop">
          <div class="map">${mapArt()}</div>
          <div class="row" style="margin-top:14px"><div class="grow"><b>Brass &amp; Blade</b><div class="muted small">${t("address")}</div></div>
            <span class="badge ok">${t(openNow() ? "openNow" : "closed")}</span></div>
          <div class="row small muted" style="margin-top:10px">${icon("clock", 16)}${t("hours")}</div>
          <div class="grid2" style="margin-top:14px"><button class="btn ghost sm" data-act="fake" data-msg="callMsg">${icon("phone", 17)}${t("call")}</button><button class="btn ghost sm" data-act="fake" data-msg="routeMsg">${icon("nav", 17)}${t("route")}</button></div>
        </div>
      </section>`;
  }
  const openNow = () => { const h = new Date().getHours(); return h >= 10 && h < 20; };
  const mapArt = () => `<svg viewBox="0 0 320 110" preserveAspectRatio="xMidYMid slice"><rect width="320" height="110" fill="var(--surface2)"/>
    <g stroke="var(--bg)" stroke-width="9" fill="none"><path d="M-10 70 340 40"/><path d="M90 -10 120 130"/><path d="M210 -10 230 130"/><path d="M-10 18 330 0"/></g>
    <g stroke="var(--bg)" stroke-width="4" fill="none" opacity=".7"><path d="M0 100 320 80"/><path d="M40 0 60 110"/><path d="M280 0 270 110"/></g>
    <circle cx="165" cy="52" r="18" fill="var(--accent)" opacity=".18"/><circle cx="165" cy="52" r="7" fill="var(--accent)"/><circle cx="165" cy="52" r="3" fill="var(--bg)"/></svg>`;

  const steps = n => `<div class="steps">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div>`;

  function services() {
    const d = S().draft, tot = draftTotals();
    return {
      body: `${Core.header({ title: t("chooseServices"), back: "home" })}${steps(1)}
        <div class="pad stack" style="margin-top:18px">${SERVICES.map(s => {
          const on = d.services.includes(s.id);
          return `<button class="svc-row ${on ? "on" : ""}" data-act="toggleService" data-id="${s.id}">
            <div class="grow"><div class="row" style="gap:8px"><b>${L(s.name)}</b>${s.tag ? `<span class="badge">${L(s.tag)}</span>` : ""}</div>
            <div class="muted small">${L(s.desc)}</div><div class="small meta">${icon("clock", 14)}${durTxt(s.dur)}<span class="price">${money(s.price)}</span></div></div>
            <span class="check">${icon("check", 16, 3)}</span></button>`;
        }).join("")}</div>`,
      dock: `<button class="btn block" data-go="barber" ${tot.list.length ? "" : "disabled"}>${tot.list.length ? `${t("continue")} <span class="sub">· ${money(tot.price)} · ${durTxt(tot.dur)}</span>` : t("pickService")}</button>`,
    };
  }

  function barber() {
    const d = S().draft;
    if (!d.services.length) return services();
    const opt = (id, av, name, sub, extra = "") => `<button class="pick-row ${d.barber === id ? "on" : ""}" data-act="pickBarber" data-id="${id}">${av}
      <div class="grow"><b>${name}</b><div class="muted small">${sub}</div>${extra}</div><span class="radio"></span></button>`;
    return {
      body: `${Core.header({ title: t("chooseBarber"), back: "services" })}${steps(2)}
        <div class="pad stack" style="margin-top:18px">
          ${opt("any", anyAvatar(54), t("anyBarber"), t("anySub"))}
          ${BARBERS.map(b => opt(b.id, avatar(b, 54, 16), L(b.name), L(b.role), `<div class="row small" style="gap:10px;margin-top:3px">${stars(b.rating)}<span class="muted">${b.reviews} ${t("reviews")}</span></div>`)).join("")}
        </div>`,
      dock: `<button class="btn block" data-go="slot" ${d.barber ? "" : "disabled"}>${t("continue")}</button>`,
    };
  }

  function slot() {
    const d = S().draft, tot = draftTotals();
    if (!d.services.length || !d.barber) return barber();
    const days = Array.from({ length: 14 }, (_, i) => Core.addDays(new Date(), i));
    if (!d.date) d.date = Core.ymd(days[0]);
    const isFree = tm => d.barber === "any" ? !!freeBarber(d.date, tm, tot.dur) : !busy(d.barber, d.date, tm, tot.dur);
    const groups = [["morning2", 0, 720], ["afternoon2", 720, 1020], ["evening2", 1020, 1440]];
    const anyFree = SLOT_TIMES.some(isFree);
    return {
      body: `${Core.header({ title: t("pickTime"), back: "barber" })}${steps(3)}
        <div class="month pad">${cap(Core.date(Core.parseYmd(d.date), { month: "long", year: "numeric" }))}</div>
        <div class="hscroll days" data-sx="days">${days.map(day => {
          const y = Core.ymd(day);
          return `<button class="day ${y === d.date ? "on" : ""}" data-act="pickDate" data-d="${y}"><span>${Core.date(day, { weekday: "short" })}</span><b>${day.getDate()}</b></button>`;
        }).join("")}</div>
        <div class="pad">${anyFree ? groups.map(([k, a, b]) => {
          const list = SLOT_TIMES.filter(tm => toMin(tm) >= a && toMin(tm) < b);
          return `<div class="slot-h muted small">${t(k)}</div><div class="slots">${list.map(tm => `<button class="chip ${d.time === tm ? "on" : ""} ${isFree(tm) ? "" : "off"}" data-act="pickTime" data-t="${tm}">${Core.hm(tm)}</button>`).join("")}</div>`;
        }).join("") : `<div class="empty">${icon("calendar", 48)}<div class="h2">${t("fullDay")}</div><p>${t("fullDaySub")}</p></div>`}</div>`,
      dock: `<button class="btn block" data-go="confirm" ${d.time && isFree(d.time) ? "" : "disabled"}>${t("continue")}</button>`,
    };
  }

  function confirm() {
    const d = S().draft, tot = draftTotals();
    if (!d.time) return slot();
    const b = d.barber === "any" ? null : brb(d.barber);
    return {
      body: `${Core.header({ title: t("confirm"), back: "slot" })}${steps(4)}
        <div class="pad stack" style="margin-top:18px">
          <div class="card">
            <div class="row">${b ? avatar(b, 54, 16) : anyAvatar(54)}<div class="grow"><b>${b ? L(b.name) : t("anyBarber")}</b><div class="muted small">${b ? L(b.role) : t("anySub")}</div></div></div>
            <div class="when"><div>${icon("calendar", 18)}<span>${Core.date(Core.parseYmd(d.date), { weekday: "long", day: "numeric", month: "long" })}</span></div>
              <div>${icon("clock", 18)}<span>${Core.hm(d.time)} – ${Core.hm(`${Math.floor((toMin(d.time) + tot.dur) / 60)}:${String((toMin(d.time) + tot.dur) % 60).padStart(2, "0")}`)}</span></div>
              <div>${icon("pin", 18)}<span>${t("address")}</span></div></div>
          </div>
          <div class="card">${tot.list.map(s => `<div class="row between line"><span>${L(s.name)}</span><span>${money(s.price)}</span></div>`).join("")}
            <div class="row between line total"><b>${t("total")}</b><b>${money(tot.price)}</b></div>
            <div class="muted small" style="margin-top:8px">${icon("card", 15)} ${t("payAtShop")}</div></div>
          <div class="field"><label>${t("note")}</label><textarea class="input" data-model="draft.note" placeholder="${t("notePh")}">${Core.esc(d.note || "")}</textarea></div>
          <button class="toggle-row ${d.remind ? "on" : ""}" data-act="toggleRemind"><span class="grow">${t("remind")}</span><span class="switch"></span></button>
        </div>`,
      dock: `<button class="btn block" data-act="book">${t("confirmBooking")} <span class="sub">· ${money(tot.price)}</span></button>`,
    };
  }

  function booked(id) {
    const bk = S().bookings.find(b => b.id === id);
    if (!bk) return home();
    return {
      tabs: false,
      body: `<div class="success"><div class="burst">${icon("check", 46, 3)}</div>
        <div class="h1">${t("bookedTitle")}</div>
        <p class="muted" style="margin:10px 0 26px">${t("bookedSub", { barber: L(brb(bk.barber).name), day: whenTxt(bk.date), time: Core.hm(bk.time) })}</p>
        <div class="card ticket"><div class="row between"><span class="muted small">${t("code")}</span><b class="mono">#${bk.id}</b></div>
          <div class="row between"><span class="muted small">${t("stampEarned")}</span><b>+1 ${icon("scissors", 14)}</b></div></div>
        </div>`,
      dock: `<div class="stack"><button class="btn block" data-act="fake" data-msg="calMsg">${icon("calendar", 19)}${t("addCal")}</button><button class="btn block ghost" data-go="bookings">${t("myBookings")}</button></div>`,
    };
  }

  function bookings() {
    const tab = S().bTab, list = tab === "past" ? past() : upcoming();
    return `${Core.header({ title: t("myBookings"), left: true, right: Core.langChip() })}
      <div class="pad"><div class="seg"><button class="${tab !== "past" ? "on" : ""}" data-act="bTab" data-v="up">${t("upcoming")} (${upcoming().length})</button><button class="${tab === "past" ? "on" : ""}" data-act="bTab" data-v="past">${t("past")}</button></div></div>
      <div class="pad stack" style="margin-top:16px">${list.length ? list.map(bk => {
        const b = brb(bk.barber), dt = Core.parseYmd(bk.date), isUp = tab !== "past";
        return `<div class="card bk ${bk.status === "cancelled" ? "cancelled" : ""}">
          <div class="row"><div class="datebox"><span>${Core.date(dt, { month: "short" })}</span><b>${dt.getDate()}</b></div>
            <div class="grow"><b>${Core.date(dt, { weekday: "long" })}, ${Core.hm(bk.time)}</b><div class="muted small ell">${bk.services.map(id => L(svc(id).name)).join(" · ")}</div>
            <div class="small row" style="gap:6px;margin-top:2px">${avatar(b, 20, 6)}${L(b.name)} · ${money(bk.price)}</div></div></div>
          ${isUp ? `<div class="grid2" style="margin-top:14px"><button class="btn line sm" data-act="askCancel" data-id="${bk.id}">${t("cancel")}</button><button class="btn sm" data-act="fake" data-msg="calMsg">${icon("calendar", 16)}${t("calShort")}</button></div>`
            : bk.status === "cancelled" ? `<div class="badge mute" style="margin-top:12px">${t("cancelled")}</div>` : `<button class="btn line sm block" style="margin-top:14px" data-act="rebook" data-id="${bk.id}">${icon("refresh", 16)}${t("rebook")}</button>`}
        </div>`;
      }).join("") : `<div class="empty">${icon("calendar", 52)}<div class="h2">${t(tab === "past" ? "noPast" : "noUpcoming")}</div><p>${t("emptySub")}</p><button class="btn" style="margin-top:18px" data-act="startBooking">${t("bookNow")}</button></div>`}</div>`;
  }

  function profile() {
    const visits = S().bookings.filter(b => b.status !== "cancelled").length;
    return `${Core.header({ title: t("profile"), left: true })}
      <div class="pad">
        <div class="card me"><div class="initials">AC</div><div class="grow"><div class="h2">${t("userName")}</div><div class="muted small">+1 (555) 014-2290</div></div></div>
        <div class="grid3"><div class="card"><b>${visits}</b><span class="muted tiny">${t("visits")}</span></div><div class="card"><b>${S().stamps % STAMPS}/${STAMPS}</b><span class="muted tiny">${t("stamps")}</span></div><div class="card"><b>${money(S().saved)}</b><span class="muted tiny">${t("saved")}</span></div></div>
        <div class="list" style="margin-top:16px">
          ${Core.langRow()}
          <button class="item toggle-row ${S().notif ? "on" : ""}" data-act="toggleNotif"><span class="ic">${icon("bell", 20)}</span><span class="grow">${t("notifications")}</span><span class="switch"></span></button>
          <button class="item" data-act="fake" data-msg="payMsg"><span class="ic">${icon("card", 20)}</span><span class="grow">${t("payment")}</span>${icon("right", 18)}</button>
          ${Core.resetRow()}
        </div>
        <p class="muted tiny" style="text-align:center;margin-top:22px">Brass &amp; Blade · v1.0 · ${t("demoNote")}</p>
      </div>`;
  }

  function barberProfile(id) {
    const b = brb(id); if (!b) return home();
    const rv = [0, 1, 2, 3].filter(i => Core.rand(b.id + i) > .3).slice(0, 2).map(i => REVIEWS[i]);
    return {
      tabs: false,
      body: `<div class="bp-hero">${avatar(b, 390, 0)}<div class="bp-fade"></div>
          <div class="bp-top"><button class="icon-btn" data-back="home">${icon("left")}</button></div></div>
        <div class="pad bp-body">
          <div class="h1">${L(b.name)}</div><div class="muted">${L(b.role)}</div>
          <div class="grid3" style="margin-top:18px"><div class="card"><b>${b.rating.toFixed(1)}</b><span class="muted tiny">${t("rating")}</span></div><div class="card"><b>${b.reviews}</b><span class="muted tiny">${t("reviewsT")}</span></div><div class="card"><b>${b.years}</b><span class="muted tiny">${t("years")}</span></div></div>
          <p style="margin-top:18px">${L(b.bio)}</p>
          <div class="kick" style="margin-top:22px">${t("specialties")}</div>
          <div class="chips" style="margin-top:10px">${b.skills.map(s => `<span class="chip">${L(svc(s).name)}</span>`).join("")}</div>
          <div class="kick" style="margin-top:24px">${t("whatClients")}</div>
          <div class="stack" style="margin-top:10px">${rv.map(r => `<div class="card"><div class="row between"><b class="small">${r.who}</b><span class="stars">${icon("star", 12, 0).repeat(5)}</span></div><p class="small muted" style="margin-top:6px">${L(r.text)}</p></div>`).join("")}</div>
        </div>`,
      dock: `<button class="btn block" data-act="bookWith" data-id="${b.id}">${t("bookWith", { name: Core.lang === "uk" ? b.gen : L(b.name) })}</button>`,
    };
  }

  /* ---------- actions ---------- */
  const actions = {
    startBooking() { Core.set(s => s.draft = { services: [], barber: null, date: null, time: null, remind: true }); Core.go("services"); },
    quickService({ id }) { Core.set(s => s.draft = { services: [id], barber: null, date: null, time: null, remind: true }); Core.go("services"); },
    bookWith({ id }) { Core.set(s => s.draft = { services: [], barber: id, date: null, time: null, remind: true }); Core.go("services"); },
    toggleService({ id }) { Core.set(s => { const a = s.draft.services; a.includes(id) ? a.splice(a.indexOf(id), 1) : a.push(id); s.draft.time = null; }); },
    pickBarber({ id }) { Core.set(s => { s.draft.barber = id; s.draft.time = null; }); },
    pickDate({ d }) { Core.set(s => { s.draft.date = d; s.draft.time = null; }); },
    pickTime({ t: tm }) { Core.set(s => s.draft.time = tm); },
    toggleRemind() { Core.set(s => s.draft.remind = !s.draft.remind); },
    toggleNotif() { Core.set(s => s.notif = !s.notif); },
    book() {
      const d = S().draft, tot = draftTotals();
      const barberId = d.barber === "any" ? freeBarber(d.date, d.time, tot.dur)?.id : d.barber;
      if (!barberId) return Core.toast(t("slotGone"), "x");
      const id = Core.uid();
      Core.set(s => { s.bookings.push({ id, services: [...d.services], barber: barberId, date: d.date, time: d.time, price: tot.price, status: "upcoming", note: d.note || "" }); s.stamps++; s.draft = { services: [], barber: null, date: null, time: null, remind: true }; });
      Core.go("booked/" + id);
    },
    bTab({ v }) { Core.set(s => s.bTab = v); },
    askCancel({ id }) {
      Core.sheet(() => `<div class="h2">${t("cancelQ")}</div><p class="muted" style="margin:8px 0 20px">${t("cancelSub")}</p>
        <div class="stack"><button class="btn block danger" data-act="doCancel" data-id="${id}">${t("yesCancel")}</button><button class="btn block ghost" data-act="__close">${t("keep")}</button></div>`);
    },
    doCancel({ id }) { Core.closeSheet(); Core.set(s => { const b = s.bookings.find(x => x.id === id); b.status = "cancelled"; s.stamps = Math.max(0, s.stamps - 1); }); Core.toast(t("cancelledMsg")); },
    rebook({ id }) { const b = S().bookings.find(x => x.id === id); Core.set(s => s.draft = { services: [...b.services], barber: b.barber, date: null, time: null, remind: true }); Core.go("slot"); },
    fake({ msg }) { Core.toast(t(msg), "info"); },
  };

  /* ---------- i18n ---------- */
  const i18n = {
    en: {
      morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening", hello: "Alex 👋", userName: "Alex Carter",
      since: "Est. 2014 · Gentlemen's barbershop", heroTitle: "Look sharp.\nBook your chair.", heroSub: "Pick a service, a barber and a time — done in under a minute.",
      bookNow: "Book now", bookAnother: "Book another visit", nextVisit: "Next visit", details: "Details", with: "with",
      popular: "Popular services", seeAll: "See all", ourBarbers: "Our barbers", loyalty: "Loyalty card", stampsLeft: "{n} visits to a free cut",
      address: "48 Foundry Lane, Downtown", openNow: "Open now", closed: "Closed now", hours: "Every day · 10:00 AM – 8:00 PM", call: "Call", route: "Directions",
      callMsg: "Calling the shop… (demo)", routeMsg: "Opening maps… (demo)", calMsg: "Added to your calendar", payMsg: "Payment methods — coming soon",
      chooseServices: "Services", pickService: "Select at least one service", continue: "Continue",
      chooseBarber: "Choose a barber", anyBarber: "Any available", anySub: "Fastest way to get a slot", reviews: "reviews",
      pickTime: "Date & time", morning2: "Morning", afternoon2: "Afternoon", evening2: "Evening", fullDay: "Fully booked", fullDaySub: "Try another day — we usually have slots tomorrow.",
      confirm: "Confirm", payAtShop: "Pay at the shop — card or cash", note: "Note for the barber", notePh: "E.g. keep the length on top", remind: "Remind me 2 hours before",
      confirmBooking: "Confirm booking", slotGone: "This slot was just taken", bookedTitle: "You're booked!", bookedSub: "{barber} will see you {day} at {time}.",
      code: "Booking code", stampEarned: "Loyalty stamp", addCal: "Add to calendar", calShort: "Calendar", reviewsT: "Reviews", myBookings: "My bookings",
      upcoming: "Upcoming", past: "History", cancelled: "Cancelled", rebook: "Book again", noUpcoming: "No upcoming visits", noPast: "No history yet", emptySub: "Your bookings will show up here.",
      cancelQ: "Cancel this booking?", cancelSub: "Free cancellation up to 2 hours before your visit.", yesCancel: "Yes, cancel", keep: "Keep booking", cancelledMsg: "Booking cancelled",
      profile: "Profile", visits: "Visits", stamps: "Stamps", saved: "Saved", notifications: "Notifications", payment: "Payment methods",
      rating: "Rating", years: "Years", specialties: "Specialties", whatClients: "What clients say", bookWith: "Book with {name}",
      tHome: "Home", tBook: "Book", tBookings: "Bookings", tProfile: "Profile",
    },
    uk: {
      morning: "Доброго ранку", afternoon: "Добрий день", evening: "Добрий вечір", hello: "Олександре 👋", userName: "Олександр Коваль",
      since: "З 2014 року · Чоловічий барбершоп", heroTitle: "Виглядай бездоганно.\nЗапишись у крісло.", heroSub: "Обери послугу, майстра й час — менш ніж за хвилину.",
      bookNow: "Записатися", bookAnother: "Записатися ще раз", nextVisit: "Наступний візит", details: "Деталі", with: "Майстер:",
      popular: "Популярні послуги", seeAll: "Усі", ourBarbers: "Наші барбери", loyalty: "Картка лояльності", stampsLeft: "Ще {n} до безкоштовної стрижки",
      address: "вул. Ливарна, 48, центр", openNow: "Відчинено", closed: "Зачинено", hours: "Щодня · 10:00 – 20:00", call: "Подзвонити", route: "Маршрут",
      callMsg: "Дзвонимо в барбершоп… (демо)", routeMsg: "Відкриваємо карту… (демо)", calMsg: "Додано в календар", payMsg: "Способи оплати — незабаром",
      chooseServices: "Послуги", pickService: "Оберіть хоча б одну послугу", continue: "Далі",
      chooseBarber: "Оберіть барбера", anyBarber: "Будь-хто вільний", anySub: "Найшвидше знайти час", reviews: "відгуків",
      pickTime: "Дата й час", morning2: "Ранок", afternoon2: "День", evening2: "Вечір", fullDay: "Усе зайнято", fullDaySub: "Спробуйте інший день — зазвичай завтра є вільні місця.",
      confirm: "Підтвердження", payAtShop: "Оплата в барбершопі — карткою чи готівкою", note: "Побажання для барбера", notePh: "Напр.: залишити довжину зверху", remind: "Нагадати за 2 години",
      confirmBooking: "Підтвердити запис", slotGone: "Цей час щойно зайняли", bookedTitle: "Вас записано!", bookedSub: "{barber} чекатиме на вас {day} о {time}.",
      code: "Код запису", stampEarned: "Штамп лояльності", addCal: "Додати в календар", calShort: "Календар", reviewsT: "Відгуки", myBookings: "Мої записи",
      upcoming: "Майбутні", past: "Історія", cancelled: "Скасовано", rebook: "Записатися знову", noUpcoming: "Немає майбутніх візитів", noPast: "Історія порожня", emptySub: "Тут з’являться ваші записи.",
      cancelQ: "Скасувати запис?", cancelSub: "Безкоштовне скасування не пізніше ніж за 2 години до візиту.", yesCancel: "Так, скасувати", keep: "Залишити", cancelledMsg: "Запис скасовано",
      profile: "Профіль", visits: "Візити", stamps: "Штампи", saved: "Заощаджено", notifications: "Сповіщення", payment: "Способи оплати",
      rating: "Рейтинг", years: "Років досвіду", specialties: "Спеціалізація", whatClients: "Що кажуть клієнти", bookWith: "Записатися до {name}",
      tHome: "Головна", tBook: "Запис", tBookings: "Записи", tProfile: "Профіль",
    },
  };

  const seed = () => {
    const ago = d => Core.ymd(Core.addDays(new Date(), -d));
    return {
      draft: { services: [], barber: null, date: null, time: null, remind: true },
      bookings: [
        { id: "K4F9QZ", services: ["combo"], barber: "marcus", date: ago(24), time: "17:30", price: 52, status: "done" },
        { id: "P2LM7A", services: ["fade", "beard"], barber: "leo", date: ago(53), time: "12:00", price: 62, status: "done" },
      ],
      stamps: 6, saved: 18, notif: true, bTab: "up",
    };
  };

  Core.start({
    id: "barber", name: "Brass & Blade", home: "home", state: seed, i18n, actions,
    routes: { home, services, barber, slot, confirm, booked, bookings, profile, "profile-barber": barberProfile },
    tabs: [{ route: "home", icon: "home", label: "tHome" }, { route: "services", icon: "scissors", label: "tBook" }, { route: "bookings", icon: "calendar", label: "tBookings", badge: () => upcoming().length || "" }, { route: "profile", icon: "user", label: "tProfile" }],
    splash: () => `<div class="splash-logo">${logo(84)}<div class="h1">Brass &amp; Blade</div><div class="kick">Barbershop · Est. 2014</div></div>`,
    about: {
      kind: { en: "Barbershop booking app", uk: "Додаток для запису в барбершоп" },
      tagline: { en: "A booking app for a gentlemen's barbershop: services, barbers, real-time slots, loyalty stamps.", uk: "Додаток для запису в чоловічий барбершоп: послуги, барбери, вільні слоти в реальному часі, картка лояльності." },
      features: [
        { en: "4-step booking: services → barber → time → confirm", uk: "Запис у 4 кроки: послуги → барбер → час → підтвердження" },
        { en: "Live availability per barber, or “any available”", uk: "Вільні слоти для кожного барбера або «будь-хто вільний»" },
        { en: "Upcoming visits, cancellation and one-tap rebooking", uk: "Майбутні візити, скасування й повторний запис в один дотик" },
        { en: "Digital loyalty card with stamps", uk: "Цифрова картка лояльності зі штампами" },
        { en: "English / Ukrainian, works offline as a PWA", uk: "Англійська / українська, працює офлайн як PWA" },
      ],
    },
  });

  function logo(s) {
    return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"><circle cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="24" opacity=".35"/>
      <path d="M22 44 42 20M42 44 22 20"/><circle cx="20" cy="46" r="4"/><circle cx="44" cy="46" r="4"/></svg>`;
  }
})();
