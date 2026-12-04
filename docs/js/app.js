/* Muthabar — Quran memorization & mistake tracker (AR/EN) */
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const TOTAL_VERSES = 6236;

  /* ---------- i18n ---------- */
  const I18N = {
    ar: {
      titleHome: "مُثابَر", titleQuran: "القرآن الكريم", titleReader: "القراءة", titleLibrary: "المكتبة", titleReview: "مراجعة الأخطاء",
      tabHome: "الرئيسية", tabQuran: "القرآن", tabLibrary: "المكتبة", tabReview: "مراجعة",
      stMemorized: "آية محفوظة", stPct: "من المصحف", stMistakes: "خطأ مسجّل", stDue: "مراجعة مستحقة", installApp: "تثبيت التطبيق", apkApp: "تحميل تطبيق أندرويد (APK)", iosHint: "على آيفون: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».",
      progressTitle: "تقدّم الحفظ الكلي",
      qaRead: "متابعة القراءة", qaReview: "مراجعة اليوم", qaLog: "سجل الأخطاء",
      searchPh: "ابحث عن سورة…",
      meccan: "مكية", medinan: "مدنية", versesUnit: "آية", memorizedUnit: "محفوظة",
      showTrans: "عرض الترجمة الإنجليزية",
      surahWord: "سورة", orderInMushaf: "ترتيبها في المصحف",
      markMem: "حفظتُها", markedMem: "✓ محفوظة", logMistake: "تسجيل خطأ",
      segMemorized: "المحفوظ", segMistakes: "سجل الأخطاء",
      emptyMem: "لم تسجّل أي آية محفوظة بعد.<br>افتح سورة من تبويب «القرآن» وابدأ التتبع.",
      emptyMistakes: "لا أخطاء مسجّلة — تلاوتك سليمة بإذن الله.",
      loggedAt: "سُجّل", dueNow: "مستحقة الآن", inDays: d => `بعد ${d} يوم`, stageOf: (a, b) => `مرحلة ${a} من ${b}`,
      btnReviewed: "✓ تمّت المراجعة", btnOpenVerse: "فتح الآية", btnDelete: "حذف",
      confirmDelete: "حذف هذا الخطأ من السجل؟",
      reviewEmptyTitle: "لا مراجعات مستحقة اليوم",
      reviewEmptyBody: "أخطاؤك المسجّلة مجدولة على مراحل متباعدة (١، ٣، ٧، ١٤، ٣٠ يومًا). سجّل خطأً من قارئ الآيات وسيظهر هنا في موعده.",
      reviewEmptyCta: "اذهب إلى القراءة",
      reviewOf: (a, b) => `المراجعة ${a} من ${b}`,
      revDone: "راجعتُها ✓", revSkip: "لاحقًا",
      reviewAllDone: "أتممت مراجعات اليوم.",
      sheetTitle: "تسجيل خطأ تلاوة", mistakeType: "نوع الخطأ",
      mtTajweed: "تجويد", mtHesitation: "نسيان / تلعثم", mtSubstitution: "تبديل كلمة", mtPronunciation: "ترتيل / مخارج", mtOther: "أخرى",
      noteLabel: "ملاحظة", notePh: "مثال: أخطأت في مدّ البدل…",
      save: "حفظ", cancel: "إلغاء",
      ayahWord: "الآية",
      toastSaved: "سُجّل الخطأ وأُضيف لجدول المراجعة",
      pctSuffix: "٪",
      numLoc: "ar-EG", dateLoc: "ar", hijriLoc: "ar-SA-u-ca-islamic-umalqura"
    },
    en: {
      titleHome: "Muthabar", titleQuran: "The Holy Quran", titleReader: "Reader", titleLibrary: "Library", titleReview: "Mistake Review",
      tabHome: "Home", tabQuran: "Quran", tabLibrary: "Library", tabReview: "Review",
      stMemorized: "verses memorized", stPct: "of the Mushaf", stMistakes: "mistakes logged", stDue: "reviews due", installApp: "Install app", apkApp: "Download Android app (APK)", iosHint: "On iPhone: tap Share, then Add to Home Screen.",
      progressTitle: "Overall memorization progress",
      qaRead: "Continue reading", qaReview: "Today's review", qaLog: "Mistake log",
      searchPh: "Search for a surah…",
      meccan: "Meccan", medinan: "Medinan", versesUnit: "verses", memorizedUnit: "memorized",
      showTrans: "Show English translation",
      surahWord: "Surah", orderInMushaf: "number in the Mushaf",
      markMem: "Memorized", markedMem: "✓ Memorized", logMistake: "Log mistake",
      segMemorized: "Memorized", segMistakes: "Mistake log",
      emptyMem: "No memorized verses yet.<br>Open a surah from the Quran tab and start tracking.",
      emptyMistakes: "No mistakes logged — great recitation.",
      loggedAt: "Logged", dueNow: "due now", inDays: d => `in ${d} day(s)`, stageOf: (a, b) => `stage ${a} of ${b}`,
      btnReviewed: "✓ Reviewed", btnOpenVerse: "Open verse", btnDelete: "Delete",
      confirmDelete: "Delete this mistake from the log?",
      reviewEmptyTitle: "No reviews due today",
      reviewEmptyBody: "Your logged mistakes are scheduled on spaced stages (1, 3, 7, 14, 30 days). Log a mistake from the verse reader and it will appear here when due.",
      reviewEmptyCta: "Go to the reader",
      reviewOf: (a, b) => `Review ${a} of ${b}`,
      revDone: "Reviewed ✓", revSkip: "Later",
      reviewAllDone: "All done for today.",
      sheetTitle: "Log a recitation mistake", mistakeType: "Mistake type",
      mtTajweed: "Tajweed", mtHesitation: "Hesitation", mtSubstitution: "Word substitution", mtPronunciation: "Pronunciation", mtOther: "Other",
      noteLabel: "Note", notePh: "e.g. missed the madd rule…",
      save: "Save", cancel: "Cancel",
      ayahWord: "Verse",
      toastSaved: "Mistake logged and scheduled for review",
      pctSuffix: "%",
      numLoc: "en-US", dateLoc: "en", hijriLoc: "en-u-ca-islamic-umalqura"
    }
  };
  let LANG = "ar";
  try { LANG = localStorage.getItem("muthabar-lang") === "en" ? "en" : "ar"; } catch (e) {}
  const t = k => I18N[LANG][k];
  const fmt = n => new Intl.NumberFormat(t("numLoc")).format(n);

  let chapters = [], quranAr = null, quranEn = null;
  let memorizedKeys = new Set();
  let currentScreen = "home";
  let currentSurah = null;
  let historyStack = [];

  /* ---------- data loading ---------- */
  async function loadData() {
    const [ch, ar, en] = await Promise.all([
      fetch("data/chapters.json").then(r => r.json()),
      fetch("data/quran-ar.json").then(r => r.json()),
      fetch("data/quran-en.json").then(r => r.json()),
    ]);
    chapters = ch.chapters;
    quranAr = ar; quranEn = en;
  }

  /* ---------- i18n application ---------- */
  function applyStaticI18n() {
    $$("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $("#langBtn").textContent = LANG === "ar" ? "EN" : "ع";
    if (currentScreen !== "reader") $("#screenTitle").textContent = t(titleKey[currentScreen]) || t("titleHome");
  }
  function setLang(l) {
    LANG = l;
    try { localStorage.setItem("muthabar-lang", l); } catch (e) {}
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    applyStaticI18n();
    tickClock();
    if (currentScreen === "reader" && currentSurah) openSurah(currentSurah, false);
    else show(currentScreen, false);
  }

  /* ---------- navigation ---------- */
  const titleKey = { home: "titleHome", quran: "titleQuran", reader: "titleReader", library: "titleLibrary", review: "titleReview" };
  function show(name, push = true) {
    if (push && currentScreen !== name) historyStack.push(currentScreen);
    currentScreen = name;
    $$(".screen").forEach(s => s.classList.toggle("active", s.dataset.screen === name));
    $$(".tab").forEach(tb => tb.classList.toggle("active", tb.dataset.goto === name));
    $("#screenTitle").textContent = t(titleKey[name]) || t("titleHome");
    $("#backBtn").classList.toggle("hidden", historyStack.length === 0 || name === "home");
    $("#screens").scrollTop = 0;
    if (name === "home") renderHome();
    if (name === "quran") renderSurahList();
    if (name === "library") renderLibrary();
    if (name === "review") renderReview();
  }
  function goBack() { show(historyStack.pop() || "home", false); }

  /* ---------- home ---------- */
  function tickClock() {
    const now = new Date();
    $("#clock").textContent = new Intl.DateTimeFormat(t("dateLoc"), { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(now);
    let hijri;
    try { hijri = new Intl.DateTimeFormat(t("hijriLoc"), { dateStyle: "full" }).format(now); }
    catch (e) { hijri = new Intl.DateTimeFormat("en-u-ca-islamic", { dateStyle: "full" }).format(now); }
    $("#hijriDate").textContent = hijri;
    $("#gregDate").textContent = new Intl.DateTimeFormat(t("dateLoc"), { dateStyle: "medium" }).format(now);
  }
  async function renderHome() {
    memorizedKeys = await DB.getMemorizedKeys();
    const mistakes = await DB.getAllMistakes();
    const due = mistakes.filter(m => m.nextReview <= Date.now()).length;
    const n = memorizedKeys.size;
    $("#statMemorized").textContent = fmt(n);
    $("#statPct").textContent = fmt(Math.round(n / TOTAL_VERSES * 1000) / 10) + t("pctSuffix");
    $("#statMistakes").textContent = fmt(mistakes.length);
    $("#statDue").textContent = fmt(due);
    $("#progressText").textContent = `${fmt(n)} / ${fmt(TOTAL_VERSES)}`;
    $("#progressFill").style.width = (n / TOTAL_VERSES * 100).toFixed(2) + "%";
  }

  /* ---------- surah list ---------- */
  async function renderSurahList(filter = "") {
    memorizedKeys = await DB.getMemorizedKeys();
    const counts = {};
    memorizedKeys.forEach(k => { const s = +k.split(":")[0]; counts[s] = (counts[s] || 0) + 1; });
    const list = $("#surahList");
    const q = (filter || "").trim();
    list.innerHTML = "";
    chapters.filter(c => !q || c.name.includes(q) || c.transliteration.toLowerCase().includes(q.toLowerCase()) || String(c.id) === q)
      .forEach(c => {
        const mem = counts[c.id] || 0;
        const el = document.createElement("div");
        el.className = "surah-item";
        el.innerHTML = `<div class="surah-num">${fmt(c.id)}</div>
          <div class="surah-info"><div class="surah-name">${c.name}</div>
          <div class="surah-sub">${c.transliteration} · ${c.type === "meccan" ? t("meccan") : t("medinan")} · ${fmt(c.total_verses)} ${t("versesUnit")}</div></div>
          ${mem ? `<div class="surah-prog">${fmt(mem)} ${t("memorizedUnit")}</div>` : ""}`;
        el.onclick = () => openSurah(c.id);
        list.appendChild(el);
      });
  }

  /* ---------- reader ---------- */
  async function openSurah(id, push = true) {
    currentSurah = id;
    if (push) historyStack.push(currentScreen);
    currentScreen = "reader";
    $$(".screen").forEach(s => s.classList.toggle("active", s.dataset.screen === "reader"));
    $$(".tab").forEach(tb => tb.classList.toggle("active", false));
    $("#backBtn").classList.remove("hidden");
    const c = chapters[id - 1];
    $("#screenTitle").textContent = t("surahWord") + " " + c.name;
    $("#readerTitle").textContent = `${t("surahWord")} ${c.name}`;
    $("#readerMeta").textContent = `${c.type === "meccan" ? t("meccan") : t("medinan")} · ${fmt(c.total_verses)} ${t("versesUnit")} · ${fmt(c.id)} ${t("orderInMushaf")}`;
    $("#bismillah").style.display = (id === 1 || id === 9) ? "none" : "block";
    const transOn = (await DB.getSetting("showTranslation")) === true;
    $("#transToggle").checked = transOn;
    memorizedKeys = await DB.getMemorizedKeys();
    renderVerses(id, transOn);
  }
  function renderVerses(id, transOn) {
    const box = $("#verses");
    box.innerHTML = "";
    const arVerses = quranAr[String(id)] || [];
    const enVerses = quranEn[String(id)] || [];
    arVerses.forEach((v, i) => {
      const mem = memorizedKeys.has(`${id}:${v.verse}`);
      const el = document.createElement("div");
      el.className = "ayah";
      el.innerHTML = `<div class="ayah-ar">${v.text} <span class="ayah-num">${fmt(v.verse)}</span></div>
        ${transOn && enVerses[i] ? `<div class="ayah-en">${enVerses[i].text}</div>` : ""}
        <div class="ayah-actions">
          <button class="mini-btn ${mem ? "on" : ""}" data-act="mem">${mem ? t("markedMem") : t("markMem")}</button>
          <button class="mini-btn" data-act="mistake">${t("logMistake")}</button>
        </div>`;
      el.querySelector('[data-act="mem"]').onclick = async ev => {
        const b = ev.target;
        if (memorizedKeys.has(`${id}:${v.verse}`)) { await DB.unmarkMemorized(id, v.verse); memorizedKeys.delete(`${id}:${v.verse}`); }
        else { await DB.markMemorized(id, v.verse); memorizedKeys.add(`${id}:${v.verse}`); }
        const on = memorizedKeys.has(`${id}:${v.verse}`);
        b.classList.toggle("on", on);
        b.textContent = on ? t("markedMem") : t("markMem");
      };
      el.querySelector('[data-act="mistake"]').onclick = () => openMistakeSheet(id, v.verse);
      box.appendChild(el);
    });
  }

  /* ---------- mistake sheet ---------- */
  let sheetTarget = null;
  function openMistakeSheet(surah, ayah) {
    sheetTarget = { surah, ayah };
    const c = chapters[surah - 1];
    $("#sheetAyahRef").textContent = `${t("surahWord")} ${c.name} · ${t("ayahWord")} ${fmt(ayah)}`;
    $("#mistakeNote").value = "";
    $("#sheetBackdrop").classList.remove("hidden");
  }
  function closeSheet() { $("#sheetBackdrop").classList.add("hidden"); sheetTarget = null; }

  /* ---------- library ---------- */
  let libTab = "memorized";
  async function renderLibrary() {
    $$(".seg-btn").forEach(b => b.classList.toggle("active", b.dataset.lib === libTab));
    $("#libMemorized").classList.toggle("hidden", libTab !== "memorized");
    $("#libMistakes").classList.toggle("hidden", libTab !== "mistakes");
    if (libTab === "memorized") {
      const all = await DB.getAllMemorized();
      const pane = $("#libMemorized");
      if (!all.length) { pane.innerHTML = `<div class="empty">${t("emptyMem")}</div>`; return; }
      const bySurah = {};
      all.forEach(r => { (bySurah[r.surah] = bySurah[r.surah] || []).push(r.ayah); });
      pane.innerHTML = "";
      Object.keys(bySurah).map(Number).sort((a, b) => a - b).forEach(sid => {
        const c = chapters[sid - 1];
        const n = bySurah[sid].length;
        const pct = Math.round(n / c.total_verses * 100);
        const el = document.createElement("div");
        el.className = "mem-row";
        el.innerHTML = `<div class="mem-row-head"><span>${t("surahWord")} ${c.name}</span><span>${fmt(pct)}${t("pctSuffix")}</span></div>
          <div class="mem-row-sub">${fmt(n)} / ${fmt(c.total_verses)} ${t("versesUnit")}</div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`;
        el.onclick = () => openSurah(sid);
        pane.appendChild(el);
      });
    } else {
      const mistakes = (await DB.getAllMistakes()).sort((a, b) => b.createdAt - a.createdAt);
      const pane = $("#libMistakes");
      if (!mistakes.length) { pane.innerHTML = `<div class="empty">${t("emptyMistakes")}</div>`; return; }
      pane.innerHTML = "";
      mistakes.forEach(m => {
        const c = chapters[m.surah - 1];
        const due = m.nextReview <= Date.now();
        const el = document.createElement("div");
        el.className = "mistake-card";
        el.innerHTML = `<div class="mistake-head"><span class="mistake-ref">${c.name} · ${t("ayahWord")} ${fmt(m.ayah)}</span>
            <span class="badge">${t("mt" + m.type.charAt(0).toUpperCase() + m.type.slice(1)) || m.type}</span></div>
          ${m.note ? `<div class="mistake-note">${m.note}</div>` : ""}
          <div class="mistake-meta">${t("loggedAt")} ${new Intl.DateTimeFormat(t("dateLoc"), { dateStyle: "medium" }).format(m.createdAt)} ·
            ${due ? t("dueNow") : t("inDays")(fmt(Math.ceil((m.nextReview - Date.now()) / 864e5)))} ·
            ${t("stageOf")(fmt(m.stage + 1), fmt(DB.REVIEW_STAGES.length))}</div>
          <div class="mistake-actions">
            <button class="mini-btn" data-act="review">${t("btnReviewed")}</button>
            <button class="mini-btn" data-act="open">${t("btnOpenVerse")}</button>
            <button class="mini-btn" data-act="del">${t("btnDelete")}</button>
          </div>`;
        el.querySelector('[data-act="review"]').onclick = async () => { await DB.markReviewed(m.id); renderLibrary(); };
        el.querySelector('[data-act="open"]').onclick = () => openSurah(m.surah);
        el.querySelector('[data-act="del"]').onclick = async () => { if (confirm(t("confirmDelete"))) { await DB.deleteMistake(m.id); renderLibrary(); } };
        pane.appendChild(el);
      });
    }
  }

  /* ---------- review ---------- */
  const REVIEW_EMPTY_SVG = `<svg viewBox="0 0 120 120" fill="none" stroke="#1f8a68" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="empty-illus">
      <circle cx="60" cy="60" r="44" stroke="#c9a227" opacity=".55"/>
      <circle cx="60" cy="60" r="34" opacity=".9"/>
      <path d="M45 60l10 10 20-22" stroke-width="4"/>
      <path d="M60 8v8M60 104v8M8 60h8M104 60h8" opacity=".35"/>
    </svg>`;
  async function renderReview() {
    const box = $("#reviewBox");
    const due = (await DB.getAllMistakes()).filter(m => m.nextReview <= Date.now()).sort((a, b) => a.nextReview - b.nextReview);
    if (!due.length) {
      box.innerHTML = `<div class="review-empty">
        ${REVIEW_EMPTY_SVG}
        <h3 class="empty-title">${t("reviewEmptyTitle")}</h3>
        <p class="empty-body">${t("reviewEmptyBody")}</p>
        <button class="btn-primary empty-cta" id="emptyCta">${t("reviewEmptyCta")}</button>
      </div>`;
      $("#emptyCta").onclick = () => show("quran");
      return;
    }
    let idx = 0;
    function renderCard() {
      const m = due[idx];
      const c = chapters[m.surah - 1];
      const ayahText = (quranAr[String(m.surah)] || []).find(v => v.verse === m.ayah);
      box.innerHTML = `<div class="review-card">
        <div class="review-count">${t("reviewOf")(fmt(idx + 1), fmt(due.length))}</div>
        <div class="review-ref">${t("surahWord")} ${c.name} · ${t("ayahWord")} ${fmt(m.ayah)}</div>
        <span class="badge review-type">${t("mt" + m.type.charAt(0).toUpperCase() + m.type.slice(1)) || m.type}</span>
        <div class="review-ar" dir="rtl">${ayahText ? ayahText.text : ""}</div>
        ${m.note ? `<div class="review-note">${m.note}</div>` : ""}
        <div class="review-actions">
          <button class="btn-primary" id="revDone">${t("revDone")}</button>
          <button class="btn-ghost" id="revSkip">${t("revSkip")}</button>
        </div></div>`;
      $("#revDone").onclick = async () => { await DB.markReviewed(m.id); next(); };
      $("#revSkip").onclick = () => next();
    }
    function next() {
      idx++;
      if (idx < due.length) renderCard();
      else box.innerHTML = `<div class="review-empty">${REVIEW_EMPTY_SVG}
        <h3 class="empty-title">${t("reviewAllDone")}</h3>
        <button class="btn-primary empty-cta" id="emptyCta">${t("qaRead")}</button></div>`,
        $("#emptyCta").onclick = () => show("quran");
    }
    renderCard();
  }

  /* ---------- wiring ---------- */
  function wire() {
    $$("[data-goto]").forEach(b => b.addEventListener("click", () => show(b.dataset.goto)));
    $("#backBtn").addEventListener("click", goBack);
    $("#langBtn").addEventListener("click", () => setLang(LANG === "ar" ? "en" : "ar"));
    $("#surahSearch").addEventListener("input", e => renderSurahList(e.target.value));
    $$(".seg-btn").forEach(b => b.addEventListener("click", () => { libTab = b.dataset.lib; renderLibrary(); }));
    $("#transToggle").addEventListener("change", async e => {
      await DB.setSetting("showTranslation", e.target.checked);
      if (currentSurah) renderVerses(currentSurah, e.target.checked);
    });
    $("#saveMistake").addEventListener("click", async () => {
      if (!sheetTarget) return;
      await DB.addMistake({ surah: sheetTarget.surah, ayah: sheetTarget.ayah, type: $("#mistakeType").value, note: $("#mistakeNote").value.trim() });
      closeSheet();
      toast(t("toastSaved"));
    });
    $("#cancelMistake").addEventListener("click", closeSheet);
    $("#sheetBackdrop").addEventListener("click", e => { if (e.target.id === "sheetBackdrop") closeSheet(); });
    window.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#sheetBackdrop").classList.contains("hidden")) closeSheet(); });
  }
  function toast(msg) {
    const el = document.createElement("div");
    el.textContent = msg;
    el.style.cssText = "position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#0b3d2e;color:#fff;padding:10px 20px;border-radius:99px;font-size:.85rem;z-index:99;box-shadow:0 6px 20px rgba(0,0,0,.25)";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  /* ---------- boot ---------- */
  (async function boot() {
    const qlang = new URLSearchParams(location.search).get("lang");
    if (qlang === "en" || qlang === "ar") { try { localStorage.setItem("muthabar-lang", qlang); } catch (e) {} LANG = qlang;
      document.documentElement.lang = qlang; document.documentElement.dir = qlang === "ar" ? "rtl" : "ltr"; }
    wire();
    applyStaticI18n();
    tickClock();
    setInterval(tickClock, 1000);
    try { await loadData(); } catch (e) { console.error("data load failed", e); }
    await DB.open();
    renderSurahList();
    renderHome();
    const h = location.hash.replace("#", "");
    if (h.startsWith("reader=")) { const id = +h.split("=")[1]; if (id >= 1 && id <= 114) openSurah(id, false); }
    else if (["quran", "library", "review"].includes(h)) show(h, false);
    window.addEventListener("hashchange", () => {
      const x = location.hash.replace("#", "");
      if (x.startsWith("reader=")) openSurah(+x.split("=")[1], false);
      else if (["home", "quran", "library", "review"].includes(x)) show(x, false);
    });

    // Install button (PWA). Chrome/Edge/Android fire beforeinstallprompt; iOS gets a hint.
    let deferredInstall = null;
    const installBtn = $("#installBtn");
    window.addEventListener("beforeinstallprompt", (ev) => {
      ev.preventDefault(); deferredInstall = ev; installBtn.classList.remove("hidden");
    });
    installBtn.addEventListener("click", async () => {
      if (!deferredInstall) return;
      deferredInstall.prompt(); await deferredInstall.userChoice;
      deferredInstall = null; installBtn.classList.add("hidden");
    });
    window.addEventListener("appinstalled", () => installBtn.classList.add("hidden"));
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (isIOS && !standalone) $("#iosHint").classList.remove("hidden");
    if (standalone) $("#appActions").classList.add("hidden");
    if ("serviceWorker" in navigator) {
      try { await navigator.serviceWorker.register("sw.js"); } catch (e) { console.warn("SW registration failed", e); }
    }
  })();
})();
