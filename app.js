/* =========================================================
   Cetus AI: site logic
   ---------------------------------------------------------
   НАСТРОЙКА: замените контакты ниже на свои.
   FORM_ENDPOINT: если подключите Formspree / свой backend,
   заявки будут уходить туда автоматически
   (например "https://formspree.io/f/xxxxxxx").
   Пока поле пустое, заявка собирается в текст и отправляется
   через Telegram / WhatsApp / почту.
   ========================================================= */
const CONFIG = {
  telegram: "zhumaniezov",            // без @
  whatsapp: "",                       // только цифры; пусто = кнопка WhatsApp скрыта
  phone: "+998 90 826-33-96",
  email: "",                          // пусто = почта скрыта
  city: "Ташкент, Узбекистан",
  FORM_ENDPOINT: ""
};

/* ---------- i18n ----------
   Русский текст здесь исходный. Переводы лежат в i18n/en.json и i18n/uz.json,
   сборка (python tools/i18n.py build) кладёт их в i18n/<lang>.js как window.I18N. */
const LANG = document.documentElement.lang || "ru";
const DICT = window.I18N || {};
const t = (s) => DICT[s] ?? s;
const tf = (s, v) => t(s).replace(/\{(\w+)\}/g, (_, k) => v[k]);
const LOCALE = { ru: "ru-RU", en: "en-US", uz: "uz-Latn-UZ" }[LANG] || "ru-RU";
const num = (n) => n.toLocaleString(LOCALE);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const fmtK = (n) => {
  const dec = (x) => (LANG === "en" ? x.toString() : x.toString().replace(".", ","));
  const U = { ru: [" млн", " тыс."], en: ["M", "k"], uz: [" mln", " ming"] }[LANG] || [" млн", " тыс."];
  if (n >= 1e6) return "$" + dec(Math.round(n / 1e5) / 10) + U[0];
  if (n >= 1000) {
    const k = n / 1000;
    return "$" + dec(k >= 100 ? Math.round(k) : Math.round(k * 10) / 10) + U[1];
  }
  return "$" + Math.round(n);
};

/* ---------- Header / nav ---------- */
$("#year").textContent = new Date().getFullYear();
const header = $("#header");
const onScroll = () => header.classList.toggle("is-solid", window.scrollY > 40 || navLinks.classList.contains("open"));
const burger = $("#burger");
const navLinks = $("#navLinks");
burger.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
  onScroll();
});
$$("#navLinks a").forEach((a) => a.addEventListener("click", () => {
  navLinks.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
  onScroll();
}));
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Contacts ---------- */
const tel = CONFIG.phone.replace(/[^\d+]/g, "");
$("#contactList").innerHTML = `
  <li><a href="https://t.me/${CONFIG.telegram}" target="_blank" rel="noopener"><i>✈</i><div><small>Telegram</small>@${CONFIG.telegram}</div></a></li>
  <li><a href="tel:${tel}"><i>☎</i><div><small>${t("Телефон / Telegram")}</small>${CONFIG.phone}</div></a></li>
  ${CONFIG.email ? `<li><a href="mailto:${CONFIG.email}"><i>@</i><div><small>${t("Почта")}</small>${CONFIG.email}</div></a></li>` : ""}
  <li><span><i>⌖</i><div><small>${t("Офис")}</small>${t(CONFIG.city)}</div></span></li>`;
$("#footerContacts").innerHTML = `
  ${CONFIG.email ? `<a href="mailto:${CONFIG.email}">${CONFIG.email}</a>` : ""}
  <a href="tel:${tel}">${CONFIG.phone}</a>
  <a href="https://t.me/${CONFIG.telegram}" target="_blank" rel="noopener">Telegram: @${CONFIG.telegram}</a>`;

