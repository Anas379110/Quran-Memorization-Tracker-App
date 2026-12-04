/* IndexedDB layer: memorized verses + recitation mistakes with spaced-repetition stages */
const DB = (() => {
  const NAME = "muthabar-db", VER = 1;
  let _db = null;
  const REVIEW_STAGES = [1, 3, 7, 14, 30]; // days

  function open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(NAME, VER);
      r.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("memorized")) {
          db.createObjectStore("memorized", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("mistakes")) {
          const s = db.createObjectStore("mistakes", { keyPath: "id", autoIncrement: true });
          s.createIndex("by_surah", "surah", { unique: false });
        }
        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "k" });
        }
      };
      r.onsuccess = e => { _db = e.target.result; res(_db); };
      r.onerror = e => rej(e.target.error);
    });
  }
  function tx(store, mode, fn) {
    return open().then(db => new Promise((res, rej) => {
      const t = db.transaction(store, mode);
      const out = fn(t.objectStore(store));
      t.oncomplete = () => res(out && out._val !== undefined ? out._val : out);
      t.onerror = e => rej(e.target.error);
    }));
  }
  function reqVal(req) {
    return new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = e => rej(e.target.error); });
  }

  const key = (s, a) => `${s}:${a}`;

  return {
    open,
    // --- memorized ---
    markMemorized: (s, a) => tx("memorized", "readwrite", st => st.put({ key: key(s, a), surah: s, ayah: a, at: Date.now() })),
    unmarkMemorized: (s, a) => tx("memorized", "readwrite", st => st.delete(key(s, a))),
    isMemorized: (s, a) => open().then(db => reqVal(db.transaction("memorized").objectStore("memorized").get(key(s, a)))).then(v => !!v),
    getMemorizedKeys: () => open().then(db => reqVal(db.transaction("memorized").objectStore("memorized").getAll())).then(rows => new Set(rows.map(r => r.key))),
    getMemorizedBySurah: s => open().then(db => reqVal(db.transaction("memorized").objectStore("memorized").getAll()))
      .then(rows => rows.filter(r => r.surah === s).map(r => r.ayah)),
    getAllMemorized: () => open().then(db => reqVal(db.transaction("memorized").objectStore("memorized").getAll())),

    // --- mistakes ---
    addMistake: m => {
      const now = Date.now();
      const row = { surah: m.surah, ayah: m.ayah, type: m.type, note: m.note || "", createdAt: now, stage: 0, nextReview: now + REVIEW_STAGES[0] * 864e5, lastReviewed: null };
      return tx("mistakes", "readwrite", st => st.add(row));
    },
    getAllMistakes: () => open().then(db => reqVal(db.transaction("mistakes").objectStore("mistakes").getAll())),
    updateMistake: (id, patch) => open().then(db => reqVal(db.transaction("mistakes", "readwrite").objectStore("mistakes").get(id))).then(row => {
      if (!row) return;
      Object.assign(row, patch);
      return tx("mistakes", "readwrite", st => st.put(row));
    }),
    markReviewed: id => open().then(db => reqVal(db.transaction("mistakes", "readwrite").objectStore("mistakes").get(id))).then(row => {
      if (!row) return;
      row.stage = Math.min(row.stage + 1, REVIEW_STAGES.length - 1);
      row.lastReviewed = Date.now();
      row.nextReview = Date.now() + REVIEW_STAGES[row.stage] * 864e5;
      return tx("mistakes", "readwrite", st => st.put(row));
    }),
    deleteMistake: id => tx("mistakes", "readwrite", st => st.delete(id)),

    // --- settings ---
    setSetting: (k, v) => tx("settings", "readwrite", st => st.put({ k, v })),
    getSetting: k => open().then(db => reqVal(db.transaction("settings").objectStore("settings").get(k))).then(r => r ? r.v : null),
    REVIEW_STAGES
  };
})();
