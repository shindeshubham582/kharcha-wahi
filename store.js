// Saves everything on this phone, in the browser's IndexedDB. Nothing is sent anywhere.
// It keeps a copy in memory and offers small doc() and collection() calls to the page.
window.openStore = async () => {
  const idb = await new Promise((ok, no) => {
    const r = indexedDB.open('expenses', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('docs');
    r.onsuccess = () => ok(r.result);
    r.onerror = r.onblocked = () => no(r.error || new Error('blocked'));
  });
  let mem = new Map();
  const subs = new Set(), tabs = 'BroadcastChannel' in self ? new BroadcastChannel('expenses') : null;
  const load = () => new Promise((ok, no) => {
    const s = idb.transaction('docs').objectStore('docs'), k = s.getAllKeys(), v = s.getAll();
    v.onsuccess = () => { mem = new Map(k.result.map((x, i) => [x, v.result[i]])); ok(); };
    v.onerror = () => no(v.error);
  });
  const tell = () => subs.forEach(f => f());
  // Writes to the phone first, and shows the change only once it is safely stored
  const write = pairs => new Promise((ok, no) => {
    const t = idb.transaction('docs', 'readwrite'), s = t.objectStore('docs');
    pairs.forEach(([p, d]) => d === undefined ? s.delete(p) : s.put(d, p));
    t.oncomplete = () => {
      pairs.forEach(([p, d]) => d === undefined ? mem.delete(p) : mem.set(p, d));
      tell(); tabs?.postMessage(1); ok();
    };
    t.onerror = t.onabort = () => no(t.error);
  });
  const watch = f => { subs.add(f); f(); return () => subs.delete(f); };
  const snap = p => ({ id: p.split('/').pop(), exists: mem.has(p), data: () => mem.get(p) });
  const doc = p => ({
    id: p.split('/').pop(),
    set: d => write([[p, d]]),
    delete: () => write([[p, undefined]]),
    onSnapshot: f => watch(() => f(snap(p)))
  });
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const collection = (c, w = []) => ({
    doc: id => doc(c + '/' + (id || newId())),
    where: (f, op, v) => collection(c, [...w, [f, op, v]]),
    onSnapshot: f => watch(() => f({
      docs: [...mem.keys()].filter(k => k.startsWith(c + '/') &&
        w.every(([a, op, v]) => op === '<' ? mem.get(k)[a] < v : mem.get(k)[a] >= v)).map(snap),
      metadata: { fromCache: false }
    }))
  });
  await load();
  if (tabs) tabs.onmessage = () => load().then(tell);
  return { doc, collection, all: () => Object.fromEntries(mem), putAll: o => write(Object.entries(o)) };
};