/* ---------- Services (tabs + cards) ---------- */
const SERVICES = [
  { tab: t("Аудит и стратегия"), cards: [
    { t: t("Экспресс-аудит"), d: t("Сценарии, оценка железа и бюджета за 1–2 недели. Стоимость засчитывается в проект."), p: "$1 500" },
    { t: t("Полный AI-аудит и ТЗ"), d: t("Интервью с отделами, карта процессов, архитектура, ТЗ и расчёт окупаемости."), p: "$3 000 – 6 000" },
    { t: t("Аудит для банков и госсектора"), d: t("С учётом требований ЦБ к размещению ИТ-систем и требований ИБ."), p: "$8 000 – 15 000" } ] },
  { tab: t("Серверы и железо"), cards: [
    { t: t("Сайзинг и спецификация"), d: t("Сколько нужно GPU, видеопамяти, RAM и дисков под ваших пользователей и модели."), p: "$1 000 – 2 500" },
    { t: t("Поставка оборудования"), d: t("Закупка через дистрибьюторов, логистика, таможня. Или закупает заказчик по нашей спецификации."), p: t("по счетам + 5–10%") },
    { t: t("Аренда GPU в ЦОД Узбекистана"), d: t("Старт без покупки сервера: пилот на арендованных мощностях внутри страны."), p: t("по тарифу ЦОД") } ] },
  { tab: t("Модели и платформа"), cards: [
    { t: t("Развёртывание LLM"), d: t("vLLM / SGLang, корпоративный веб-чат, API для разработчиков, мониторинг и логи."), p: t("от $5 000") },
    { t: t("SSO и права доступа"), d: t("Вход через Active Directory, роли, разграничение доступа к документам."), p: t("от $1 500") },
    { t: t("Код-ассистент"), d: t("Локальная замена облачным код-ассистентам прямо в IDE. Код не уходит наружу."), p: t("от $4 000") } ] },
  { tab: t("База знаний (RAG)"), cards: [
    { t: t("Пилот базы знаний"), d: t("Регламенты и инструкции одного отдела, ответы со ссылками на источник."), p: t("от $6 000") },
    { t: t("Рабочая база знаний компании"), d: t("Все отделы, права доступа, автообновление, оценка качества ответов."), p: "$15 000 – 40 000" },
    { t: t("Дополнительный источник"), d: t("Confluence, SharePoint, почта, файловые хранилища, 1С."), p: t("от $1 500") } ] },
  { tab: t("Дообучение моделей"), cards: [
    { t: t("Дообучение эмбеддера"), d: t("Улучшает поиск по документам на узбекском и русском. Обычно даёт больше, чем дообучение LLM."), p: t("от $5 000") },
    { t: "Fine-tuning LLM (LoRA)", d: t("Терминология, стиль ответов, специфичные задачи. Делаем после работающего RAG."), p: t("от $12 000") },
    { t: t("Оценка качества"), d: t("Набор эталонных вопросов, замеры точности до и после изменений."), p: t("от $2 000") } ] },
  { tab: t("Интеграции и агенты"), cards: [
    { t: t("Интеграция с 1С"), d: t("Ответы по данным учёта, запросы к остаткам, документам и отчётам."), p: t("от $5 000") },
    { t: "Bitrix24, amoCRM, Telegram", d: t("Ассистент в привычных инструментах сотрудников и клиентов."), p: t("от $2 500") },
    { t: t("AI-агенты под процессы"), d: t("Заполняют документы, отвечают клиентам, готовят отчёты по регламенту."), p: t("от $7 000") } ] },
  { tab: t("Обучение и поддержка"), cards: [
    { t: t("Тренинги для сотрудников"), d: t("Практика работы с ИИ, промпт-библиотеки, «чемпионы ИИ» в отделах."), p: t("$800 / группа") },
    { t: t("Обучение администраторов"), d: t("Передача эксплуатации вашей IT-команде, документация, runbook."), p: t("от $2 000") },
    { t: t("Сопровождение"), d: t("Мониторинг, обновление моделей, доработки и SLA."), p: t("от $700 / мес") } ] }
];

