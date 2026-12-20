/* ==========================================================================
   Albashair Alawad — shared shell: icon sprite, header, footer, i18n, theme
   ========================================================================== */
(function (global) {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };

  /* ------------------------------------------------------------------ icons */
  const ICONS = `
<svg style="display:none" aria-hidden="true">
<symbol id="i-chart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/></symbol>
<symbol id="i-shield" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-db" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></symbol>
<symbol id="i-target" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></symbol>
<symbol id="i-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21.1 7 14.2 2 9.3l6.9-1L12 2z"/></symbol>
<symbol id="i-star-f" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21.1 7 14.2 2 9.3l6.9-1L12 2z"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>
<symbol id="i-gauge" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14 16 9"/><path d="M3.5 18a10 10 0 1 1 17 0"/><circle cx="12" cy="14" r="1.6"/></symbol>
<symbol id="i-calc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h2m4 0h2M8 16h2m4 0h2"/></symbol>
<symbol id="i-link" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
<symbol id="i-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></symbol>
<symbol id="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></symbol>
<symbol id="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></symbol>
<symbol id="i-wa" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.1-.3 0-.4.1-.6.1-.1.4-.4.5-.6.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.6-1.6-.9-2.1-.2-.5-.4-.4-.6-.4h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4 0 1.4 1 2.8 1.2 3 .1.2 1.9 3 4.7 4.1 2.3.9 2.8.7 3.3.7.5-.1 1.6-.7 1.9-1.3.2-.7.2-1.2.2-1.3-.1-.1-.2-.2-.4-.3zM12 21.5c-1.7 0-3.3-.5-4.7-1.3L3 21.5l1.4-4.1A9.4 9.4 0 0 1 2.5 12 9.5 9.5 0 1 1 12 21.5z"/></symbol>
<symbol id="i-in" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.76-2.05C21.3 8.65 22 11 22 14.1V21h-4v-6.1c0-1.45-.52-2.45-1.82-2.45-1 0-1.6.67-1.86 1.32-.1.23-.12.56-.12.89V21h-4V9z"/></symbol>
<symbol id="i-doc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h4"/></symbol>
<symbol id="i-dl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 11l5 5 5-5M4 21h16"/></symbol>
<symbol id="i-people" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3.5"/><path d="M22 20v-2a4 4 0 0 0-3-3.9M16.5 3.6a3.5 3.5 0 0 1 0 6.8"/></symbol>
<symbol id="i-flow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="6" height="5" rx="1"/><rect x="15" y="3" width="6" height="5" rx="1"/><rect x="9" y="16" width="6" height="5" rx="1"/><path d="M6 8v3h12V8M12 11v5"/></symbol>
<symbol id="i-bulb" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4"/><path d="M12 2a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6V18h5.4v-3.5c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 2z"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></symbol>
<symbol id="i-warn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></symbol>
<symbol id="i-grid" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></symbol>
<symbol id="i-layers" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></symbol>
<symbol id="i-share" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.4 10.7 7.2-4.2M8.4 13.3l7.2 4.2"/></symbol>
<symbol id="i-sigma" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 4H6l6 8-6 8h12"/></symbol>
<symbol id="i-award" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="m8.5 14.5-1.5 7 5-3 5 3-1.5-7"/></symbol>
<symbol id="i-factory" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V10l5 3V10l5 3V10l5 3v8z"/><path d="M3 21h18M6 7V3h3v4"/></symbol>
<symbol id="i-cap" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M22 9 12 4 2 9l10 5 10-5z"/><path d="M6 11.5V17c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5"/></symbol>
<symbol id="i-filter" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></symbol>
<symbol id="i-print" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6M6 18H4v-6h16v6h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></symbol>
<symbol id="i-home" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></symbol>
</svg>`;

  /* ----------------------------------------------------------------- config */
  /* en: true = the page has an English copy under /en/ */
  const NAV = [
    { href: "",              ar: "الرئيسية", en: "Home", hasEn: true },
    { href: "about/",    ar: "نبذة", en: "About", hasEn: true },
    { href: "projects/", ar: "الخبرات العملية", en: "Experience", hasEn: true },
    { href: "work/",     ar: "نماذج الأعمال", en: "Work samples", hasEn: true },
    { href: "library/",  ar: "المكتبة المعرفية", en: "Knowledge Library (Arabic)" },
    { href: "services/", ar: "الخدمات", en: "Services", hasEn: true },
    { href: "contact/",  ar: "تواصل", en: "Contact", hasEn: true }
  ];

  const LINKEDIN = "https://www.linkedin.com/in/albashair-alawad-269454121/";
  const WHATSAPP = "https://wa.me/966548416461";
  const EMAIL = "albashair.alawad@gmail.com";

  /* each language has its own URL: Arabic at the root, English under /en/.
     The page's <html lang> decides; the switch links to the hreflang alternate. */
  /* pages without a separate English URL (the interactive dashboards) switch in place with ?lang=en */
  const hasAlt = !!document.querySelector('link[rel="alternate"][hreflang]');
  const qLang = new URLSearchParams(location.search).get("lang");
  /* صفحات المكتبة العربية لا تتحول إلى الإنجليزية بـ ?lang=en (تدقيق 20 ديسمبر، UX-18) */
  const isLib = /^\/library\//.test(location.pathname);
  let lang = document.documentElement.lang === "en" || (!hasAlt && !isLib && qLang === "en") ? "en" : "ar";
  let INLINE = false; /* pages written with data-ar/data-en but no /en/ copy (library tools) */
  function altLink(isDash) {
    const l = document.querySelector('link[rel="alternate"][hreflang="' + (lang === "en" ? "ar" : "en") + '"]');
    if (l) return new URL(l.getAttribute("href")).pathname;
    if (isDash || INLINE) return location.pathname + (lang === "en" ? "" : "?lang=en");
    return "";
  }

  /* -------------------------------------------------------------- rendering */
  function header(base, isDash) {
    const seg = location.pathname.split("/").filter(Boolean);
    const last = seg.length ? seg[seg.length - 1] : "";
    const here = last.endsWith(".html")
      ? (last === "index.html" ? "" : last)
      : (last ? last + "/" : "");
    /* on English pages base points at /en/; pages without an English copy link to the Arabic root */
    const root = lang === "en" ? "/" : base;
    const links = NAV.map(n => {
      const on = !isDash && n.href === here ? ' class="on"' : "";
      const href = (lang === "en" && !n.hasEn ? root : base) + n.href;
      return `<a href="${href}"${on} data-ar="${n.ar}" data-en="${n.en}">${lang === "en" ? n.en : n.ar}</a>`;
    }).join("");
    const alt = altLink(isDash);
    const sw = alt ? `<a class="langsw" href="${alt}" hreflang="${lang === "en" ? "ar" : "en"}" lang="${lang === "en" ? "ar" : "en"}">${lang === "en" ? "العربية" : "English"}</a>` : "";
    return `<header><div class="${isDash ? "wrap-wide" : "wrap"}"><nav>
  <a class="brand" href="${base}index.html">
    <span class="mark">BA</span>
    <span>${lang === "en" ? "Albashair Alawad" : "البشير العوض"}<small data-ar="استشاري إدارة وحوكمة وجودة وتحليل البيانات" data-en="Data Management, Governance, Quality &amp; Analytics Consultant">${lang === "en" ? "Data Management, Governance, Quality &amp; Analytics Consultant" : "استشاري إدارة وحوكمة وجودة وتحليل البيانات"}</small></span>
  </a>
  <div class="navlinks" id="nav">${links}</div>
  ${sw}
  <button class="iconbtn" id="theme" aria-label="${lang === "en" ? "Theme" : "الوضع الليلي"}"><svg id="themeIcon"><use href="#i-moon"/></svg></button>
  <button class="iconbtn" id="burger" type="button" aria-label="${lang === "en" ? "Menu" : "القائمة"}" aria-expanded="false" aria-controls="nav"><svg><use href="#i-menu"/></svg></button>
</nav></div></header>`;
  }

  function footer(base, isDash) {
    return `<footer><div class="${isDash ? "wrap-wide" : "wrap"}"><div class="fgrid">
  <span>© <span id="yr"></span> <span data-ar="البشير العوض محمد أحمد — جميع الحقوق محفوظة" data-en="Albashair Alawad Mohammed Ahmed — All rights reserved">البشير العوض محمد أحمد — جميع الحقوق محفوظة</span></span>
  <span style="display:flex;gap:14px;align-items:center">
    <a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a>
    <a href="mailto:${EMAIL}">${EMAIL}</a>
    <a href="${base}privacy/" data-ar="سياسة الخصوصية" data-en="Privacy policy">سياسة الخصوصية</a>
  </span>
</div>
<div class="fgrid" style="margin-top:10px;font-size:12.2px">
  <span data-ar="النماذج التفاعلية المنشورة توضيحية وتستخدم بيانات تجريبية مولّدة، ولا تتضمن بيانات تخص أي جهة أو عميل. والمحتوى المرجعي للتوعية والمعرفة، ولا يُعد استشارة تنظيمية رسمية." data-en="The published interactive samples are illustrative and use generated synthetic data; they contain no data belonging to any entity or client. The reference content is for awareness and knowledge and does not constitute formal regulatory advice.">النماذج التفاعلية المنشورة توضيحية وتستخدم بيانات تجريبية مولّدة، ولا تتضمن بيانات تخص أي جهة أو عميل. والمحتوى المرجعي للتوعية والمعرفة، ولا يُعد استشارة تنظيمية رسمية.</span>
</div></div></footer>
<button class="totop" id="totop" aria-label="${lang === "en" ? "Back to top" : "العودة للأعلى"}"><svg><use href="#i-up"/></svg></button>`;
  }

  /* ------------------------------------------------------------------- i18n */
  /* translate a subtree without firing langchange — safe to call from a
     langchange handler that has just rebuilt some markup */
  function applyLangTo(root) {
    const en = lang === "en";
    const scope = root || document;
    $$("[data-ar]", scope).forEach(el => {
      const v = en ? el.dataset.en : el.dataset.ar;
      if (v === undefined) return;
      if (/<[a-z]/i.test(v)) el.innerHTML = v; else el.textContent = v;
    });
    $$("[data-ph-ar]", scope).forEach(el => { el.placeholder = en ? el.dataset.phEn : el.dataset.phAr; });
  }

  function applyLang() {
    const en = lang === "en";
    document.documentElement.lang = en ? "en" : "ar";
    document.documentElement.dir = en ? "ltr" : "rtl";
    applyLangTo(document);
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
  }
  const t = (ar, en) => (lang === "en" ? en : ar);

  /* ------------------------------------------------------------------ theme */
  function setTheme(th) {
    document.documentElement.dataset.theme = th;
    store.set("theme-v2", th);
    const i = $("#themeIcon");
    if (i) i.innerHTML = `<use href="#${th === "dark" ? "i-sun" : "i-moon"}"/>`;
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: th } }));
  }

  /* ------------------------------------------------- CV request dialog */
  /* The CV is not published as a public file. A visitor leaves their details
     and the request is sent on to Albashair, who sends the file himself. */
  function cvDialog() {
    if ($("#cvModal")) return $("#cvModal");
    const html = `
<div class="modal" id="cvModal" role="dialog" aria-modal="true" aria-labelledby="cvTitle">
  <div class="modal-card">
    <button class="modal-x" id="cvClose" aria-label="${lang === "en" ? "Close" : "إغلاق"}"><svg><use href="#i-x"/></svg></button>
    <div class="ci" style="margin-bottom:14px"><svg><use href="#i-doc"/></svg></div>
    <h3 id="cvTitle" data-ar="اطلب نسخة من السيرة الذاتية" data-en="Request a copy of the CV">اطلب نسخة من السيرة الذاتية</h3>
    <p class="modal-sub" data-ar="السيرة الذاتية غير منشورة للجميع. اترك بياناتك وسأرسلها إليك بنفسي." data-en="The CV is not published publicly. Leave your details and I will send it to you myself.">السيرة الذاتية غير منشورة للجميع. اترك بياناتك وسأرسلها إليك بنفسي.</p>
    <form id="cvForm" novalidate>
      <div class="field"><label for="cvName" data-ar="الاسم" data-en="Name">الاسم</label>
        <input id="cvName" type="text" required autocomplete="name"
          data-ph-ar="الاسم الكامل" data-ph-en="Full name" placeholder="الاسم الكامل"></div>
      <div class="field"><label for="cvMail" data-ar="البريد الإلكتروني" data-en="Email">البريد الإلكتروني</label>
        <input id="cvMail" type="email" required autocomplete="email" dir="ltr"
          data-ph-ar="name@company.com" data-ph-en="name@company.com" placeholder="name@company.com"></div>
      <div class="field"><label for="cvOrg" data-ar="الجهة (اختياري)" data-en="Organization (optional)">الجهة (اختياري)</label>
        <input id="cvOrg" type="text" autocomplete="organization"
          data-ph-ar="اسم الجهة" data-ph-en="Organization name" placeholder="اسم الجهة"></div>
      <div class="field"><label for="cvWhy" data-ar="سبب الطلب (اختياري)" data-en="Reason (optional)">سبب الطلب (اختياري)</label>
        <input id="cvWhy" type="text"
          data-ph-ar="فرصة وظيفية · مشروع استشاري · تدريب" data-ph-en="A role · a consulting project · training"
          placeholder="فرصة وظيفية · مشروع استشاري · تدريب"></div>
      <p class="modal-err" id="cvErr" hidden data-ar="يرجى إدخال الاسم وبريد إلكتروني صحيح." data-en="Please enter your name and a valid email address.">يرجى إدخال الاسم وبريد إلكتروني صحيح.</p>
      <button class="btn btn-p" type="submit" style="width:100%;justify-content:center">
        <svg><use href="#i-mail"/></svg>
        <span data-ar="أرسل الطلب" data-en="Send the request">أرسل الطلب</span></button>
      <p class="modal-note" data-ar="يُفتح برنامج البريد لديك برسالة جاهزة. بياناتك لا تُحفظ في الموقع ولا تُرسل إلى أي طرف آخر." data-en="Your mail app opens with the message ready. Your details are not stored on this site and are not sent to any third party.">يُفتح برنامج البريد لديك برسالة جاهزة. بياناتك لا تُحفظ في الموقع ولا تُرسل إلى أي طرف آخر.</p>
    </form>
    <div id="cvDone" hidden>
      <p class="modal-sub" data-ar="تم تجهيز الرسالة في برنامج البريد لديك — أرسلها وسأعود إليك بالسيرة الذاتية. وإن لم يفتح البرنامج، راسلني مباشرة على albashair.alawad@gmail.com" data-en="The message is ready in your mail app — send it and I will come back to you with the CV. If the app did not open, email me directly at albashair.alawad@gmail.com">تم تجهيز الرسالة في برنامج البريد لديك — أرسلها وسأعود إليك بالسيرة الذاتية. وإن لم يفتح البرنامج، راسلني مباشرة على albashair.alawad@gmail.com</p>
    </div>
  </div>
</div>`;
    document.body.insertAdjacentHTML("beforeend", html);
    const m = $("#cvModal");
    const close = () => { m.classList.remove("open"); document.body.style.overflow = ""; };
    $("#cvClose").onclick = close;
    m.addEventListener("click", e => { if (e.target === m) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && m.classList.contains("open")) close(); });
    $("#cvForm").addEventListener("submit", e => {
      e.preventDefault();
      const name = $("#cvName").value.trim(), mail = $("#cvMail").value.trim();
      const org = $("#cvOrg").value.trim(), why = $("#cvWhy").value.trim();
      const ok = name && /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(mail);
      $("#cvErr").hidden = ok;
      if (!ok) return;
      const subject = t("طلب السيرة الذاتية — " + name, "CV request — " + name);
      const body = [
        t("السلام عليكم أستاذ البشير،", "Hello Albashair,"),
        "",
        t("أرجو تزويدي بنسخة من سيرتك الذاتية.", "I would like to request a copy of your CV."),
        "",
        t("الاسم: ", "Name: ") + name,
        t("البريد: ", "Email: ") + mail,
        org ? t("الجهة: ", "Organization: ") + org : "",
        why ? t("سبب الطلب: ", "Reason: ") + why : "",
        "",
        t("شكراً لك.", "Thank you.")
      ].filter(Boolean).join("\n");
      location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) +
                      "&body=" + encodeURIComponent(body);
      $("#cvForm").hidden = true; $("#cvDone").hidden = false;
      applyLangTo(m);
    });
    applyLangTo(m);
    return m;
  }

  function openCv() {
    const m = cvDialog();
    $("#cvForm").hidden = false; $("#cvDone").hidden = true; $("#cvErr").hidden = true;
    m.classList.add("open");
    document.body.style.overflow = "hidden";
    setTimeout(() => $("#cvName").focus(), 60);
  }

  /* ------------------------------------------------------------------- init */
  function init(opt = {}) {
    const isDash = !!opt.dash;
    /* a dashboard viewed in English links back into the English site */
    INLINE = !!opt.inlineLang;
    const base = (isDash || INLINE) && lang === "en" && document.documentElement.lang !== "en" ? "/en/" : (opt.base || "");
    document.body.insertAdjacentHTML("afterbegin", ICONS + header(base, isDash));
    document.body.insertAdjacentHTML("beforeend", footer(base, isDash));

    $("#theme").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    const bg = $("#burger"), menu = $("#nav");
    const setMenu = o => { menu.classList.toggle("open", o); bg.setAttribute("aria-expanded", o ? "true" : "false"); };
    bg.onclick = e => { e.stopPropagation(); setMenu(!menu.classList.contains("open")); };
    $$("#nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("click", e => { if (!e.target.closest("header")) setMenu(false); });
    addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); bg.focus(); } });
    /* collapse the links into the menu button whenever the header row does not fit, at any width */
    const hdr = $("header"), navEl = $("header nav"), narrow = matchMedia("(max-width:980px)");
    const fit = () => { hdr.classList.remove("compact"); if (narrow.matches) return;
      if (navEl.scrollWidth > navEl.clientWidth + 1) hdr.classList.add("compact"); else setMenu(false); };
    fit(); addEventListener("resize", fit); if (document.fonts) document.fonts.ready.then(fit);
    $("#yr").textContent = new Date().getFullYear();
    $("#totop").onclick = () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    addEventListener("scroll", () => $("#totop").classList.toggle("show", scrollY > 500));

    document.addEventListener("click", e => {
      const a = e.target.closest("[data-cv]");
      if (!a) return;
      e.preventDefault();
      openCv();
    });

    /* the design is built light-first; the toggle still offers a soft evening mode,
       but nothing opts the visitor into it automatically */
    setTheme(store.get("theme-v2", "light"));

    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: .1 });
    $$(".reveal").forEach(e => io.observe(e));

    const co = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      const el = e.target, to = parseFloat(el.dataset.count), sfx = el.dataset.suffix || "";
      const dec = +(el.dataset.dec || 0);
      let s = null;
      const step = ts => {
        s = s ?? ts;
        const p = Math.min(1, (ts - s) / 1100);
        el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec) + sfx;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: .5 });
    $$("[data-count]").forEach(e => co.observe(e));

    applyLang();
    /* page scripts that render after init (e.g. the work grid) get translated too */
    if (lang === "en") document.addEventListener("DOMContentLoaded", () => applyLangTo(document));
  }

  global.Site = { init, applyLang, applyLangTo, openCv, t, store, get lang() { return lang; }, LINKEDIN, WHATSAPP, EMAIL, $, $$ };
})(window);

