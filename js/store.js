// שכבת הנתונים. שני מימושים עם אותו ממשק: מקומי, ומשותף דרך Firebase.
import { firebaseConfig } from './config.js';
import { SEED_DISHES } from './data.js';

export const state = { ready: false, dishes: {}, trash: {}, menus: {}, profiles: {} };
// מנה עם deletedAt נמצאת בסל המחזור ולא מופיעה בשום מקום אחר
const split = all => {
  const e = Object.entries(all);
  return { dishes: Object.fromEntries(e.filter(x => !x[1].deletedAt)), trash: Object.fromEntries(e.filter(x => x[1].deletedAt)) };
};
const subs = new Set();
export const subscribe = f => { subs.add(f); return () => subs.delete(f); };
const emit = () => subs.forEach(f => f());
let onError = () => {};
export const setErrorHandler = f => { onError = f; };

/* ---------- מקומי ---------- */
function localStore() {
  const K = 'shef-bella';
  let db;
  const save = () => {
    try { localStorage.setItem(K, JSON.stringify(db)); } catch (e) { onError(e); }
    Object.assign(state, { ...split(db.dishes), menus: { ...db.menus }, profiles: { ...db.profiles } });
    emit();
  };
  return {
    shared: false,
    async start() {
      try { db = JSON.parse(localStorage.getItem(K)); } catch { db = null; }
      if (!db) db = { dishes: Object.fromEntries(SEED_DISHES.map(x => [x.id, x])), menus: {}, profiles: {}, photos: {}, visits: [] };
      state.ready = true; save();
      return 'ok';
    },
    async join() { return 'ok'; },
    saveDish(id, patch) { db.dishes[id] = { ...db.dishes[id], ...patch, id }; save(); },
    deleteDish(id) { delete db.dishes[id]; delete db.photos[id]; save(); },
    setLike(id, user, on) { const s = new Set(db.dishes[id].likes); on ? s.add(user) : s.delete(user); db.dishes[id].likes = [...s]; save(); },
    async setPhoto(id, data) { db.photos[id] = data; db.dishes[id].photoAt = Date.now(); save(); },
    async getPhoto(id) { return db.photos[id] || null; },
    menuAdd(date, ids) { const m = db.menus[date] || { items: [] }; m.items = [...new Set([...m.items, ...ids])]; db.menus[date] = m; save(); },
    menuRemove(date, id) { db.menus[date].items = db.menus[date].items.filter(x => x !== id); save(); },
    setProfile(user, photo) { db.profiles[user] = { photo }; save(); },
    logVisit(user) { db.visits.push({ user, at: Date.now() }); save(); },
    async getVisits(since) { return db.visits.filter(v => v.at >= since); }
  };
}

/* ---------- משותף ---------- */
function firebaseStore(cfg) {
  let fb, db, auth, started = false;
  const D = (...p) => fb.doc(db, ...p);
  const run = p => p.catch(e => { console.error(e); onError(e); });

  async function listen() {
    if (started) return; started = true;
    // טעינת המנות ההתחלתיות פעם אחת בלבד לכל המשפחה
    if (navigator.onLine) {
      try {
        await fb.runTransaction(db, async tx => {
          if ((await tx.get(D('meta', 'seed'))).exists()) return;
          tx.set(D('meta', 'seed'), { at: Date.now() });
          SEED_DISHES.forEach(x => tx.set(D('dishes', x.id), x));
        });
      } catch (e) { console.warn('seed', e); }
    }
    const watch = name => new Promise(res => fb.onSnapshot(fb.collection(db, name), s => {
      const o = {}; s.forEach(x => { o[x.id] = { ...x.data(), id: x.id }; });
      if (name === 'dishes') Object.assign(state, split(o)); else state[name] = o;
      res(); if (state.ready) emit();
    }, e => { onError(e); res(); }));
    await Promise.all(['dishes', 'menus', 'profiles'].map(watch));
    state.ready = true; emit();
  }
  return {
    shared: true,
    async start() {
      fb = await import('../vendor/firebase.js');
      const app = fb.initializeApp(cfg);
      auth = fb.getAuth(app);
      db = fb.initializeFirestore(app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager() }) });
      if (cfg.emulator) { fb.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); fb.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
      const user = await new Promise(r => { const off = fb.onAuthStateChanged(auth, u => { off(); r(u); }); });
      if (!user) return 'code';
      const joined = localStorage.getItem('joined') === user.uid;
      if (!joined) {
        try {
          if (!(await fb.getDoc(D('members', user.uid))).exists()) return 'code';
          localStorage.setItem('joined', user.uid);
        } catch { return 'code'; }
      }
      await listen();
      return 'ok';
    },
    async join(code) {
      try {
        if (!auth.currentUser) await fb.signInAnonymously(auth);
        const uid = auth.currentUser.uid;
        await fb.setDoc(D('members', uid), { code: code.trim().toLowerCase(), at: fb.serverTimestamp() });
        localStorage.setItem('joined', uid);
      } catch (e) { console.warn(e); return e.code === 'permission-denied' ? 'bad' : 'net'; }
      await listen();
      return 'ok';
    },
    saveDish(id, patch) { run(fb.setDoc(D('dishes', id), patch, { merge: true })); },
    deleteDish(id) { run(fb.deleteDoc(D('dishes', id))); run(fb.deleteDoc(D('photos', id))); },
    setLike(id, user, on) { run(fb.updateDoc(D('dishes', id), { likes: on ? fb.arrayUnion(user) : fb.arrayRemove(user) })); },
    async setPhoto(id, data) {
      const at = Date.now();
      run(fb.setDoc(D('photos', id), { data, at }));
      run(fb.updateDoc(D('dishes', id), { photoAt: at }));
    },
    async getPhoto(id) { const s = await fb.getDoc(D('photos', id)); return s.exists() ? s.data().data : null; },
    menuAdd(date, ids) { run(fb.setDoc(D('menus', date), { items: fb.arrayUnion(...ids) }, { merge: true })); },
    menuRemove(date, id) { run(fb.updateDoc(D('menus', date), { items: fb.arrayRemove(id) })); },
    setProfile(user, photo) { run(fb.setDoc(D('profiles', user), { photo })); },
    logVisit(user) { run(fb.addDoc(fb.collection(db, 'visits'), { user, at: Date.now() })); },
    async getVisits(since) {
      const s = await fb.getDocs(fb.query(fb.collection(db, 'visits'), fb.where('at', '>=', since), fb.orderBy('at', 'desc'), fb.limit(2000)));
      return s.docs.map(x => x.data());
    }
  };
}
export const store = firebaseConfig ? firebaseStore(firebaseConfig) : localStore();