const ecoTabs = $("#ecoTabs");
const ecoCards = $("#ecoCards");
ecoTabs.innerHTML = SERVICES.map((s, i) => `<button role="tab" aria-selected="${i === 0}" data-i="${i}">${s.tab}</button>`).join("");
function renderEco(i) {
  $$("button", ecoTabs).forEach((b) => b.setAttribute("aria-selected", b.dataset.i == i));
  ecoCards.innerHTML = SERVICES[i].cards.map((c, k) => `
    <a class="ecard ${k === 0 ? "ecard--grad" : ""}" href="#contact" style="animation-delay:${k * 60}ms">
      <h3>${c.t}</h3><p>${c.d}</p>
      <span class="ecard__price">${LANG === "en" ? c.p.replace(/(\d) (\d{3})/g, "$1,$2") : c.p}</span>
      <span class="arrow ${k === 0 ? "arrow--white" : "arrow--navy"}"></span>
    </a>`).join("");
}
ecoTabs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) renderEco(+b.dataset.i); });
renderEco(0);

/* ---------- Scenarios ---------- */
const CASES = [
  { tag: t("Банк"), who: t("Банк, ~800 сотрудников"), desc: t("Ассистент для операционистов, юристов и службы поддержки с ответами по внутренним регламентам и продуктам банка."),
    m: [[t("7–9 мес"), t("полный срок проекта, включая пилот")], ["8 × H200", t("или HGX B200 в ЦОД банка")], ["4", t("интеграции: АБС, CRM, Service Desk, почта")]],
    title: t("Внутренний ИИ-ассистент в контуре банка"),
    goal: t("Ускорить ответы сотрудников по регламентам и продуктам, не выводя данные за периметр банка и соблюдая требования ЦБ к размещению систем."),
    did: t("Аудит, сайзинг, развёртывание в ЦОД банка, база знаний с разграничением доступа, интеграции, передача эксплуатации IT-службе банка."),
    res: t("Единая точка ответов по 2–5 тыс. внутренних документов со ссылками на источник; поддержка на третьей линии.") },
  { tag: t("Производство"), who: t("Производственная компания, ~300 сотрудников"), desc: t("Ассистент для инженеров, снабжения и бухгалтерии: техдокументация, ГОСТы, остатки и документы в 1С."),
    m: [[t("4–6 мес"), t("полный срок проекта")], ["4 × RTX PRO 6000", t("или 4 × H200, в серверной предприятия")], [t("1С + RAG"), t("данные учёта и техническая документация")]],
    title: t("ИИ по технической документации и 1С"),
    goal: t("Сократить время поиска информации в техдокументации и учётной системе; работать на узбекском и русском."),
    did: t("Подбор и поставка сервера, модель с хорошим узбекским, база знаний по документации, интеграция с 1С, обучение сотрудников."),
    res: t("Ответы по документации и данным 1С в одном окне; ИИ работает даже без внешнего интернета.") },
  { tag: t("IT-компания"), who: t("IT-компания, ~120 разработчиков"), desc: t("Локальный код-ассистент и ассистент по внутренней документации вместо облачных сервисов."),
    m: [[t("2–3 мес"), t("до работы всей команды")], ["4 × RTX PRO 6000", t("модели для кода и чата")], ["0", t("строк кода уходит во внешние сервисы")]],
    title: t("Код-ассистент без утечки исходного кода"),
    goal: t("Дать разработчикам автодополнение, ревью и генерацию тестов, не отправляя код заказчиков третьим сторонам."),
    did: t("Развёртывание моделей для кода, плагины для IDE, база знаний по внутренней wiki, SSO, мониторинг нагрузки."),
    res: t("Предсказуемая стоимость без подписок на каждого разработчика, код остаётся внутри компании.") }
];
const caseBox = $("#caseBox");
function renderCase(i) {
  const c = CASES[i];
  $$("#caseTabs button").forEach((b) => b.classList.toggle("is-active", b.dataset.case == i));
  caseBox.innerHTML = `
    <div class="case__left">
      <span class="tag tag--blue">${c.tag}</span>
      <h3>${c.who}</h3>
      <p>${c.desc}</p>
      ${c.m.map(([b, s]) => `<div class="case__metric"><b>${b}</b><span>${s}</span></div>`).join("")}
    </div>
    <div class="case__right">
      <div class="case__card">
        <h3>${c.title}</h3>
        <div class="case__cols">
          <div><h4>${t("Цель")}</h4><p>${c.goal}</p></div>
          <div><h4>${t("Что делаем")}</h4><p>${c.did}</p></div>
        </div>
      </div>
      <div class="case__result"><h4>${t("Ожидаемый результат")}</h4><p>${c.res}</p></div>
    </div>`;
  caseBox.style.animation = "none"; void caseBox.offsetWidth; caseBox.style.animation = "";
}
$("#caseTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) renderCase(+b.dataset.case); });
renderCase(0);

/* ---------- Reveal on scroll ---------- */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$(".stat, .tile, .bento__main, .step, .plan, .support__item, .hw__card, .material, .faq details").forEach((el) => {
    el.classList.add("reveal");
    io.observe(el);
  });
}

