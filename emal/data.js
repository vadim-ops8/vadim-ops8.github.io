/* Дані клініки «Емаль» (вигаданий бренд). Спільні для сторінки (ema.js) і серверної функції netlify/functions/emal-chat.mjs,
   тож AI-режим і демо-режим знають одне й те саме. */

export const CLINIC = {
  name: "Емаль",
  phone: "+380 44 555 01 20",
  address: { uk: "Київ, вул. Костянтинівська, 21 (Поділ)", en: "21 Kostiantynivska St, Podil, Kyiv" },
  metro: { uk: "5 хвилин пішки від метро «Контрактова площа»", en: "5 minutes' walk from Kontraktova Ploshcha metro" },
  parking: { uk: "Безкоштовне паркування у дворі — скажіть охоронцю, що ви до «Емалі»", en: "Free parking in the courtyard — tell the guard you're visiting Emal" },
  hours: { uk: "Пн–Пт 9:00–20:00, Сб 10:00–16:00, Нд — вихідний", en: "Mon–Fri 9:00–20:00, Sat 10:00–16:00, Sun closed" },
  open: { 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [10, 16] }
};

export const SERVICES = [
  { id: "consult", min: 30, price: 400, from: false, doctors: ["koval", "marchenko", "hnatiuk", "bondar"],
    name: { uk: "Консультація і план лікування", en: "Consultation & treatment plan" },
    note: { uk: "огляд, знімок 3D за потреби, план з цінами; вартість консультації віднімаємо, якщо почнете лікування", en: "check-up, 3D scan if needed, a priced plan; the fee is deducted if you start treatment" },
    kw: ["консульт", "огляд", "порад", "план", "перший прийом", "перевір", "consult", "check-up", "checkup", "exam", "осмотр"] },
  { id: "hygiene", min: 60, price: 1900, from: false, doctors: ["lysenko"],
    name: { uk: "Професійна гігієна", en: "Professional cleaning" },
    note: { uk: "ультразвук, Air Flow, полірування, фторування", en: "ultrasonic scaling, Air Flow, polishing, fluoride" },
    kw: ["гігієн", "чистк", "чищен", "почист", "наліт", "камін", "airflow", "air flow", "cleaning", "clean", "hygien", "scaling", "tartar", "чистка"] },
  { id: "filling", min: 60, price: 1600, from: true, doctors: ["koval"],
    name: { uk: "Лікування карієсу", en: "Cavity treatment" },
    note: { uk: "пломба зі світлополімеру, під мікроскопом, з анестезією", en: "composite filling under a microscope, with anaesthesia" },
    kw: ["карієс", "пломб", "дірк", "лікув зуб", "вилікув", "caries", "cavity", "filling", "кариес"] },
  { id: "endo", min: 90, price: 4200, from: true, doctors: ["koval"],
    name: { uk: "Лікування каналів", en: "Root canal treatment" },
    note: { uk: "під мікроскопом за 1–2 візити; ціна залежить від кількості каналів", en: "under a microscope in 1–2 visits; price depends on the number of canals" },
    kw: ["канал", "нерв", "пульпіт", "періодонтит", "root canal", "canal", "nerve", "нерв"] },
  { id: "whitening", min: 90, price: 6500, from: false, doctors: ["lysenko"],
    name: { uk: "Відбілювання", en: "Teeth whitening" },
    note: { uk: "кабінетне, до 8 тонів за візит; перед ним потрібна гігієна", en: "in-office, up to 8 shades per visit; a cleaning is required first" },
    kw: ["відбіл", "білі зуб", "біліш", "white", "bleach", "отбел"] },
  { id: "implant", min: 60, price: 22000, from: true, doctors: ["marchenko"],
    name: { uk: "Імплантація", en: "Dental implant" },
    note: { uk: "імплант + абатмент; коронка окремо від 9 000 ₴; перший візит — консультація з 3D-знімком", en: "implant + abutment; crown from ₴9,000 extra; the first visit is a consultation with a 3D scan" },
    kw: ["імплант", "вставити зуб", "немає зуба", "нема зуба", "відновити зуб", "implant", "missing tooth", "имплант"] },
  { id: "kids", min: 40, price: 700, from: false, doctors: ["hnatiuk"],
    name: { uk: "Дитячий прийом", en: "Children's visit" },
    note: { uk: "з 2 років; перший візит — знайомство без лікування", en: "from age 2; the first visit is a get-to-know-you, no treatment" },
    kw: ["дит", "дитин", "син", "доньк", "малюк", "молочн", "kid", "child", "son", "daughter", "baby", "ребен", "детск"] },
  { id: "aligners", min: 45, price: 45000, from: true, doctors: ["bondar"],
    name: { uk: "Елайнери", en: "Clear aligners" },
    note: { uk: "прозорі капи замість брекетів; консультація ортодонта з 3D-скануванням — 600 ₴", en: "clear trays instead of braces; orthodontist consultation with a 3D scan — ₴600" },
    kw: ["елайнер", "капи", "капа", "брекет", "кривi", "криві", "прикус", "ортодонт", "aligner", "braces", "invisalign", "orthodont", "брекеты"] }
];