/* 3D tilt for cards on pointer devices; off for touch and reduced motion */
(function () {
  if (!window.matchMedia || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const SEL = ".card:not(.card-static),.hubcard,.proj,.kpi,.cert,.op,.fp,.pillar,.model,.win,.portrait-wrap";
  let cur = null, raf = 0, ev = null;
  const reset = el => { el.style.transform = ""; el.classList.remove("tilt-on"); };
  const draw = () => {
    raf = 0; if (!cur || !ev) return;
    const r = cur.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    const big = cur.classList.contains("portrait-wrap"), m = big ? 10 : (r.width > 520 ? 3 : 6);
    cur.style.transform = "perspective(900px) rotateX(" + ((.5 - y) * m).toFixed(2) + "deg) rotateY(" + ((x - .5) * m).toFixed(2) + "deg)" + (big ? "" : " translateY(-5px)");
    cur.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); cur.style.setProperty("--my", (y * 100).toFixed(1) + "%");
  };
  document.addEventListener("pointermove", e => {
    const t = e.target.closest ? e.target.closest(SEL) : null;
    const el = t && !t.closest(".ndi") ? t : null;
    if (el !== cur) { if (cur) reset(cur); cur = el; if (cur) cur.classList.add("tilt-on"); }
    ev = e; if (cur && !raf) raf = requestAnimationFrame(draw);
  }, { passive: true });
  document.addEventListener("pointerleave", () => { if (cur) reset(cur); cur = null; });
})();