/* ---------- Calculator ---------- */
// Hardware budget by number of users (purchase, USD), from the hardware research (docs/models-and-hardware.md)
const HW_POINTS = [
  [10, 12000, 22000], [20, 22000, 35000], [50, 50000, 75000], [100, 110000, 160000],
  [300, 200000, 320000], [1000, 420000, 600000], [3000, 1200000, 2000000]
];
function hwBudget(N) {
  const p = HW_POINTS;
  if (N <= p[0][0]) return [p[0][1], p[0][2]];
  for (let i = 1; i < p.length; i++) {
    if (N <= p[i][0]) {
      const t = Math.log(N / p[i - 1][0]) / Math.log(p[i][0] / p[i - 1][0]);
      return [p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t, p[i - 1][2] + (p[i][2] - p[i - 1][2]) * t];
    }
  }
  return [p[p.length - 1][1], p[p.length - 1][2]];
}
function hwText(N) {
  if (N <= 20) return "1 × RTX PRO 6000 96 GB · 256 GB RAM";
  if (N <= 50) return "2 × RTX PRO 6000 (192 GB) · 512 GB RAM";
  if (N <= 100) return "4 × RTX PRO 6000 (384 GB) · 512 GB RAM";
  if (N <= 300) return t("8 × RTX PRO 6000 или 4 × H200");
  if (N <= 1000) return t("HGX 8 × H200 / B200 · отказоустойчивость");
  return t("2–3 узла HGX B200 / B300");
}
function modelsText(N, uzbek) {
  let m;
  if (N <= 50) m = t("Gemma 4 31B или gpt-oss-120b + эмбеддинги");
  else if (N <= 300) m = t("gpt-oss-120b / Gemma 4 + модель для кода + эмбеддинги");
  else m = t("DeepSeek V4.1 Flash / GLM-5.3-Flash + gpt-oss-120b + эмбеддинги");
  return uzbek ? m + t(" · тесты и дообучение под узбекский") : m;
}

const TIERS = {
  S: { name: "Старт", base: 9500, time: [6, 8, "w"], support: 700,
       add: { code: 4000, agents: 7000, finetune: 12000, uzbek: 5000, integration: 3500 } },
  M: { name: "Бизнес", base: 38000, time: [3, 5, "m"], support: 2500,
       add: { code: 8000, agents: 15000, finetune: 15000, uzbek: 7000, integration: 4000 } },
  L: { name: "Enterprise", base: 120000, time: [6, 12, "m"], support: 7000,
       add: { code: 15000, agents: 30000, finetune: 30000, uzbek: 10000, integration: 5000 } }
};

const el = {
  employees: $("#employees"), employeesOut: $("#employeesOut"),
  integrations: $("#integrations"), integrationsOut: $("#integrationsOut"),
  security: $("#security"),
  tier: $("#rTier"), hw: $("#rHw"), models: $("#rModels"), time: $("#rTime"),
  services: $("#rServices"), hwCost: $("#rHwCost"), hwLabel: $("#rHwLabel"),
  support: $("#rSupport"), cloud: $("#rCloud")
};
let lastEstimate = null;

function setRangeFill(input) {
  const p = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.style.setProperty("--p", p + "%");
}
/* Logarithmic slider: 0..1000 → 10..3000 people */
function sliderToPeople(v) {
  const raw = 10 * Math.pow(300, v / 1000);
  const step = raw < 100 ? 5 : raw < 500 ? 10 : raw < 1500 ? 50 : 100;
  return Math.max(10, Math.round(raw / step) * step);
}
const ucName = (v) => ({ chat: t("чат"), rag: t("база знаний"), code: t("код-ассистент"), agents: t("AI-агенты"), finetune: t("дообучение"), uzbek: t("узбекский язык") }[v] || v);