export const DOCTORS = [
  { id: "koval", name: { uk: "Ірина Коваль", en: "Iryna Koval" }, role: { uk: "Терапевтка, ендодонтка", en: "General dentist, endodontist" }, years: 12, days: [1, 2, 4, 5], hours: [9, 18], tint: "#BFD6FF",
    bio: { uk: "Лікує під мікроскопом, рятує зуби, які інші радять видаляти.", en: "Works under a microscope and saves teeth others suggest pulling." } },
  { id: "lysenko", name: { uk: "Софія Лисенко", en: "Sofiia Lysenko" }, role: { uk: "Гігієністка", en: "Dental hygienist" }, years: 7, days: [1, 3, 4, 5, 6], hours: [10, 20], tint: "#CDEFE4",
    bio: { uk: "Найделікатніша чистка у місті — так пишуть у відгуках.", en: "\"The gentlest cleaning in town\" — say the reviews." } },
  { id: "marchenko", name: { uk: "Олег Марченко", en: "Oleh Marchenko" }, role: { uk: "Хірург-імплантолог", en: "Implant surgeon" }, years: 15, days: [2, 3, 5], hours: [10, 19], tint: "#E6DDFB",
    bio: { uk: "Понад 2 000 імплантів, планує операцію в 3D до міліметра.", en: "2,000+ implants; plans every surgery in 3D to the millimetre." } },
  { id: "hnatiuk", name: { uk: "Марта Гнатюк", en: "Marta Hnatiuk" }, role: { uk: "Дитяча стоматологиня", en: "Paediatric dentist" }, years: 9, days: [1, 2, 3, 6], hours: [9, 16], tint: "#FFE1C7",
    bio: { uk: "Спершу дружба, потім лікування. Має кабінет з мультиками на стелі.", en: "Friendship first, treatment second. Her room has cartoons on the ceiling." } },
  { id: "bondar", name: { uk: "Андрій Бондар", en: "Andrii Bondar" }, role: { uk: "Ортодонт", en: "Orthodontist" }, years: 11, days: [3, 4, 6], hours: [11, 19], tint: "#FFD3DA",
    bio: { uk: "Показує результат лікування в 3D ще до першої капи.", en: "Shows you the result in 3D before the first tray." } }
];

/* Факти, на які спирається і AI, і сценарний режим. */
export const FACTS = {
  payment: { uk: "Оплата карткою, готівкою, Apple Pay / Google Pay. Розстрочка 0% до 10 місяців від monobank і ПриватБанку для лікування від 5 000 ₴. Працюємо зі страховими: UNIQA, ARX, ІНГО — уточніть поліс в адміністратора.",
    en: "Card, cash, Apple Pay / Google Pay. 0% instalments for up to 10 months via monobank and PrivatBank for treatment over ₴5,000. We work with UNIQA, ARX and INGO insurance — check your policy with the front desk." },
  warranty: { uk: "Гарантія: пломби — 2 роки, коронки — 5 років, імпланти — довічно на сам імплант за умови гігієни раз на 6 місяців.",
    en: "Warranty: fillings 2 years, crowns 5 years, implants lifetime on the implant itself with a cleaning every 6 months." },
  pain: { uk: "Лікуємо з анестезією (артикаїн), перед уколом — гель-заморожування, тож укол майже не відчутно. Для тих, хто дуже боїться, — седація закисом азоту (+900 ₴).",
    en: "We treat with anaesthesia (articaine) and numbing gel before the injection, so you barely feel it. For very anxious patients there's nitrous oxide sedation (+₴900)." },
  urgent: { uk: "З гострим болем пропонуємо найближче вільне вікно, а якщо болить сильно — телефонуйте: адміністраторка спробує прийняти раніше, між пацієнтами. Якщо є набряк обличчя, температура вище 38° або важко ковтати — телефонуйте одразу, це не можна відкладати.",
    en: "For acute pain we offer the earliest free slot; if it hurts badly, call and the front desk will try to fit you in sooner, between patients. If there's facial swelling, fever over 38°C or trouble swallowing, call right away — that can't wait." },
  cancel: { uk: "Перенести чи скасувати запис можна безкоштовно до 3 годин до візиту — тут у чаті або телефоном.",
    en: "You can reschedule or cancel free of charge up to 3 hours before the visit — here in the chat or by phone." },
  xray: { uk: "3D-знімок (КТ) робимо на місці — 900 ₴, прицільний знімок — 200 ₴.", en: "3D scan (CBCT) on site — ₴900, a single X-ray — ₴200." }
};

