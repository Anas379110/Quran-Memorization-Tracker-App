/* Muthabar — Quran memorization & mistake tracker */
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const AR_D = new Intl.NumberFormat("ar-EG");
  const TOTAL_VERSES = 6236;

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

  /* ---------- navigation ---------- */
  const TITLES = { home: "مُثابَر", quran: "القرآن الكريم", reader: "القراءة", library: "المكتبة", review: "مراجعة الأخطاء" };
  function show(name, push = true) {
    if (push && currentScreen !== name) historyStack.push(currentScreen);
    currentScreen = name;
    $$(".screen").forEach(s => s.classList.toggle("active", s.dataset.screen === name));
    $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.goto === name));
    $("#screenTitle").textContent = TITLES[name] || "مُثابَر";
    $("#backBtn").classList.toggle("hidden", historyStack.length === 0 || name === "home");
    $("#screens").scrollTop = 0;
    if (name === "home") renderHome();
    if (name === "quran") renderSurahList();
    if (name === "library") renderLibrary();
    if (name === "review") renderReview();
  }
  function goBack() {
    const prev = historyStack.pop();
    show(prev || "home", false);
  }

  /* ---------- home ---------- */
  function tickClock() {
    const now = new Date();
    $("#clock").textContent = new Intl.DateTimeFormat("ar", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(now);
    let hijri;
    try { hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { dateStyle: "full" }).format(now); }
    catch (e) { hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic", { dateStyle: "full" }).format(now); }
    $("#hijriDate").textContent = hijri;
    $("#gregDate").textContent = new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(now);
  }
  async function renderHome() {
    memorizedKeys = await DB.getMemorizedKeys();
    const mistakes = await DB.getAllMistakes();
    const due = mistakes.filter(m => m.nextReview <= Date.now()).length;
    const n = memorizedKeys.size;
    $("#statMemorized").textContent = AR_D.format(n);
    $("#statPct").textContent = AR_D.format(Math.round(n / TOTAL_VERSES * 1000) / 10) + "٪";
    $("#statMistakes").textContent = AR_D.format(mistakes.length);
    $("#statDue").textContent = AR_D.format(due);
    $("#progressText").textContent = `${AR_D.format(n)} / ${AR_D.format(TOTAL_VERSES)}`;
    $("#progressFill").style.width = (n / TOTAL_VERSES * 100).toFixed(2) + "%";
  }

  /* ---------- surah list ---------- */
  async function renderSurahList(filter = "") {
    memorizedKeys = await DB.getMemorizedKeys();
    const counts = {};
    memorizedKeys.forEach(k => { const s = +k.split(":")[0]; counts[s] = (counts[s] || 0) + 1; });
    const list = $("#surahList");
    const q = filter.trim();
    list.innerHTML = "";
    chapters.filter(c => !q || c.name.includes(q) || c.transliteration.toLowerCase().includes(q.toLowerCase()) || String(c.id) === q)
      .forEach(c => {
        const mem = counts[c.id] || 0;
        const el = document.createElement("div");
        el.className = "surah-item";
        el.innerHTML = `<div class="surah-num">${AR_D.format(c.id)}</div>
          <div class="surah-info"><div class="surah-name">${c.name}</div>
          <div class="surah-sub">${c.transliteration} · ${c.type === "meccan" ? "مكية" : "مدنية"} · ${AR_D.format(c.total_verses)} آية</div></div>
          ${mem ? `<div class="surah-prog">${AR_D.format(mem)} محفوظة</div>` : ""}`;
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
    $$(".tab").forEach(t => t.classList.toggle("active", false));
    $("#backBtn").classList.remove("hidden");
    const c = chapters[id - 1];
    $("#screenTitle").textContent = "سورة " + c.name;
    $("#readerTitle").textContent = `سورة ${c.name}`;
    $("#readerMeta").textContent = `${c.type === "meccan" ? "مكية" : "مدنية"} · ${AR_D.format(c.total_verses)} آية · ترتيبها ${AR_D.format(c.id)} في المصحف`;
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
      el.innerHTML = `<div class="ayah-ar">${v.text} <span class="ayah-num">${AR_D.format(v.verse)}</span></div>
        ${transOn && enVerses[i] ? `<div class="ayah-en">${enVerses[i].text}</div>` : ""}
        <div class="ayah-actions">
          <button class="mini-btn ${mem ? "on" : ""}" data-act="mem">${mem ? "✓ محفوظة" : "حفظتُها"}</button>
          <button class="mini-btn" data-act="mistake">✎ تسجيل خطأ</button>
        </div>`;
      el.querySelector('[data-act="mem"]').onclick = async ev => {
        const b = ev.target;
        if (memorizedKeys.has(`${id}:${v.verse}`)) { await DB.unmarkMemorized(id, v.verse); memorizedKeys.delete(`${id}:${v.verse}`); }
        else { await DB.markMemorized(id, v.verse); memorizedKeys.add(`${id}:${v.verse}`); }
        const on = memorizedKeys.has(`${id}:${v.verse}`);
        b.classList.toggle("on", on);
        b.textContent = on ? "✓ محفوظة" : "حفظتُها";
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
    $("#sheetAyahRef").textContent = `سورة ${c.name} · الآية ${AR_D.format(ayah)}`;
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
      if (!all.length) { pane.innerHTML = `<div class="empty">لم تسجّل أي آية محفوظة بعد.<br>افتح سورة من تبويب «القرآن» وابدأ التتبع.</div>`; return; }
      const bySurah = {};
      all.forEach(r => { (bySurah[r.surah] = bySurah[r.surah] || []).push(r.ayah); });
      pane.innerHTML = "";
      Object.keys(bySurah).map(Number).sort((a, b) => a - b).forEach(sid => {
        const c = chapters[sid - 1];
        const n = bySurah[sid].length;
        const pct = Math.round(n / c.total_verses * 100);
        const el = document.createElement("div");
        el.className = "mem-row";
        el.innerHTML = `<div class="mem-row-head"><span>سورة ${c.name}</span><span>${AR_D.format(pct)}٪</span></div>
          <div class="mem-row-sub">${AR_D.format(n)} من ${AR_D.format(c.total_verses)} آية</div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`;
        el.onclick = () => openSurah(sid);
        pane.appendChild(el);
      });
    } else {
      const mistakes = (await DB.getAllMistakes()).sort((a, b) => b.createdAt - a.createdAt);
      const pane = $("#libMistakes");
      if (!mistakes.length) { pane.innerHTML = `<div class="empty">لا أخطاء مسجّلة — تلاوتك سليمة بإذن الله.</div>`; return; }
      pane.innerHTML = "";
      mistakes.forEach(m => {
        const c = chapters[m.surah - 1];
        const due = m.nextReview <= Date.now();
        const el = document.createElement("div");
        el.className = "mistake-card";
        el.innerHTML = `<div class="mistake-head"><span class="mistake-ref">${c.name} · آية ${AR_D.format(m.ayah)}</span>
            <span class="badge">${m.type}</span></div>
          ${m.note ? `<div class="mistake-note">${m.note}</div>` : ""}
          <div class="mistake-meta">سُجّل ${new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(m.createdAt)} ·
            المراجعة ${due ? "مستحقة الآن" : "بعد " + AR_D.format(Math.ceil((m.nextReview - Date.now()) / 864e5)) + " يوم"} ·
            مرحلة ${AR_D.format(m.stage + 1)} من ${AR_D.format(DB.REVIEW_STAGES.length)}</div>
          <div class="mistake-actions">
            <button class="mini-btn" data-act="review">✓ تمّت المراجعة</button>
            <button class="mini-btn" data-act="open">فتح الآية</button>
            <button class="mini-btn" data-act="del">حذف</button>
          </div>`;
        el.querySelector('[data-act="review"]').onclick = async () => { await DB.markReviewed(m.id); renderLibrary(); };
        el.querySelector('[data-act="open"]').onclick = () => openSurah(m.surah);
        el.querySelector('[data-act="del"]').onclick = async () => { if (confirm("حذف هذا الخطأ من السجل؟")) { await DB.deleteMistake(m.id); renderLibrary(); } };
        pane.appendChild(el);
      });
    }
  }

  /* ---------- review ---------- */
  async function renderReview() {
    const box = $("#reviewBox");
    const due = (await DB.getAllMistakes()).filter(m => m.nextReview <= Date.now()).sort((a, b) => a.nextReview - b.nextReview);
    if (!due.length) {
      box.innerHTML = `<div class="review-empty"><div style="font-size:2.4rem;color:#1f8a68">✓</div>
        <p style="margin-top:10px">لا مراجعات مستحقة اليوم.<br>أخطاؤك المسجّلة مجدولة على مراحل متباعدة (١، ٣، ٧، ١٤، ٣٠ يومًا).</p></div>`;
      return;
    }
    let idx = 0;
    function renderCard() {
      const m = due[idx];
      const c = chapters[m.surah - 1];
      const ayahText = (quranAr[String(m.surah)] || []).find(v => v.verse === m.ayah);
      box.innerHTML = `<div class="review-card">
        <div class="review-count">المراجعة ${AR_D.format(idx + 1)} من ${AR_D.format(due.length)}</div>
        <div class="review-ref">سورة ${c.name} · الآية ${AR_D.format(m.ayah)}</div>
        <span class="badge review-type">${m.type}</span>
        <div class="review-ar">${ayahText ? ayahText.text : ""}</div>
        ${m.note ? `<div class="review-note">${m.note}</div>` : ""}
        <div class="review-actions">
          <button class="btn-primary" id="revDone">راجعتُها ✓</button>
          <button class="btn-ghost" id="revSkip">لاحقًا</button>
        </div></div>`;
      $("#revDone").onclick = async () => { await DB.markReviewed(m.id); next(); };
      $("#revSkip").onclick = () => next();
    }
    function next() {
      idx++;
      if (idx < due.length) renderCard();
      else box.innerHTML = `<div class="review-empty"><div style="font-size:2.4rem;color:#1f8a68">✓</div><p style="margin-top:10px">أتممت مراجعات اليوم.</p></div>`;
    }
    renderCard();
  }

  /* ---------- wiring ---------- */
  function wire() {
    $$("[data-goto]").forEach(b => b.addEventListener("click", () => show(b.dataset.goto)));
    $("#backBtn").addEventListener("click", goBack);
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
      toast("سُجّل الخطأ وأُضيف لجدول المراجعة");
    });
    $("#cancelMistake").addEventListener("click", closeSheet);
    $("#sheetBackdrop").addEventListener("click", e => { if (e.target.id === "sheetBackdrop") closeSheet(); });
    window.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#sheetBackdrop").classList.contains("hidden")) closeSheet(); });
  }
  function toast(msg) {
    const t = document.createElement("div");
    t.textContent = msg;
    t.style.cssText = "position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#0b3d2e;color:#fff;padding:10px 20px;border-radius:99px;font-size:.85rem;z-index:99;box-shadow:0 6px 20px rgba(0,0,0,.25)";
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }

  /* ---------- boot ---------- */
  (async function boot() {
    wire();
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
    if ("serviceWorker" in navigator) {
      try { await navigator.serviceWorker.register("sw.js"); } catch (e) { console.warn("SW registration failed", e); }
    }
  })();
})();