function calc() {
  const N = sliderToPeople(+el.employees.value);
  const integ = +el.integrations.value;
  const uc = $$('input[name="uc"]:checked').map((i) => i.value);
  const sec = el.security.value;
  const hwMode = $('input[name="hw"]:checked').value;

  el.employeesOut.textContent = num(N);
  el.integrationsOut.textContent = integ;
  setRangeFill(el.employees);
  setRangeFill(el.integrations);

  let key = N <= 50 ? "S" : N <= 300 ? "M" : "L";
  if (key === "S" && ((uc.includes("agents") && uc.includes("finetune")) || integ >= 3)) key = "M";
  const tier = TIERS[key];

  let services = tier.base;
  if (!uc.includes("rag")) services *= 0.85;
  ["code", "agents", "finetune", "uzbek"].forEach((k) => { if (uc.includes(k)) services += tier.add[k]; });
  const included = key === "M" ? 2 : key === "L" ? 3 : 0;
  services += Math.max(0, integ - included) * tier.add.integration;
  if (sec === "high") services *= 1.1;
  if (sec === "airgap") services *= 1.2;
  if (key === "L" && N > 1000) services *= 1 + 0.35 * Math.log2(N / 1000);
  const svcLow = services, svcHigh = services * 1.35;

  const [bLow, bHigh] = hwBudget(N);
  let hwLow = 0, hwHigh = 0;
  if (hwMode === "buy") { hwLow = bLow; hwHigh = bHigh; }
  if (hwMode === "rent") { hwLow = bLow / 30; hwHigh = bHigh / 22; }

  let [tA, tB, unit] = tier.time;
  const extra = ["agents", "finetune"].filter((k) => uc.includes(k)).length + (integ > included + 2 ? 1 : 0);
  if (unit === "w") { tA += extra * 2; tB += extra * 3; } else { tA += extra; tB = Math.round(tB + extra * 1.5); }

  el.tier.textContent = t(tier.name);
  el.hw.textContent = hwText(N);
  el.models.textContent = modelsText(N, uc.includes("uzbek"));
  el.time.textContent = `${tA}–${tB} ${unit === "w" ? t("нед.") : t("мес.")}` + (hwMode === "buy" ? t(" + поставка оборудования (4–12 нед.)") : "");
  el.services.textContent = `${fmtK(svcLow)} – ${fmtK(svcHigh)}`;
  if (hwMode === "buy") { el.hwLabel.textContent = t("Оборудование (покупка)"); el.hwCost.textContent = `${fmtK(hwLow)} – ${fmtK(hwHigh)}`; }
  else if (hwMode === "rent") { el.hwLabel.textContent = t("Аренда GPU в ЦОД"); el.hwCost.textContent = `≈ ${fmtK(hwLow)} – ${fmtK(hwHigh)} ${t("/ мес")}`; }
  else { el.hwLabel.textContent = t("Оборудование"); el.hwCost.textContent = t("ваше, проверим на аудите"); }
  el.support.textContent = tf("от {sum} / мес", { sum: fmtK(tier.support) });

  const cloudYear = N * 27 * 12;
  el.cloud.innerHTML = tf("Для сравнения: подписки облачного ИИ-ассистента на {n} сотрудников ≈ <b>{sum} в год</b> (≈ $25–30 за пользователя в месяц), и данные уходят во внешнее облако.", { n: num(N), sum: fmtK(cloudYear) });

  lastEstimate = {
    tier: t(tier.name), N,
    text: [
      t("Расчёт с сайта:"),
      `• ${t("Сотрудников")}: ${N}`,
      `• ${t("Задачи")}: ${uc.map(ucName).join(", ")}`,
      `• ${t("Интеграций")}: ${integ}`,
      `• ${t("Безопасность")}: ${el.security.selectedOptions[0].text}`,
      `• ${t("Оборудование")}: ${$('input[name="hw"]:checked').nextElementSibling.textContent}`,
      `• ${t("Пакет")}: ${t(tier.name)} · ${el.hw.textContent}`,
      `• ${t("Услуги")}: ${el.services.textContent} · ${t("Железо")}: ${el.hwCost.textContent}`,
      `• ${t("Срок")}: ${el.time.textContent}`
    ].join("\n")
  };
}
$("#calcForm").addEventListener("input", calc);
calc();