export const fmtPrice = (s, lang) => {
  const n = s.price.toLocaleString(lang === "en" ? "en-US" : "uk-UA").replace(/ /g, " ");
  const p = lang === "en" ? `₴${n}` : `${n} ₴`;
  return s.from ? (lang === "en" ? `from ${p}` : `від ${p}`) : p;
};

/* Вільні вікна: детерміновано «зайняті» слоти, щоб розклад виглядав живим, але був однаковим у всіх. */
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function slots({ serviceId, doctorId, days = 10, now = new Date(), taken = [] }) {
  const s = SERVICES.find(x => x.id === serviceId) || SERVICES[0];
  const docs = DOCTORS.filter(d => s.doctors.includes(d.id) && (!doctorId || d.id === doctorId));
  const out = [];
  for (let i = 0; i < days; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), wd = day.getDay() || 7, key = ymd(day);
    const open = CLINIC.open[wd]; if (!open) continue;
    const times = [];
    for (const d of docs) {
      if (!d.days.includes(wd === 7 ? 0 : wd)) continue;
      const from = Math.max(d.hours[0], open[0]), to = Math.min(d.hours[1], open[1]);
      for (let m = from * 60; m + s.min <= to * 60; m += 30) {
        const hh = String(m / 60 | 0).padStart(2, "0"), mm = String(m % 60).padStart(2, "0"), t = `${hh}:${mm}`;
        const at = new Date(`${key}T${t}:00`);
        if (at - now < 60 * 60 * 1000) continue;                      // не раніше ніж за годину
        if (hash(d.id + key + t) < (i === 0 ? .8 : .55)) continue;      // «зайнято іншими пацієнтами»
        if (taken.some(b => b.doctor === d.id && b.date === key && b.time === t)) continue;
        times.push({ time: t, doctor: d.id });
      }
    }
    // один час — один лікар (перший вільний), щоб сітка була простою
    const seen = new Set(), uniq = times.sort((a, b) => a.time.localeCompare(b.time)).filter(x => !seen.has(x.time) && seen.add(x.time));
    if (uniq.length) out.push({ date: key, times: uniq });
  }
  return out;
}

/* Текстова база знань для системного промпту AI-режиму. */
export function knowledge() {
  const L = [];
  L.push(`Clinic: «${CLINIC.name}» (Emal), dental clinic in Kyiv. Address: ${CLINIC.address.en} / ${CLINIC.address.uk}. ${CLINIC.metro.en}. ${CLINIC.parking.en}.`);
  L.push(`Phone: ${CLINIC.phone}. Hours: ${CLINIC.hours.en}.`);
  L.push("", "Services (id — name — price — duration — doctors — notes):");
  for (const s of SERVICES) L.push(`- ${s.id} — ${s.name.uk} / ${s.name.en} — ${fmtPrice(s, "uk")} — ${s.min} min — ${s.doctors.join(", ")} — ${s.note.en}`);
  L.push("", "Doctors (id — name — role — experience — working weekdays (1=Mon) — hours):");
  for (const d of DOCTORS) L.push(`- ${d.id} — ${d.name.uk} / ${d.name.en} — ${d.role.en} — ${d.years} years — ${d.days.join(",")} — ${d.hours.join("–")}:00 — ${d.bio.en}`);
  L.push("", "Policies:");
  for (const [k, v] of Object.entries(FACTS)) L.push(`- ${k}: ${v.en}`);
  return L.join("\n");
}
