// 星星私密蜕变相册本地大容量存储引擎 (IndexedDB · 100%仅存本机 · 主页面零照片外露)
(function () {
  "use strict";

  const DB_NAME = "xingxing_private_photo_vault_v1";
  const STORE_NAME = "entries";
  const memFallback = new Map();
  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    if (typeof indexedDB === "undefined") {
      dbPromise = Promise.resolve(null);
      return dbPromise;
    }
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const st = db.createObjectStore(STORE_NAME, { keyPath: "id" });
            st.createIndex("by_album", "albumId", { unique: false });
          }
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = () => resolve(null);
      } catch (err) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function listAlbum(albumId) {
    const db = await openDB();
    let list = [];
    if (!db) {
      memFallback.forEach((v) => {
        if (v.albumId === albumId) list.push(v);
      });
    } else {
      list = await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, "readonly");
          const idx = tx.objectStore(STORE_NAME).index("by_album");
          const req = idx.getAll(IDBKeyRange.only(albumId));
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => resolve([]);
        } catch (e) {
          resolve([]);
        }
      });
    }
    list.sort((a, b) => {
      if (a.date !== b.date) return (a.date || "").localeCompare(b.date || "");
      return (a.createdAt || 0) - (b.createdAt || 0);
    });
    return list;
  }

  async function addEntry({ albumId, date, note, imgDataUrl }) {
    const entry = {
      id: "pv_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
      albumId,
      date,
      note: (note || "").trim(),
      imgDataUrl,
      createdAt: Date.now()
    };
    const db = await openDB();
    if (!db) {
      memFallback.set(entry.id, entry);
    } else {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(entry);
        tx.oncomplete = () => resolve();
        tx.onerror = (e) => reject(e);
      });
    }
    const all = await listAlbum(albumId);
    return { entry, count: all.length };
  }

  async function updateEntryMeta(id, { date, note }) {
    const db = await openDB();
    if (!db) {
      const cur = memFallback.get(id);
      if (cur) {
        if (date) cur.date = date;
        if (typeof note === "string") cur.note = note.trim();
      }
      return;
    }
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const st = tx.objectStore(STORE_NAME);
      const g = st.get(id);
      g.onsuccess = () => {
        const rec = g.result;
        if (rec) {
          if (date) rec.date = date;
          if (typeof note === "string") rec.note = note.trim();
          st.put(rec);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async function deleteEntry(id, albumId) {
    const db = await openDB();
    if (!db) {
      memFallback.delete(id);
    } else {
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
    const all = await listAlbum(albumId);
    return all.length;
  }

  async function getAllCounts() {
    const db = await openDB();
    const counts = {};
    if (!db) {
      memFallback.forEach((v) => {
        counts[v.albumId] = (counts[v.albumId] || 0) + 1;
      });
      return counts;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).openCursor();
        req.onsuccess = (e) => {
          const cursor = e.target.result;
          if (cursor) {
            const aid = cursor.value && cursor.value.albumId;
            if (aid) counts[aid] = (counts[aid] || 0) + 1;
            cursor.continue();
          } else {
            resolve(counts);
          }
        };
        req.onerror = () => resolve(counts);
      } catch (err) {
        resolve(counts);
      }
    });
  }

  async function exportAll() {
    const db = await openDB();
    if (!db) return Array.from(memFallback.values());
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      } catch (e) {
        resolve([]);
      }
    });
  }

  async function importAll(records) {
    if (!Array.isArray(records) || !records.length) return;
    const db = await openDB();
    if (!db) {
      records.forEach((r) => { if (r && r.id) memFallback.set(r.id, r); });
      return;
    }
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const st = tx.objectStore(STORE_NAME);
      records.forEach((r) => {
        if (r && r.id && r.albumId && r.imgDataUrl) st.put(r);
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  function compressImageFile(file, maxDim, quality) {
    const limit = maxDim || 1280;
    const qual = quality || 0.85;
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("读取图片失败"));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error("解析图片失败"));
        img.onload = () => {
          const scale = Math.min(1, limit / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", qual));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.PhotoVault = {
    listAlbum,
    addEntry,
    updateEntryMeta,
    deleteEntry,
    getAllCounts,
    exportAll,
    importAll,
    compressImageFile
  };
})();