/* ---------- Plan buttons / calc → form ---------- */
const planSelect = $("#planSelect");
const messageField = $("#messageField");
function goToForm(plan, message) {
  if (plan) planSelect.value = plan;
  if (message) messageField.value = message;
  $("#contact").scrollIntoView({ behavior: "smooth" });
  setTimeout(() => $('#leadForm [name="name"]').focus({ preventScroll: true }), 700);
}
$$("[data-plan]").forEach((b) => b.addEventListener("click", () => goToForm(b.dataset.plan)));
$("#calcToForm").addEventListener("click", () => {
  if (!lastEstimate) return;
  const N = lastEstimate.N;
  $('#leadForm [name="size"]').value = N <= 50 ? t("до 50") : N <= 300 ? "50–300" : N <= 1000 ? "300–1000" : "1000+";
  goToForm(lastEstimate.tier, lastEstimate.text);
});

/* ---------- Lead form ---------- */
const form = $("#leadForm");
const modal = $("#modal");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  let ok = true;
  $$("[required]", form).forEach((f) => {
    const bad = !f.value.trim();
    f.classList.toggle("invalid", bad);
    if (bad) ok = false;
  });
  if (!ok) { $(".invalid", form).focus(); return; }

  const d = new FormData(form);
  const svc = d.getAll("svc");
  const text = [
    `${t("Заявка")}: Cetus AI (${LANG.toUpperCase()})`,
    `${t("Имя")}: ${d.get("name")}`,
    `${t("Компания")}: ${d.get("company")}`,
    `${t("Контакт")}: ${d.get("contact")}`,
    `${t("Сотрудников")}: ${d.get("size")}`,
    `${t("Тариф")}: ${d.get("plan")}`,
    `${t("Интересует")}: ${svc.length ? svc.join(", ") : "—"}`,
    `${t("Задача")}: ${d.get("message") || "—"}`
  ].join("\n");

  if (CONFIG.FORM_ENDPOINT) {
    try {
      const res = await fetch(CONFIG.FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: d });
      if (res.ok) { showModal(true, text); form.reset(); return; }
    } catch (_) { /* fall back to manual sending */ }
  }
  showModal(false, text);
});
$$("[required]", form).forEach((f) => f.addEventListener("input", () => f.classList.remove("invalid")));

function showModal(sent, text) {
  $("#modalTitle").textContent = sent ? t("Заявка отправлена") : t("Заявка готова");
  $("#modalText").textContent = sent
    ? t("Спасибо! Мы свяжемся с вами в течение рабочего дня.")
    : t("Текст заявки скопирован. Отправьте его нам в Telegram:");
  $("#modalPre").textContent = text;
  const enc = encodeURIComponent(text);
  $("#modalActions").innerHTML = sent ? `<button class="btn btn--navy" data-close>${t("Закрыть")}</button>` : `
    <a class="btn btn--navy" href="https://t.me/${CONFIG.telegram}" target="_blank" rel="noopener">Telegram</a>
    ${CONFIG.whatsapp ? `<a class="btn btn--outline" href="https://wa.me/${CONFIG.whatsapp}?text=${enc}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
    ${CONFIG.email ? `<a class="btn btn--outline" href="mailto:${CONFIG.email}?subject=${encodeURIComponent(t("Заявка: локальный ИИ"))}&body=${enc}">${t("Почта")}</a>` : ""}
    <button class="btn btn--outline" id="copyBtn">${t("Скопировать")}</button>`;
  if (!sent) {
    copy(text);
    $("#copyBtn").addEventListener("click", (ev) => { copy(text); ev.target.textContent = t("Скопировано"); });
  }
  modal.hidden = false;
  $("#modalClose").focus();
}
function copy(text) { if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {}); }
function closeModal() { modal.hidden = true; }
$("#modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal || e.target.hasAttribute("data-close")) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });
