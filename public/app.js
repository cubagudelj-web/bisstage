"use strict";

/* ------------------------------------------------------------------ */
/* Postavke i popisi (moraju odgovarati provjerama u schema.sql)       */
/* ------------------------------------------------------------------ */
const CFG = window.BISSTAGE || {};
const COUNTRIES = ["Hrvatska", "Slovenija", "Bosna i Hercegovina", "Srbija", "Crna Gora", "Sjeverna Makedonija"];
// Iste kategorije u Oglasniku i Ocjenama opreme.
const CATS = ["Akustične gitare", "Električne gitare", "Bas gitare", "Gitarske pedale", "Gitarska pojačala", "Bas pojačala", "Bubnjevi i udaraljke", "Klavijature", "Harmonike", "Gudački", "Puhački", "Tamburice", "Mikrofoni", "Ozvučenje", "Studijska oprema"];
const GEAR_CATS = CATS;
const BAS_RE = /(bass|\bbas\b|stingray|thunderbird|trbx|\bbb\s?\d{3}|\bsr\s?\d{3})/i;
const AKUS_RE = /(akusti|acoustic|klasi[cč]n|classical|nylon|najlon|dreadnought|jumbo|parlor|\bd-?\d{2,3}(ce)?\b|\bc40\b|\bcg\s?\d|\bce\b|martin|taylor|cordoba|furch|alhambra|admira|ortega|\blag\b)/i;
const AMP_RE = /(poja[cč]al|\bamp\b|amplifier|combo|katana|spark|\bmg\s?\d|\bhb-10|\bhead\b|blues junior|hot rod|deluxe reverb|twin reverb|\bac\s?\d{1,2}\b|\bdsl\s?\d|\bjcm|mustang|champion|\bcube\b|rumble|frontman|blackstar|orange|laney|bugera|peavey|mesa|engl|ampeg|tone master|nextone|\bthr\s?\d|markbass|hartke|gallien|\bgk\b|aguilar|trace elliot|\bba-?\d)/i;
const BASAMP_RE = /(bass|\bbas\b|ampeg|rumble|markbass|hartke|gallien|\bgk\b|aguilar|trace elliot|darkglass|eden|\bba-?\d)/i;
// Stari nazivi kategorija (stari oglasi prije SQL-a, stari popisi za uvoz) -> nova kategorija prema nazivu.
const gitara = naziv => AKUS_RE.test(naziv) ? "Akustične gitare" : "Električne gitare";
const gearCat = (kat, naziv) => kat === "Gitare i basovi" ? (BAS_RE.test(naziv) ? "Bas gitare" : gitara(naziv))
  : kat === "Gitare" ? gitara(naziv)
  : kat === "Gitarske pedale i pojačala" ? (AMP_RE.test(naziv) ? (BASAMP_RE.test(naziv) ? "Bas pojačala" : "Gitarska pojačala") : "Gitarske pedale") : kat;
const CONDS = ["Novo", "Kao novo", "Korišteno", "Za popravak"];
const CURS = { EUR: "€", KM: "KM", RSD: "RSD", MKD: "MKD" };
const JOBS = ["Svirka", "Stalni angažman", "Studijsko snimanje", "Poduka", "Bend traži člana"];
// Imenik glazbenika i bendova
const IZV_VRSTE = ["Glazbenik", "Solo izvođač", "Bend ili sastav"];
const IZV_LABEL = { "Glazbenik": "Glazbenik (svira s drugima)", "Solo izvođač": "Solo izvođač (nastupa sam)", "Bend ili sastav": "Bend ili sastav" };
const IZV_OPTS = IZV_VRSTE.map(v => [v, IZV_LABEL[v]]);
const INSTRUMENTI = ["Vokal", "Gitara", "Bas gitara", "Bubnjevi", "Udaraljke", "Klavijature", "Harmonika", "Tambura", "Violina", "Violončelo", "Kontrabas", "Saksofon", "Truba", "Klarinet", "Flauta", "DJ", "Produkcija", "Ostalo"];
const ZANROVI = ["Pop", "Rock", "Metal", "Punk", "Jazz", "Blues", "Funk i soul", "Tamburica", "Narodna", "Zabavna", "Klasična", "Elektronika", "Hip-hop", "Etno", "Kantautorska", "Dječja", "Duhovna"];
const DOSTUPNO = ["Svirke i koncerti", "Svadbe i proslave", "Zamjene", "Studijsko snimanje", "Poduka", "Tražim bend", "Bend traži članove"];
// Stara oznaka "Svirke i svadbe" (prvi profili) vrijedi kao obje nove.
const dostupnoOf = o => (o.dostupno || []).flatMap(d => d === "Svirke i svadbe" ? ["Svirke i koncerti", "Svadbe i proslave"] : [d]);
// Prostori i usluge
const MJ_VRSTE = ["Prostor za probe", "Studio za snimanje", "Servis i popravak", "Izrada instrumenata", "Glazbena trgovina", "Najam opreme", "Glazbena škola"];
const MJ_ICON = { "Prostor za probe": "🥁", "Studio za snimanje": "🎙️", "Servis i popravak": "🔧", "Izrada instrumenata": "🪵", "Glazbena trgovina": "🛒", "Najam opreme": "🔊", "Glazbena škola": "🎓" };
const IZV_JAVNO = "id,autor,vrsta,naziv,instrumenti,zanrovi,dostupno,grad,drzava,opis,cijena,poveznica,video,slika,created_at,updated_at";
const TOPICS = ["Instrumenti", "Bendovi i svirke", "Studio i snimanje", "Učenje i poduka", "Razgovor"];
const PODKAT = {
  "Instrumenti": ["Gitare i basovi", "Pedale, pojačala i efekti", "Bubnjevi i udaraljke", "Klavijature", "Tamburice", "Gudački i puhački", "Servis i održavanje"],
  "Bendovi i svirke": ["Suradnja u bendu", "Svadbe i privatne svirke", "Koncerti i live svirka", "Honorari i ugovori", "Ozvučenje i rasvjeta"],
  "Studio i snimanje": ["Kućni studio", "Gradnja studija i akustika", "Mikrofoni i snimanje", "Miks i mastering", "Programi i dodaci (DAW, plugini)", "Objava glazbe i autorska prava"],
  "Učenje i poduka": ["Početnici", "Glazbena škola i akademija", "Teorija i harmonija", "Tehnika i vježbanje", "Pjevanje"],
  "Razgovor": ["Koncerti i festivali", "Nova glazba", "Glazbena scena regije", "Opušteno"],
};
const OPCENITO = "Općenito";
// jedan izbornik za kategoriju i podkategoriju: vrijednost "Kategorija|Podkategorija"
const TOPIC_OPTIONS = TOPICS.map(k => ({ group: k, options: [[k + "|", k + " › " + OPCENITO], ...PODKAT[k].map(p => [k + "|" + p, k + " › " + p])] }));
const topicPath = t => t.podkategorija ? `${t.kategorija} › ${t.podkategorija}` : t.kategorija;
const EVENT_TYPES = ["Koncert", "Festival", "Tečaj ili radionica", "Jam session", "Audicija ili natjecanje", "Sajam opreme", "Ostalo"];
const MJ = ["sij", "velj", "ožu", "tra", "svi", "lip", "srp", "kol", "ruj", "lis", "stu", "pro"];
const CRIT = [["zvuk", "Zvuk"], ["izrada", "Izrada"], ["vrijednost", "Vrijednost"]];
const MAX_SLIKA = 7;
const LIMIT = 300;

let OGLAS_JAVNO = "id,autor,naslov,kategorija,stanje,cijena,valuta,grad,drzava,opis,slike,video,prodano,istjece,istaknut_od,istaknut_do,created_at";
const POSAO_JAVNO = "id,autor,naslov,vrsta,honorar,grad,drzava,rok,opis,istaknut_od,istaknut_do,created_at";

/* ------------------------------------------------------------------ */
/* Stanje                                                              */
/* ------------------------------------------------------------------ */
let sb = null;
let session = null;
let me = null; // { id, ime, admin }
let navToken = 0;
const filters = { dogadaji: { q: "", vrsta: "", drzava: "" }, prijave: { tab: "otvorene" }, mojeObjave: { tab: "oglasi" }, oglasi: { q: "", cat: "", drzava: "" }, poslovi: { q: "", vrsta: "", drzava: "" }, forum: { q: "", kat: "", pod: "" }, ocjene: { q: "", kat: "" }, glazbenici: { q: "", vrsta: "", instrument: [], zanr: [], drzava: "", dostupno: [] }, prostori: { q: "", vrsta: [], drzava: "" } };
const open = new Set();
const nameCache = new Map();
const avatarCache = new Map();

/* ------------------------------------------------------------------ */
/* Pomoćne funkcije                                                    */
/* ------------------------------------------------------------------ */
const $ = id => document.getElementById(id);
// Mala ikona (fiksni SVG, bez korisničkog sadržaja)
function svgIcon(paths) {
  const s = document.createElement("span"); s.className = "ico"; s.setAttribute("aria-hidden", "true");
  s.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  return s;
}
// replaceChildren ne smije ispisati "null" ni "false" (npr. kad nema fotografije); prazni dijelovi se preskaču.
{ const rc = Element.prototype.replaceChildren; Element.prototype.replaceChildren = function (...k) { return rc.apply(this, k.flat(9).filter(c => c != null && c !== false)); }; }
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "class") e.className = v;
    else if (k === "vars") for (const [n, val] of Object.entries(v)) e.style.setProperty(n, val);
    else if (k === "value") e.value = v;
    else if (v === true) e.setAttribute(k, "");
    else if (v != null && v !== false) e.setAttribute(k, v);
  }
  kids.flat(9).forEach(c => { if (c != null && c !== false) e.append(c); });
  return e;
}
const plural = (n, a, b, c) => {
  const t = n % 10, s = n % 100;
  return `${n} ${t === 1 && s !== 11 ? a : t >= 2 && t <= 4 && (s < 12 || s > 14) ? b : c}`;
};
const norm = s => String(s || "").toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[̀-ͯ]/g, "");
const hit = (q, ...parts) => !q || norm(parts.join(" ")).includes(norm(q));
const date = t => t ? new Date(t).toLocaleDateString("hr-HR", { day: "numeric", month: "numeric", year: "numeric" }) : "";
const day = s => { if (!s) return ""; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("hr-HR"); };
const dec = n => Number(n).toLocaleString("hr-HR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const price = o => o.cijena == null ? "Po dogovoru" : `${Number(o.cijena).toLocaleString("hr-HR")} ${CURS[o.valuta] || ""}`.trim();
const place = o => [o.grad, o.drzava].filter(Boolean).join(", ");
const uid = () => session?.user?.id || null;
const canDelete = o => !!me && (me.admin || o.autor === me.id);
const canEdit = o => !!me && o.autor === me.id;
const imgUrl = path => sb.storage.from("slike").getPublicUrl(path).data.publicUrl;

class UserError extends Error {}

// Kratka privremena memorija čitanja: povratak na već otvoreni dio stranice je trenutan.
// Svaka promjena (objava, uređivanje, brisanje, prijava) briše memoriju.
const qCache = new Map(), Q_TTL = 60e3;
async function q(promise) {
  const get = promise?.method === "GET" && promise.url;
  const key = get ? String(promise.url) + "|" + (promise.headers?.Prefer || promise.headers?.get?.("Prefer") || "") : null;
  if (key) {
    const hit = qCache.get(key);
    if (hit && Date.now() - hit.t < Q_TTL) return structuredClone(hit.data);
  } else if (promise?.method) qCache.clear();
  const { data, error } = await promise;
  if (error) throw error;
  if (key && data != null) { qCache.set(key, { t: Date.now(), data: structuredClone(data) }); if (qCache.size > 200) qCache.delete(qCache.keys().next().value); }
  return data;
}

function errText(e) {
  if (e instanceof UserError) return e.message;
  const code = e?.code || "";
  const msg = String(e?.message || "");
  const map = {
    invalid_credentials: "E-mail ili lozinka nisu ispravni.",
    email_not_confirmed: "Prvo potvrdi e-mail adresu. Poveznicu smo ti poslali e-poštom. Ako je ne vidiš, provjeri neželjenu poštu.",
    user_already_exists: "Ova e-mail adresa je već registrirana. Prijavi se ili zatraži novu lozinku.",
    weak_password: "Lozinka je preslaba. Upotrijebi barem 8 znakova, s brojevima i slovima.",
    same_password: "Nova lozinka mora biti drukčija od stare.",
    over_email_send_rate_limit: "Poslano je previše e-poruka. Pokušaj ponovo za sat vremena.",
    over_request_rate_limit: "Previše pokušaja. Pričekaj nekoliko minuta.",
    email_address_not_authorized: "Slanje e-pošte još nije postavljeno za ovu adresu. Javi se administratoru stranice.",
    validation_failed: "Provjeri jesu li sva polja ispravno popunjena.",
    captcha_failed: "Sigurnosna provjera nije uspjela. Osvježi stranicu i pokušaj ponovo.",
    "23505": "To već postoji. Pronađi ga na popisu.",
    "23514": "Neko polje nije ispravno popunjeno. Provjeri duljinu teksta i odabrane vrijednosti.",
    "42501": "Nemaš dozvolu za ovu radnju. Prijavi se ponovo.",
  };
  if (code === "P0001" && msg) return msg;
  if (map[code]) return map[code];
  if (/Invalid login credentials/i.test(msg)) return map.invalid_credentials;
  if (/Email not confirmed/i.test(msg)) return map.email_not_confirmed;
  if (/already registered/i.test(msg)) return map.user_already_exists;
  if (/not authorized/i.test(msg)) return map.email_address_not_authorized;
  if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) return "Nema veze s poslužiteljem. Provjeri internet i pokušaj ponovo.";
  if (code === "PGRST204" && me?.admin) return "Baza još nema novi stupac. Pokreni zadnju SQL skriptu u Supabaseu. (" + msg + ")";
  return "Nešto nije uspjelo. Pokušaj ponovo." + (me?.admin && (code || msg) ? ` (${[code, msg].filter(Boolean).join(": ")})` : "");
}

// Service worker (rad bez interneta): registrira se neovisno o ostatku aplikacije.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  const regSW = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
  if (document.readyState === "complete") regSW(); else addEventListener("load", regSW);
}

function toast(text) {
  const t = $("toast");
  t.textContent = text; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2800);
}

async function loadNames(ids) {
  const need = [...new Set(ids)].filter(i => i && !nameCache.has(i));
  for (let i = 0; i < need.length; i += 80) {
    const rows = await q(sb.from("profili").select("id,ime,slika").in("id", need.slice(i, i + 80)));
    rows.forEach(r => { nameCache.set(r.id, r.ime); avatarCache.set(r.id, r.slika || null); });
  }
}
const nameOf = id => nameCache.get(id) || "Član";
function avatar(id, size = "sm") {
  const path = avatarCache.get(id);
  if (path) return h("img", { class: "avatar " + size, src: imgUrl(path), alt: "", loading: "lazy" });
  const name = nameOf(id);
  let hash = 0; for (const ch of String(id)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return h("span", { class: "avatar " + size + " initial", "aria-hidden": "true", vars: { "--hue": String(hash % 360) } }, (name.trim()[0] || "?").toUpperCase());
}
const authorLink = id => h("a", { class: "author", href: "/korisnik/" + id }, avatar(id), nameOf(id));

function needLogin() {
  if (session) return false;
  try { sessionStorage.setItem("povratak", location.pathname); } catch {}
  go("/prijava");
  toast("Za ovo se prvo prijavi");
  return true;
}

function emptyBox(title, text) {
  return h("div", { class: "empty" }, title ? h("strong", {}, title) : null, text);
}
const loading = () => emptyBox(null, "Učitavam…");

function delBtn(item, run) {
  if (!canDelete(item)) return null;
  const b = h("button", { class: "btn small danger", type: "button" }, "Izbriši");
  b.addEventListener("click", async () => {
    if (!b.dataset.armed) {
      b.dataset.armed = "1"; b.textContent = "Potvrdi brisanje"; b.className = "btn small confirm";
      setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = "Izbriši"; b.className = "btn small danger"; } }, 4000);
      return;
    }
    b.disabled = true;
    try { await run(); toast("Izbrisano"); refresh(); }
    catch (e) { b.disabled = false; toast(errText(e)); }
  });
  return b;
}

/* ------------------------------------------------------------------ */
/* Obrasci                                                             */
/* ------------------------------------------------------------------ */
function openForm({ title, submit, fields, values = {}, save, done = "Objavljeno" }) {
  const dlg = $("dlg");
  const err = h("p", { class: "err", role: "alert" });
  const send = h("button", { class: "btn", type: "submit" }, submit);
  const control = f => {
    const id = "f-" + f.name, base = { id, name: f.name, required: f.required };
    if (f.type === "checks") {
      const sel = new Set(values[f.name] || []);
      const boxes = f.options.map(o => h("label", { class: "check-chip" }, h("input", { type: "checkbox", name: f.name, value: o, checked: sel.has(o), onchange: limit }), h("span", {}, o)));
      function limit() { const n = boxes.filter(b => b.firstChild.checked).length; boxes.forEach(b => { if (!b.firstChild.checked) b.firstChild.disabled = !!f.max && n >= f.max; }); }
      setTimeout(limit);
      return h("div", { class: "check-chips", id }, boxes);
    }
    if (f.options) return h("select", base, f.placeholder != null ? h("option", { value: "" }, f.placeholder) : null,
      f.options.map(function opt(o) {
        if (o && o.group) return h("optgroup", { label: o.group }, o.options.map(opt));
        const [v, l] = Array.isArray(o) ? o : [o, o]; return h("option", { value: v, selected: String(values[f.name] ?? "") === String(v) }, l);
      }));
    if (f.type === "textarea") return h("textarea", { ...base, maxlength: f.max || 3000, value: values[f.name] || "" });
    if (f.type === "file") return h("input", { id, name: f.name, type: "file", accept: "image/jpeg,image/png,image/webp", multiple: f.multiple !== false });
    return h("input", { ...base, type: f.type || "text", maxlength: f.type === "number" || f.type === "date" ? null : f.max || 120, minlength: f.min_len, min: f.min, step: f.step, value: values[f.name] ?? "" });
  };
  const field = f => f.type === "checks"
    ? h("fieldset", { class: "field checks" }, h("legend", {}, f.label), control(f), f.hint ? h("span", { class: "hint" }, f.hint) : null)
    : h("label", { class: "field", for: "f-" + f.name }, f.label, control(f), f.hint ? h("span", { class: "hint" }, f.hint) : null);
  const form = h("form", { method: "dialog", novalidate: false },
    h("h2", {}, title),
    fields.map(f => Array.isArray(f) ? h("div", { class: "grid2" }, f.map(field)) : field(f)),
    err,
    h("div", { class: "actions" }, send, h("button", { class: "btn quiet", type: "button", onclick: () => dlg.close() }, "Odustani")));
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const vals = Object.fromEntries([...new FormData(form).entries()].filter(([, v]) => typeof v === "string").map(([k, v]) => [k, v.trim()]));
    fields.flat().filter(f => f.type === "checks").forEach(f => { vals[f.name] = [...form.querySelectorAll(`input[name="${f.name}"]:checked`)].map(i => i.value); });
    const files = [...(form.querySelector('input[type="file"]')?.files || [])];
    send.disabled = true; err.textContent = "";
    const label = send.textContent;
    if (files.length) send.textContent = "Šaljem fotografije…";
    try { await save(vals, files); dlg.close(); toast(done); refresh(); }
    catch (e) { console.error(e); err.textContent = errText(e); send.disabled = false; send.textContent = label; }
  });
  dlg.replaceChildren(form);
  dlg.showModal();
}

async function shrink(file) {
  let bmp;
  try { bmp = await createImageBitmap(file); }
  catch { throw new UserError(`Fotografiju „${file.name}” ne mogu otvoriti. Koristi JPG, PNG ili WebP.`); }
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.82));
  if (!blob || blob.size > 2 * 1024 * 1024) throw new UserError(`Fotografija „${file.name}” je prevelika.`);
  return blob;
}

// Svaka fotografija sprema se dvaput: puna (do 1600 px) i mala sličica (_t.jpg, 360 px) za popise.
async function shrinkTo(file, max, quality) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, "image/jpeg", quality));
}
const thumbPath = p => String(p).replace(/\.jpg$/i, "_t.jpg");
async function putImage(path, file) {
  const blob = await shrink(file);
  await q(sb.storage.from("slike").upload(path, blob, { contentType: "image/jpeg", upsert: false }));
  try { const t = await shrinkTo(blob, 360, 0.78); if (t) await sb.storage.from("slike").upload(thumbPath(path), t, { contentType: "image/jpeg", upsert: true }); }
  catch (e) { console.warn("sličica", e); }
}
// Starije fotografije nemaju sličicu: kad se vlasnik prijavi, sličice za njegove fotografije naprave se same, u pozadini.
async function fixThumbs() {
  if (!session) return;
  try { if (sessionStorage.getItem("thumbs-ok") === uid()) return; } catch {}
  const mine = async (tbl, col) => (await sb.from(tbl).select(col).eq("autor", uid()).limit(200)).data || [];
  const lists = await Promise.all([mine("oglasi", "slike"), mine("izvodaci", "slike"), mine("mjesta", "slike")].map(p => p.catch(() => [])));
  const paths = lists.flat().flatMap(r => r.slike || []).filter(p => String(p).startsWith(uid() + "/") && /\.jpg$/i.test(p) && !/_t\.jpg$/i.test(p));
  for (const p of paths) {
    try {
      const head = await fetch(imgUrl(thumbPath(p)), { method: "HEAD" });
      if (head.ok) continue;
      const full = await fetch(imgUrl(p)); if (!full.ok) continue;
      const t = await shrinkTo(await full.blob(), 360, 0.78);
      if (t) await sb.storage.from("slike").upload(thumbPath(p), t, { contentType: "image/jpeg", upsert: true });
    } catch (e) { console.warn("sličica", p, e); }
  }
  try { sessionStorage.setItem("thumbs-ok", uid()); } catch {}
}
// Sličica za popis; starije fotografije nemaju je pa se tada učita puna.
const thumbImg = (path, props) => h("img", { ...props, src: imgUrl(thumbPath(path)), decoding: "async",
  onerror: e => { const im = e.currentTarget; if (!im.dataset.full) { im.dataset.full = "1"; im.src = imgUrl(path); } } });
async function uploadSlike(oglasId, files) {
  if (files.length > MAX_SLIKA) throw new UserError(`Možeš dodati najviše ${MAX_SLIKA} fotografija.`);
  const paths = [];
  for (const f of files) {
    const path = `${uid()}/${oglasId}/${crypto.randomUUID()}.jpg`;
    await putImage(path, f);
    paths.push(path);
  }
  return paths;
}
async function uploadGearImg(opremaId, file) {
  const path = `${uid()}/oprema/${opremaId}/${crypto.randomUUID()}.jpg`;
  await putImage(path, file);
  return path;
}
async function removeSlike(paths) {
  paths = (paths || []).filter(Boolean);
  if (paths.length) { const { error } = await sb.storage.from("slike").remove([...paths, ...paths.map(thumbPath)]); if (error) console.warn(error); }
}

function ytId(text) {
  const t = String(text || "").trim();
  if (!t) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(t)) return t;
  let u;
  try { u = new URL(/^https?:\/\//i.test(t) ? t : "https://" + t); } catch { u = null; }
  const host = u ? u.hostname.replace(/^(www\.|m\.|music\.)/, "") : "";
  let id = null;
  if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = u.searchParams.get("v") || (u.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/) || [])[1];
  }
  if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return id;
  throw new UserError("Poveznica na video nije ispravna. Zalijepi poveznicu s YouTubea, npr. https://youtu.be/…");
}
function videoBox(id, title) {
  const box = h("div", { class: "video" });
  const start = h("button", { class: "video-start", type: "button", onclick: () => {
    box.replaceChildren(h("iframe", { src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, title: "Video: " + title,
      allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: true, referrerpolicy: "strict-origin-when-cross-origin", loading: "lazy" }));
  } }, h("span", { class: "video-play", "aria-hidden": "true" }, "▶"), h("span", {}, "Pokreni video"), h("small", {}, "Video se učitava s YouTubea tek kad klikneš."));
  box.append(start);
  return h("div", { class: "video-wrap" }, box, h("a", { href: `https://www.youtube.com/watch?v=${id}`, target: "_blank", rel: "noopener" }, "Otvori na YouTubeu"));
}

const oglasFields = (edit, gearOpts) => [
  { name: "naslov", label: "Što prodaješ", required: true, max: 90, min_len: 3 },
  [{ name: "kategorija", label: "Kategorija", options: CATS, required: true }, { name: "stanje", label: "Stanje", options: CONDS, required: true }],
  gearOpts ? { name: "oprema", label: "Model u ocjenama opreme", options: gearOpts, hint: "Kupci će uz oglas vidjeti ocjene korisnika za ovaj model." } : null,
  [{ name: "cijena", label: "Cijena", type: "number", min: 0, step: "any", hint: "Ostavi prazno za dogovor." }, { name: "valuta", label: "Valuta", options: Object.keys(CURS).map(k => [k, CURS[k]]) }],
  [{ name: "grad", label: "Grad", required: true, max: 60 }, { name: "drzava", label: "Država", options: COUNTRIES, required: true }],
  { name: "opis", label: "Opis", type: "textarea", required: true },
  { name: "kontakt", label: "Kontakt", required: true, min_len: 3, hint: "Telefon ili e-mail. Vide ga samo prijavljeni korisnici." },
  { name: "video", label: "YouTube video (nije obavezno)", type: "url", max: 200, hint: "Zalijepi poveznicu s YouTubea, npr. snimku u kojoj se instrument svira." },
  { name: "slike", label: `Fotografije (najviše ${MAX_SLIKA})`, type: "file", hint: edit ? "Ako odabereš nove, zamijenit će postojeće." : "JPG, PNG ili WebP. Smanjit ćemo ih prije slanja." },
];
async function oglasForm(existing) {
  if (needLogin()) return;
  let gear = null, gearOpts = null, opremaVal = "";
  try {
    if (await hasGearLink()) {
      gear = await q(sb.from("oprema").select("id,naziv,kategorija").order("naziv").limit(3000));
      gearOpts = [["", "Automatski prema naslovu"], ["ne", "Ne povezuj"],
        ...GEAR_CATS.map(k => ({ group: k, options: gear.filter(g => gearCat(g.kategorija, g.naziv) === k).map(g => [g.id, g.naziv]) })).filter(x => x.options.length)];
      if (existing) { const [r] = await q(sb.from("oglasi").select("oprema").eq("id", existing.id).limit(1)); opremaVal = r?.oprema || ""; }
    }
  } catch { gear = gearOpts = null; }
  openForm({
    title: existing ? "Uredi oglas" : "Novi oglas", submit: existing ? "Spremi promjene" : "Objavi oglas",
    done: existing ? "Spremljeno" : "Objavljeno", values: existing ? { ...existing, kategorija: gearCat(existing.kategorija, existing.naslov), oprema: opremaVal, video: existing.video ? "https://youtu.be/" + existing.video : "" } : { valuta: "EUR" }, fields: oglasFields(!!existing, gearOpts).filter(Boolean),
    save: async (v, files) => {
      const id = existing?.id || crypto.randomUUID();
      const row = { naslov: v.naslov, kategorija: v.kategorija, stanje: v.stanje, cijena: v.cijena === "" ? null : Number(v.cijena),
        valuta: v.valuta || "EUR", grad: v.grad, drzava: v.drzava, opis: v.opis, kontakt: v.kontakt, video: ytId(v.video) };
      if (gear) row.oprema = v.oprema === "ne" ? null : v.oprema || matchGear(v.naslov, gear)?.id || null;
      let old = null;
      if (files.length) { row.slike = await uploadSlike(id, files); old = existing?.slike; }
      if (existing) await q(sb.from("oglasi").update(row).eq("id", id));
      else await q(sb.from("oglasi").insert({ id, ...row, slike: row.slike || [] }));
      await removeSlike(old);
    },
  });
}
async function izvodacForm(existing) {
  if (needLogin()) return;
  let kontakt = "";
  if (existing) { const [r] = await q(sb.from("izvodaci").select("kontakt").eq("id", existing.id).limit(1)); kontakt = r?.kontakt || ""; }
  openForm({
    title: existing ? "Uredi profil u imeniku" : "Novi profil u imeniku", submit: existing ? "Spremi promjene" : "Objavi profil",
    done: existing ? "Spremljeno" : "Profil je objavljen",
    values: existing ? { ...existing, dostupno: dostupnoOf(existing), kontakt, video: existing.video ? "https://youtu.be/" + existing.video : "" } : { vrsta: "Glazbenik" },
    fields: [
      [{ name: "vrsta", label: "Tko si", options: IZV_OPTS, required: true }, { name: "naziv", label: "Ime ili naziv benda", required: true, max: 80, min_len: 2 }],
      { name: "instrumenti", label: "Instrumenti", type: "checks", options: INSTRUMENTI, max: 8, hint: "Za bend označi postavu. Najviše 8." },
      { name: "zanrovi", label: "Žanrovi", type: "checks", options: ZANROVI, max: 6, hint: "Najviše 6." },
      { name: "dostupno", label: "Dostupan za", type: "checks", options: DOSTUPNO, max: 6 },
      [{ name: "grad", label: "Grad", required: true, max: 60 }, { name: "drzava", label: "Država", options: COUNTRIES, required: true }],
      { name: "opis", label: "O meni / o nama", type: "textarea", required: true, max: 2000, hint: "Iskustvo, repertoar, s kim si svirao, oprema koju imaš…" },
      { name: "cijena", label: "Cijena (nije obavezno)", max: 60, hint: "npr. Od 400 € po svirci, ili Po dogovoru" },
      { name: "video", label: "YouTube video (nije obavezno)", type: "url", max: 200, hint: "Snimka nastupa ili probe." },
      { name: "poveznica", label: "Web, Instagram ili Facebook (nije obavezno)", type: "url", max: 300 },
      { name: "kontakt", label: "Kontakt", min_len: 3, max: 120, hint: "Telefon ili e-mail. Vide ga samo prijavljeni korisnici." },
      { name: "slika", label: "Fotografija (nije obavezno)", type: "file", multiple: false, hint: existing?.slika ? "Ako odabereš novu, zamijenit će postojeću." : "Tvoja fotografija ili fotografija benda." }],
    save: async (v, files) => {
      if (!v.instrumenti.length) throw new UserError("Označi bar jedan instrument.");
      const poveznica = v.poveznica ? (/^https?:\/\//i.test(v.poveznica) ? v.poveznica : "https://" + v.poveznica) : null;
      const id = existing?.id || crypto.randomUUID();
      const row = { vrsta: v.vrsta, naziv: v.naziv, instrumenti: v.instrumenti, zanrovi: v.zanrovi, dostupno: v.dostupno, grad: v.grad, drzava: v.drzava,
        opis: v.opis, cijena: v.cijena || null, video: ytId(v.video), poveznica, kontakt: v.kontakt || null };
      let old = null;
      if (files.length) {
        const path = `${uid()}/glazbenici/${id}/${crypto.randomUUID()}.jpg`;
        await putImage(path, files[0]);
        row.slika = path; old = existing?.slika;
      }
      if (existing) await q(sb.from("izvodaci").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id));
      else { await q(sb.from("izvodaci").insert({ id, ...row })); setTimeout(() => go("/glazbenik/" + id)); }
      if (old) await removeSlike([old]);
    },
  });
}
function mjestoForm(existing) {
  if (needLogin()) return;
  openForm({
    title: existing ? "Uredi mjesto" : "Dodaj prostor ili uslugu", submit: existing ? "Spremi promjene" : "Objavi",
    done: existing ? "Spremljeno" : "Objavljeno", values: existing || { vrsta: "Prostor za probe" },
    fields: [
      [{ name: "vrsta", label: "Vrsta", options: MJ_VRSTE, required: true }, { name: "naziv", label: "Naziv", required: true, max: 90, min_len: 2 }],
      { name: "adresa", label: "Adresa", required: true, max: 120, min_len: 3, hint: "Ulica i broj, npr. Savska cesta 25. Po adresi se prikazuje karta." },
      [{ name: "grad", label: "Grad", required: true, max: 60 }, { name: "drzava", label: "Država", options: COUNTRIES, required: true }],
      { name: "opis", label: "Opis", type: "textarea", required: true, max: 2000, hint: "Što nudite, oprema, veličina prostora, usluge, za koga je…" },
      [{ name: "cijena", label: "Cijena (nije obavezno)", max: 80, hint: "npr. 10 € po satu" }, { name: "radno_vrijeme", label: "Radno vrijeme (nije obavezno)", max: 120, hint: "npr. Pon–pet 10–20 h" }],
      [{ name: "kontakt", label: "Kontakt", max: 120, hint: "Telefon ili e-mail. Vidljiv je svima." }, { name: "poveznica", label: "Web ili društvene mreže", type: "url", max: 300 }],
      { name: "slike", label: "Fotografije (najviše 4, nije obavezno)", type: "file", hint: existing?.slike?.length ? "Ako odabereš nove, zamijenit će postojeće." : "Prostor, studio, radionica…" }],
    save: async (v, files) => {
      if (files.length > 4) throw new UserError("Možeš dodati najviše 4 fotografije.");
      const poveznica = v.poveznica ? (/^https?:\/\//i.test(v.poveznica) ? v.poveznica : "https://" + v.poveznica) : null;
      const id = existing?.id || crypto.randomUUID();
      const row = { vrsta: v.vrsta, naziv: v.naziv, adresa: v.adresa, grad: v.grad, drzava: v.drzava, opis: v.opis,
        cijena: v.cijena || null, radno_vrijeme: v.radno_vrijeme || null, kontakt: v.kontakt || null, poveznica };
      let old = null;
      if (files.length) {
        const owner = existing?.autor || uid();
        if (owner !== uid()) throw new UserError("Fotografije može mijenjati samo onaj tko je dodao mjesto.");
        row.slike = [];
        for (const f of files) {
          const path = `${uid()}/mjesta/${id}/${crypto.randomUUID()}.jpg`;
          await putImage(path, f);
          row.slike.push(path);
        }
        old = existing?.slike;
      }
      if (existing) await q(sb.from("mjesta").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id));
      else { await q(sb.from("mjesta").insert({ id, ...row })); setTimeout(() => go("/prostor/" + id)); }
      await removeSlike(old);
    },
  });
}
const mjCard = o => h("a", { class: "muz-card", href: "/prostor/" + o.id },
  o.slike?.length ? thumbImg(o.slike[0], { class: "muz-photo", alt: "", loading: "lazy" }) : h("span", { class: "muz-photo ph", "aria-hidden": "true" }, MJ_ICON[o.vrsta] || "♪"),
  h("span", { class: "muz-info" },
    h("span", { class: "tag" }, o.vrsta),
    h("b", { class: "muz-name" }, o.naziv),
    h("span", { class: "muz-meta" }, "📍 " + o.adresa + ", " + o.grad),
    o.cijena ? h("span", { class: "muz-avail" }, o.cijena) : null));

const IZV_ICON = { "Glazbenik": "🎸", "Solo izvođač": "🎤", "Bend ili sastav": "🎶" };
function muzPhoto(o, cls = "muz-photo") {
  return o.slika ? h("img", { class: cls, src: imgUrl(o.slika), alt: "", loading: "lazy" }) : h("span", { class: cls + " ph", "aria-hidden": "true" }, IZV_ICON[o.vrsta] || "♪");
}
const muzCard = o => h("a", { class: "muz-card", href: "/glazbenik/" + o.id }, muzPhoto(o),
  h("span", { class: "muz-info" },
    h("span", { class: "tag" }, IZV_LABEL[o.vrsta] || o.vrsta),
    h("b", { class: "muz-name" }, o.naziv),
    h("span", { class: "muz-meta" }, o.instrumenti.join(", ")),
    h("span", { class: "muz-meta" }, "📍 " + place(o)),
    o.dostupno?.length ? h("span", { class: "muz-avail" }, dostupnoOf(o).slice(0, 3).join(" · ")) : null));
const chipList = (label, items) => items?.length ? h("div", { class: "muz-chips" }, h("span", { class: "muz-chips-l" }, label), items.map(x => h("span", { class: "pill" }, x))) : null;

function posaoForm(existing) {
  if (needLogin()) return;
  openForm({
    title: existing ? "Uredi posao" : "Novi posao", submit: existing ? "Spremi promjene" : "Objavi posao",
    done: existing ? "Spremljeno" : "Objavljeno", values: existing || {},
    fields: [
      { name: "naslov", label: "Koga tražiš", required: true, max: 90, min_len: 3 },
      [{ name: "vrsta", label: "Vrsta", options: JOBS, required: true }, { name: "honorar", label: "Honorar", max: 40, hint: "npr. 120 € po svirci" }],
      [{ name: "grad", label: "Grad", required: true, max: 60 }, { name: "drzava", label: "Država", options: COUNTRIES, required: true }],
      { name: "rok", label: "Rok za prijavu", type: "date" },
      { name: "opis", label: "Opis", type: "textarea", required: true },
      { name: "kontakt", label: "Kontakt", required: true, min_len: 3, hint: "Telefon ili e-mail. Vide ga samo prijavljeni korisnici." }],
    save: async v => {
      const row = { naslov: v.naslov, vrsta: v.vrsta, honorar: v.honorar || null, grad: v.grad, drzava: v.drzava, rok: v.rok || null, opis: v.opis, kontakt: v.kontakt };
      if (existing) await q(sb.from("poslovi").update(row).eq("id", existing.id));
      else await q(sb.from("poslovi").insert(row));
    },
  });
}

/* ------------------------------------------------------------------ */
/* Dijelovi popisa                                                     */
/* ------------------------------------------------------------------ */
function pick(id, label, st, key, opts) {
  return h("label", { class: "field", for: id }, label, h("select", { id, onchange: e => { st[key] = e.target.value; redraw(); } },
    h("option", { value: "" }, "Sve"), opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return h("option", { value: v, selected: st[key] === v }, l); })));
}
// Filtar s višestrukim izborom (padajući okvir s oznakama). Prikazuje se ono što ima bar jednu od označenih stavki.
function multiPick(id, label, st, key, opts) {
  const sum = h("summary", { class: "multi-sum" });
  const show = () => { const n = st[key].length; sum.textContent = !n ? "Sve" : n === 1 ? st[key][0] : n === 2 ? st[key].join(", ") : `${n} odabrana`; };
  const boxes = opts.map(o => h("label", { class: "check-chip" }, h("input", { type: "checkbox", value: o, checked: st[key].includes(o), onchange: e => {
    st[key] = e.target.checked ? [...st[key], o] : st[key].filter(x => x !== o); show(); redraw();
  } }), h("span", {}, o)));
  const clear = h("button", { type: "button", class: "btn small quiet", onclick: () => { st[key] = []; boxes.forEach(b => b.firstChild.checked = false); show(); redraw(); } }, "Poništi");
  const d = h("details", { class: "multi", id }, sum, h("div", { class: "multi-pop" }, h("div", { class: "check-chips" }, boxes), clear));
  d.addEventListener("toggle", () => {
    if (!d.open) return;
    const pop = d.querySelector(".multi-pop"); pop.style.left = ""; pop.style.right = "";
    if (pop.getBoundingClientRect().right > innerWidth - 8) { pop.style.left = "auto"; pop.style.right = "0"; }
    const out = e => { if (!d.contains(e.target)) { d.open = false; document.removeEventListener("click", out, true); } };
    setTimeout(() => document.addEventListener("click", out, true));
  });
  show();
  return h("div", { class: "field" }, h("span", { class: "multi-l" }, label), d);
}
function contact(o) {
  if (!session) return h("div", { class: "contact" }, h("a", { href: "/prijava", onclick: () => { try { sessionStorage.setItem("povratak", location.pathname); } catch {} } }, "Prijavi se"), " da vidiš kontakt.");
  if (!o.kontakt) return null;
  const c = h("button", { class: "btn small quiet", type: "button", onclick: async () => {
    try { await navigator.clipboard.writeText(o.kontakt); toast("Kontakt je kopiran"); } catch { toast("Označi kontakt i kopiraj ga ručno"); }
  } }, "Kopiraj");
  return h("div", { class: "contact" }, "Kontakt:", h("code", {}, o.kontakt), c);
}
function expander(key, summary, body) {
  // Otvaranjem jednog oglasa zatvaraju se ostali na istom popisu.
  const d = h("details", { "data-key": key, open: open.has(key), ontoggle: () => {
    if (!d.open) { open.delete(key); return; }
    open.add(key);
    d.parentElement?.querySelectorAll(":scope > details[open]").forEach(o => { if (o !== d) { o.open = false; open.delete(o.dataset.key); } });
    const top = d.getBoundingClientRect().top;
    if (top < 60) d.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  } }, summary);
  d.append(h("div", { class: "more" }, body));
  return d;
}
const pageHead = (title, text, btn) => h("div", { class: "head-row" }, h("div", {}, h("h1", {}, title), text ? h("p", {}, text) : null), btn);
/* Uvod rubrike kao na naslovnici: broj s lampicom, velik naslov, opis, velika tražilica i gumbi.
   Broj prati koliko je stavki trenutno prikazano u popisu (sel). */
function secHead({ title, lead, actions, id, st, ph, list, sel, forms, listTitle }) {
  const input = h("input", { id, type: "search", placeholder: ph, value: st.q, autocomplete: "off", oninput: e => { st.q = e.target.value; redraw(); } });
  const count = h("span", { class: "sec-tag" }, "…");
  const listHead = h("h2", { class: "sec-list-h" }, listTitle);
  const intro = h("section", { class: "sec-intro" },
    h("div", {}, count, h("h1", {}, title)),
    h("div", {}, h("p", { class: "sec-lead" }, lead),
      h("form", { class: "sec-search", role: "search", onsubmit: e => { e.preventDefault(); input.blur(); listHead.scrollIntoView({ behavior: "smooth", block: "start" }); } },
        h("label", { for: id, class: "sr-only" }, "Pretraži"), input, h("button", { type: "submit" }, "Traži")),
      h("div", { class: "sec-acts" }, actions)));
  const upd = () => { if (list.textContent.trim() === "Učitavam…") return; const n = list.querySelectorAll(sel).length; count.textContent = plural(n, ...forms); count.classList.toggle("on", n > 0); };
  new MutationObserver(upd).observe(list, { childList: true, subtree: true });
  return { intro, listHead };
}
const metaHead = (title, meta, btn) => h("div", { class: "head-row" }, h("div", {}, h("h1", {}, title), h("div", { class: "meta" }, meta)), btn);

const CAT_ICON = { "Akustične gitare": "🎸", "Električne gitare": "🎸", "Bas gitare": "🎸", "Gitarske pedale": "🎛️", "Gitarska pojačala": "🔊", "Bas pojačala": "🔊",
  "Bubnjevi i udaraljke": "🥁", "Klavijature": "🎹", "Harmonike": "🪗", "Gudački": "🎻", "Puhački": "🎺", "Tamburice": "🪕", "Mikrofoni": "🎤", "Ozvučenje": "🔊", "Studijska oprema": "🎚️" };
function thumb(o) {
  if (o.slike?.length) return thumbImg(o.slike[0], { class: "thumb", alt: "", loading: "lazy", width: 56, height: 56 });
  return h("span", { class: "thumb ph", "aria-hidden": "true" }, CAT_ICON[o.kategorija] || "♪");
}
// Mjesto s ikonom pribadače.
function locSpan(o) {
  const p = place(o); if (!p) return null;
  const s = h("span", { class: "loc" });
  s.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  s.append(p); return s;
}
// "danas", "jučer", "prije 5 dana"; točan datum ostaje u oblačiću.
function ago(t) {
  if (!t) return null;
  const a = new Date(t), now = new Date(), n = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  return h("span", { title: date(t) }, n <= 0 ? "danas" : n === 1 ? "jučer" : n < 30 ? `prije ${n} dana` : date(t));
}
const isNew = o => o.created_at && Date.now() - new Date(o.created_at) < 864e5;
const newTag = o => isNew(o) ? h("span", { class: "tag new" }, "Novo") : null;
const featured = o => !!o.istaknut_do && new Date(o.istaknut_do) > new Date();
const featTag = o => featured(o) ? h("span", { class: "tag feat" }, "Istaknuto") : null;
const featFirst = rows => [...rows].sort((a, b) => (featured(b) - featured(a)) || (featured(a) && featured(b) ? new Date(b.istaknut_od) - new Date(a.istaknut_od) : 0));
// Oglas je aktivan dok nije prodan i dok nije istekao.
const activeAds = query => query.eq("prodano", false).gt("istjece", new Date().toISOString());
const adState = o => o.prodano ? "prodano" : (o.istjece && new Date(o.istjece) < new Date() ? "isteklo" : "aktivan");
async function withFeatured(tbl, cols, rowsP) {
  let fq = sb.from(tbl).select(cols).gt("istaknut_do", new Date().toISOString());
  if (tbl === "oglasi") fq = activeAds(fq);
  const [rows, feat] = await Promise.all([rowsP, q(fq.order("istaknut_od", { ascending: false }).limit(50))]); // oba upita odjednom
  const ids = new Set(rows.map(r => r.id));
  return featFirst([...feat.filter(f => !ids.has(f.id)), ...rows]);
}
function heartBtn(o) {
  if (me && o.autor === me.id) return null;
  const on = savedAds.has(o.id);
  return h("button", { class: "btn small heart" + (on ? " on" : ""), type: "button", "aria-pressed": String(on), onclick: async e => {
    if (needLogin()) return;
    const b = e.currentTarget; b.disabled = true;
    try {
      if (savedAds.has(o.id)) { await q(sb.from("spremljeni").delete().eq("oglas", o.id)); savedAds.delete(o.id); toast("Uklonjeno iz spremljenih"); }
      else { await q(sb.from("spremljeni").insert({ oglas: o.id })); savedAds.add(o.id); toast("Spremljeno. Pronaći ćeš ga u Moj račun."); }
      const now = savedAds.has(o.id);
      b.className = "btn small heart" + (now ? " on" : ""); b.setAttribute("aria-pressed", String(now)); b.textContent = now ? "♥ Spremljeno" : "♡ Spremi";
    } catch (x) { toast(errText(x)); }
    b.disabled = false;
  } }, on ? "♥ Spremljeno" : "♡ Spremi");
}
function soldBtns(o) {
  if (!canEdit(o)) return [];
  const st = adState(o);
  const act = (label, fn, done) => h("button", { class: "btn small quiet", type: "button", onclick: async e => {
    const b = e.currentTarget; b.disabled = true;
    try { await fn(); toast(done); refresh(); } catch (x) { toast(errText(x)); b.disabled = false; }
  } }, label);
  const extend = act("Produlji za 60 dana", () => q(sb.rpc("produlji_oglas", { objekt: o.id })), "Oglas je produljen");
  if (st === "prodano") return [act("Vrati u prodaju", () => q(sb.rpc("produlji_oglas", { objekt: o.id })), "Oglas je ponovo aktivan")];
  if (st === "isteklo") return [extend];
  const soon = new Date(o.istjece) - new Date() < 7 * 864e5;
  return [act("Označi kao prodano", () => q(sb.from("oglasi").update({ prodano: true }).eq("id", o.id)), "Oglas je označen kao prodan"), soon ? extend : null];
}
function featureBtns(tbl, o) {
  const label = tbl === "oglasi" ? "oglas" : "posao";
  const until = featured(o) ? h("span", { class: "tag feat" }, "Istaknuto do " + date(o.istaknut_do)) : null;
  const run = async dana => {
    const d = await q(sb.rpc("istakni", { tablica: tbl, objekt: o.id, dana }));
    toast(d ? `Istaknuto do ${date(d)}` : "Isticanje je uklonjeno");
    refresh();
  };
  const own = canEdit(o) && !featured(o) ? h("button", { class: "btn small feat-btn", type: "button", onclick: async e => {
    const btn = e.currentTarget; btn.disabled = true;
    try { await run(7); } catch (x) { toast(errText(x)); btn.disabled = false; }
  } }, `Istakni ${label} na 7 dana · besplatno`) : null;
  const admin = me?.admin ? h("button", { class: "btn small quiet", type: "button", onclick: () => openForm({
    title: "Isticanje (administrator)", submit: "Spremi", done: "Spremljeno",
    fields: [{ name: "dana", label: "Trajanje", required: true, options: [["7", "7 dana"], ["14", "14 dana"], ["30", "30 dana"], ["0", "Ukloni isticanje"]] }],
    save: async v => { const d = await q(sb.rpc("istakni", { tablica: tbl, objekt: o.id, dana: Number(v.dana) })); return d; } }) }, "Isticanje") : null;
  return [until, own, admin];
}
const adRow = (o, tag = "summary", href) => h(tag, { class: "row thumbed" + (featured(o) ? " featured" : ""), href }, thumb(o), h("h3", {}, o.naslov, newTag(o)),
  h("div", { class: "value" }, price(o)),
  h("div", { class: "meta" }, savedAds.has(o.id) ? h("span", { class: "saved-mark", title: "Spremljeno" }, "♥") : null, adState(o) === "prodano" ? h("span", { class: "tag sold" }, "Prodano") : adState(o) === "isteklo" ? h("span", { class: "tag sold" }, "Isteklo") : null, featTag(o), o.video ? h("span", { class: "tag" }, "▶ video") : null, h("span", {}, o.kategorija), h("span", {}, o.stanje), locSpan(o), h("span", {}, nameOf(o.autor)), ago(o.created_at)));
const jobRow = (o, tag = "summary", href) => h(tag, { class: "row" + (featured(o) ? " featured" : ""), href }, h("h3", {}, o.naslov),
  h("div", { class: "value" }, o.honorar || "Po dogovoru"),
  h("div", { class: "meta" }, featTag(o), h("span", {}, o.vrsta), locSpan(o), o.rok ? h("span", {}, "Rok: " + day(o.rok)) : null, h("span", {}, nameOf(o.autor)), ago(o.created_at)));
const threadRow = t => h("a", { class: "row", href: "/tema/" + t.id }, h("h3", {}, t.naslov, t.broj_odgovora ? null : h("span", { class: "tag wait" }, "Čeka odgovor")),
  h("div", { class: "value" }, String(t.broj_odgovora ?? 0), h("small", {}, "odg.")),
  h("div", { class: "meta" }, h("span", {}, topicPath(t)), h("span", {}, nameOf(t.autor)), ago(t.created_at)));
const bars = g => h("div", { class: "bars" }, CRIT.map(([k, l]) => h("div", { class: "bar" }, h("span", {}, l),
  h("i", {}, h("b", { vars: { "--w": `${(Number(g[k]) || 0) / 5 * 100}%` } })), h("span", {}, g.broj_ocjena ? dec(g[k]) : "–"))));
const scoreBox = g => h("div", { class: "score" }, g.broj_ocjena ? dec(g.prosjek) : "–", h("small", {}, plural(g.broj_ocjena || 0, "ocjena", "ocjene", "ocjena")));
const gearCard = g => h("a", { class: "gear-card", href: "/oprema/" + g.id }, g.slika ? h("img", { class: "gear-img", src: imgUrl(g.slika), alt: "", loading: "lazy" }) : null, scoreBox(g), h("h3", {}, g.naziv), h("div", { class: "meta" }, h("span", {}, g.kategorija)), bars(g));
// Kompaktni red opreme (profil, Moja oprema): mala sličica lijevo od naziva.
const gearMini = g => h("a", { class: "row gear-mini", href: "/oprema/" + g.id },
  h("span", { class: "mo-name" }, g.slika ? h("img", { class: "mo-thumb", src: imgUrl(g.slika), alt: "", loading: "lazy" }) : h("span", { class: "mo-thumb empty", "aria-hidden": "true" }, "♪"),
    h("span", {}, h("strong", {}, g.naziv), h("span", { class: "meta" }, h("span", {}, g.kategorija)))),
  h("span", { class: "gm-score" }, g.broj_ocjena ? "★ " + dec(g.prosjek) : ""));
// Spominjanje opreme u tekstu (forum): naziv modela iz ocjena opreme postaje poveznica na njegovu stranicu.
let gearMatcher = null;
async function loadGearMatcher() {
  if (gearMatcher) return gearMatcher;
  try {
    const rows = await q(sb.from("oprema_pregled").select("id,naziv").limit(2000));
    const map = new Map(), alias = new Map();
    for (const g of rows) {
      const n = (g.naziv || "").trim().replace(/\s+/g, " ");
      if (n.length >= 4) map.set(n.toLowerCase(), g.id);
      // i bez marke ("Shure SM57" → "SM57"), ako je dovoljno dugo, ima broj i nije dvoznačno
      const rest = n.split(" ").slice(1).join(" ");
      if (rest.length >= 4 && /\d/.test(rest)) { const k = rest.toLowerCase(); alias.set(k, alias.has(k) ? null : g.id); }
    }
    for (const [k, id] of alias) if (id && !map.has(k)) map.set(k, id);
    const keys = [...map.keys()].sort((x, y) => y.length - x.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+"));
    gearMatcher = keys.length ? { re: new RegExp(`(?<![\\p{L}\\p{N}])(?:${keys.join("|")})(?![\\p{L}\\p{N}])`, "giu"), map } : { re: null, map };
  } catch { gearMatcher = { re: null, map: new Map() }; }
  return gearMatcher;
}
function gearText(text) {
  const m = gearMatcher;
  if (!m?.re || !text) return text;
  const out = [], seen = new Set();
  let last = 0;
  for (const x of text.matchAll(m.re)) {
    const id = m.map.get(x[0].toLowerCase().replace(/[\s-]+/g, " "));
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(text.slice(last, x.index), h("a", { class: "gear-mention", href: "/oprema/" + id, title: "Ocjene opreme" }, x[0]));
    last = x.index + x[0].length;
  }
  if (!out.length) return text;
  out.push(text.slice(last));
  return out;
}
// Poveznice u tekstu korisnika postaju klikabilne (vanjske se otvaraju u novoj kartici).
const URL_RE = /\bhttps?:\/\/[^\s<>"]+|\bwww\.[^\s<>"]+/gi;
function linkText(text, gear) {
  if (!text) return text;
  const out = [], plain = t => (gear ? [].concat(gearText(t)) : [t]);
  let last = 0;
  for (const m of String(text).matchAll(URL_RE)) {
    const raw = m[0].replace(/[.,;:!?)\]}"'»“”]+$/, "");
    let u = null;
    try { u = new URL(raw.startsWith("www.") ? "https://" + raw : raw); } catch {}
    if (!u || !/^https?:$/.test(u.protocol)) continue;
    out.push(...plain(text.slice(last, m.index)));
    const own = u.hostname === location.hostname || /^(www\.)?bisstage\.com$/.test(u.hostname);
    const label = raw.length > 60 ? raw.slice(0, 57) + "…" : raw;
    out.push(own ? h("a", { href: u.pathname + u.search }, label)
      : h("a", { class: "ext", href: u.href, target: "_blank", rel: "noopener nofollow ugc" }, label));
    last = m.index + raw.length;
  }
  if (!out.length) return gear ? gearText(text) : text;
  out.push(...plain(text.slice(last)));
  return out;
}
// Prvi YouTube video spomenut u tekstu prikaže se ispod objave (učitava se tek na klik).
function textVideo(text, title) {
  for (const m of String(text || "").matchAll(URL_RE)) {
    try { const id = ytId(m[0].replace(/[.,;:!?)\]}"'»“”]+$/, "")); if (id) return videoBox(id, title); } catch {}
  }
  return null;
}
const fill = (el, items, emptyEl) => el.replaceChildren(...(items.length ? items : [emptyEl]));

/* Postoji li stupac u bazi (novi stupci rade tek kad se pokrene odgovarajući SQL). */
const colCache = {};
const hasColumn = (table, col) => colCache[table + "." + col] ??= sb.from(table).select(col).limit(1).then(({ error }) => !error, () => false);

/* Povezivanje oglasa s ocjenama opreme (stupac oglasi.oprema, SQL 24). */
let gearLinkOK = null;
async function hasGearLink() {
  if (gearLinkOK === null) {
    gearLinkOK = sb.from("oglasi").select("oprema").limit(1).then(({ error }) => !error, () => false);
  }
  return gearLinkOK;
}
// "Moja oprema" (SQL 30): popis opreme koju korisnik koristi ili je nekad imao.
let mojaOK = null;
function hasMojaOprema() {
  if (mojaOK === null) mojaOK = sb.from("moja_oprema").select("id").limit(1).then(({ error }) => !error, () => false);
  return mojaOK;
}
const MO_STATUS = ["Koristim", "Imao sam"];
async function setMojaOprema(opremaId, status, current) {
  if (status === "ukloni") { if (current) await q(sb.from("moja_oprema").delete().eq("oprema", opremaId).eq("korisnik", uid())); return; }
  if (current) await q(sb.from("moja_oprema").update({ status }).eq("oprema", opremaId).eq("korisnik", uid()));
  else await q(sb.from("moja_oprema").insert({ oprema: opremaId, status }));
}
// Dodavanje novog modela u Ocjene opreme (vraća id); ako već postoji isti naziv, vraća taj.
async function addGearModel(naziv, kategorija) {
  naziv = naziv.replace(/\s+/g, " ").trim();
  try {
    const [r] = await q(sb.from("oprema").insert({ naziv, kategorija }).select("id"));
    return r.id;
  } catch (e) {
    if (e?.code !== "23505") throw e;
    const [r] = await q(sb.from("oprema").select("id").ilike("naziv", naziv.replace(/[%_\\]/g, "\\$&")).limit(1));
    if (r) return r.id;
    throw new UserError("Oprema s tim nazivom već postoji.");
  }
}
const rijeci = t => norm(t).replace(/[^0-9a-z]+/g, " ").trim().split(" ").filter(Boolean);
function matchGear(naslov, list) {
  const w = new Set(rijeci(naslov)); let best = null, bn = 0;
  for (const g of list) {
    const r = rijeci(g.naziv);
    if (r.length >= 2 && r.every(x => w.has(x)) && (r.length > bn || (r.length === bn && g.naziv.length > best.naziv.length))) { best = g; bn = r.length; }
  }
  return best;
}
function gearLink(o) {
  const box = h("div", { class: "gear-link-wrap" });
  const run = async () => {
    try {
      if (!(await hasGearLink())) return;
      let id = o.oprema;
      if (id === undefined) { const [r] = await q(sb.from("oglasi").select("oprema").eq("id", o.id).limit(1)); id = r?.oprema; }
      if (!id) return;
      const [g] = await q(sb.from("oprema_pregled").select("id,naziv,broj_ocjena,prosjek").eq("id", id).limit(1));
      if (!g) return;
      box.replaceChildren(h("a", { class: "gear-link", href: "/oprema/" + g.id },
        h("span", { class: "gear-link-score", "aria-hidden": "true" }, g.broj_ocjena ? "★ " + dec(g.prosjek) : "★"),
        h("span", { class: "gear-link-text" }, h("b", {}, g.naziv),
          h("small", {}, g.broj_ocjena ? `Prosječna ocjena korisnika (${plural(g.broj_ocjena, "ocjena", "ocjene", "ocjena")}). Pročitaj iskustva.` : "Još nema ocjena. Imaš ovaj model? Ocijeni ga.")),
        h("span", { class: "gear-link-arrow", "aria-hidden": "true" }, "→")));
    } catch { /* bez poveznice */ }
  };
  // Na popisu se podaci dohvaćaju tek kad se oglas otvori.
  setTimeout(() => {
    const d = box.closest("details");
    if (d && !d.open) d.addEventListener("toggle", run, { once: true }); else run();
  });
  return box;
}

/* Karta mjesta događaja: Google karte (kolačići trećih strana) učitavaju se tek na klik.
   Posjetitelj može odabrati da se karte ubuduće prikazuju odmah; izbor se pamti u ovom pregledniku. */
const MAPS_KEY = "bisstage-karte";
const mapsAuto = () => { try { return localStorage.getItem(MAPS_KEY) === "da"; } catch { return false; } };
const setMapsAuto = on => { try { on ? localStorage.setItem(MAPS_KEY, "da") : localStorage.removeItem(MAPS_KEY); } catch {} };
function eventMap(e) {
  const addr = [e.mjesto, e.grad, e.drzava].filter(Boolean).join(", ");
  const open = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(addr);
  const box = h("div", { class: "map-box" });
  const toggle = h("button", { type: "button", class: "map-auto" });
  const label = () => { toggle.textContent = mapsAuto() ? "Ne prikazuj karte odmah" : ""; toggle.hidden = !mapsAuto(); };
  const show = () => { box.replaceChildren(h("iframe", { class: "map-frame", title: "Karta: " + addr, loading: "lazy", referrerpolicy: "no-referrer-when-downgrade",
    src: "https://www.google.com/maps?q=" + encodeURIComponent(addr) + "&hl=hr&z=15&output=embed" })); label(); };
  const always = h("input", { type: "checkbox", id: "map-always" });
  const cover = () => box.replaceChildren(h("div", { class: "map-cover" },
    h("button", { type: "button", class: "map-show", onclick: () => { if (always.checked) setMapsAuto(true); show(); } },
      h("span", { class: "map-pin", "aria-hidden": "true" }, "📍"), h("b", {}, "Prikaži kartu"), h("small", {}, addr)),
    h("label", { class: "map-always", for: "map-always" }, always, "Ubuduće prikazuj karte odmah"),
    h("small", { class: "map-note" }, "Karta se učitava s Google karata.")));
  toggle.addEventListener("click", () => { setMapsAuto(false); label(); cover(); });
  if (mapsAuto()) show(); else { cover(); label(); }
  return h("section", { class: "map-section" }, h("h2", {}, "Kako doći"), box,
    h("div", { class: "map-links" }, h("a", { class: "map-link", href: open, target: "_blank", rel: "noopener" }, "Otvori u Google kartama ↗"), toggle));
}

function adBody(o) {
  // Na računalu je video mala pločica na kraju galerije; klikom se otvara u punoj veličini. Na mobitelu je odmah velik.
  const vid = o.video ? videoBox(o.video, o.naslov) : null;
  if (vid) vid.classList.add("collapsed");
  const tile = vid ? h("button", { type: "button", class: "thumb-btn video-tile", "aria-label": "Pokreni video", onclick: () => {
    vid.classList.remove("collapsed"); tile.remove();
    vid.querySelector(".video-start")?.click();
    vid.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  } }, h("span", { class: "video-play", "aria-hidden": "true" }, "▶"), h("span", {}, "Video")) : null;
  return [
    o.slike?.length || tile ? h("div", { class: "gallery" }, (o.slike || []).map((p, i) => h("button", { type: "button", class: "thumb-btn", "aria-label": `Otvori fotografiju ${i + 1} od ${o.slike.length}`, onclick: () => openGallery(o.slike, i, o.naslov) },
      h("img", { src: imgUrl(p), alt: o.naslov, loading: "lazy" }))), tile) : null,
    vid,
    adState(o) !== "aktivan" ? h("p", { class: "notice-box" }, adState(o) === "prodano" ? "Ovaj je oglas označen kao prodan." : "Ovaj je oglas istekao i više se ne prikazuje na popisu.") : null,
    h("p", {}, linkText(o.opis)), gearLink(o), h("p", { class: "by" }, "Objavio: ", authorLink(o.autor)), contact(o),
    canEdit(o) && o.istjece && adState(o) === "aktivan" ? h("p", { class: "hint" }, "Oglas ističe " + date(o.istjece) + ".") : null,
    h("div", { class: "actions" },
      ...(adState(o) === "aktivan" ? featureBtns("oglasi", o) : []),
      heartBtn(o),
      ...soldBtns(o),
      canEdit(o) ? h("button", { class: "btn small quiet", type: "button", onclick: () => oglasForm(o) }, "Uredi") : null,
      delBtn(o, async () => { await removeSlike(o.slike); await q(sb.from("oglasi").delete().eq("id", o.id)); }),
      msgBtn(o.autor, "/oglas/" + o.id, o.naslov), shareBtn("/oglas/" + o.id, `${o.naslov} – ${price(o)}`), reportBtn("oglas", o, "/oglas/" + o.id, o.naslov)),
  ];
}
const RAZLOZI = ["Spam ili reklama", "Prijevara ili lažna objava", "Uvredljiv sadržaj", "Nezakonit sadržaj", "Ne pripada ovdje", "Drugo"];
/* Gumb "Podijeli": na mobitelu izbornik sustava (WhatsApp, Viber, Instagram…), na računalu mali izbornik. */
// Backstage (članci, SQL 32): jednostavan i siguran prikaz teksta s oznakama (## naslov, **podebljano**, *kurziv*,
// [poveznica](https://…), - popis, 1. popis, > citat, ![opis](slika)). Sve se gradi kroz h(), bez innerHTML.
const CL_KAT = ["Savjeti", "Intervju", "Oprema", "Scena", "Edukacija", "Vijesti"];
let clanciOK = null;
function hasClanci() {
  if (clanciOK === null) clanciOK = sb.from("clanci").select("id").limit(1).then(({ error }) => !error, () => false);
  return clanciOK;
}
const safeHref = u => /^(https?:\/\/|\/(?!\/)|mailto:)/i.test(u) ? u : null;
function mdInline(text) {
  const out = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0, m;
  const plain = s => { const g = gearText(s); out.push(...[].concat(g)); };
  while ((m = re.exec(text))) {
    if (m.index > last) plain(text.slice(last, m.index));
    if (m[1] != null) out.push(h("strong", {}, mdInline(m[1])));
    else if (m[2] != null) out.push(h("em", {}, mdInline(m[2])));
    else { const href = safeHref(m[4]); out.push(href ? h("a", { href, ...(/^https?:/i.test(href) ? { target: "_blank", rel: "noopener" } : {}) }, m[3]) : m[3]); }
    last = re.lastIndex;
  }
  if (last < text.length) plain(text.slice(last));
  return out;
}
function mdImgSrc(src) {
  if (/^[0-9a-f-]{36}\/clanci\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/i.test(src)) return imgUrl(src);
  return null;
}
function mdBlocks(text) {
  const lines = String(text || "").replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  const lineBreaks = arr => arr.flatMap((l, j) => j ? [h("br"), ...mdInline(l)] : mdInline(l));
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{2,3})\s+(.+)$/))) { out.push(h(m[1].length === 2 ? "h2" : "h3", {}, mdInline(m[2].trim()))); i++; continue; }
    if ((m = l.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
      const src = mdImgSrc(m[2]);
      if (src) out.push(h("figure", {}, h("img", { src, alt: m[1], loading: "lazy" }), m[1] ? h("figcaption", {}, m[1]) : null));
      i++; continue;
    }
    if (/^\s*[-*]\s+/.test(l)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ""));
      out.push(h("ul", {}, items.map(t => h("li", {}, mdInline(t))))); continue;
    }
    if (/^\s*\d+[.)]\s+/.test(l)) {
      const items = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ""));
      out.push(h("ol", {}, items.map(t => h("li", {}, mdInline(t))))); continue;
    }
    if (/^>\s?/.test(l)) {
      const q2 = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q2.push(lines[i++].replace(/^>\s?/, ""));
      out.push(h("blockquote", {}, h("p", {}, lineBreaks(q2)))); continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|\s*[-*]\s|\s*\d+[.)]\s|>|!\[)/.test(lines[i])) para.push(lines[i++]);
    if (!para.length) para.push(lines[i++]);
    out.push(h("p", {}, lineBreaks(para)));
  }
  return out;
}
const mdPlain = t => String(t || "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*#>]/g, "").replace(/\s+/g, " ").trim();
const clDate = c => new Date(c.objavljeno_at || c.created_at).toLocaleDateString("hr-HR", { day: "numeric", month: "long", year: "numeric" });
const clCard = c => h("a", { class: "cl-card", href: "/clanak/" + c.id },
  c.slika ? h("img", { src: imgUrl(c.slika), alt: "", loading: "lazy" }) : h("span", { class: "cl-ph", "aria-hidden": "true" }, "♪"),
  h("span", { class: "cl-body" }, h("span", { class: "cl-kat" }, c.kategorija, !c.objavljeno ? h("span", { class: "tag" }, "Skica") : null),
    h("strong", {}, c.naslov), c.sazetak ? h("span", { class: "cl-saz" }, c.sazetak) : null,
    h("span", { class: "meta" }, h("span", {}, clDate(c)))));
async function uploadClImg(clanakId, file) {
  const path = `${uid()}/clanci/${clanakId}/${crypto.randomUUID()}.jpg`;
  await putImage(path, file);
  return path;
}

// Privatne poruke (SQL 31)
let porukeOK = null, porukeIma = null, unreadMsgs = 0;
function hasPoruke() {
  if (porukeOK === null) porukeOK = sb.from("razgovori").select("id").limit(1).then(({ error }) => (porukeIma = !error), () => (porukeIma = false));
  return porukeOK;
}
function msgBtn(userId, url, naziv) {
  if (!userId || (me && userId === me.id)) return null;
  const b = h("button", { class: "btn small", type: "button", hidden: true, onclick: () => sendMsgForm(userId, url, naziv) }, "✉ Pošalji poruku");
  hasPoruke().then(ok => { b.hidden = !ok; });
  return b;
}
function sendMsgForm(userId, url, naziv) {
  if (needLogin()) return;
  openForm({ title: "Poruka za " + nameOf(userId), submit: "Pošalji", done: "Poruka je poslana",
    fields: [{ name: "tekst", label: naziv ? `U vezi s: ${naziv}` : "Poruka", type: "textarea", max: 2000, required: true,
      hint: "Poruku vidi samo primatelj. Nikad ne plaćaj unaprijed nepoznatim osobama i ne šalji podatke kartice." }],
    save: async v => {
      const id = await q(sb.rpc("posalji_poruku", { p_primatelj: userId, p_tekst: v.tekst, p_url: url || null, p_naziv: naziv || null }));
      go("/razgovor/" + id);
    } });
}
async function updateMsgCount() {
  const el = $("msgs");
  if (!session || !(await hasPoruke())) { if (el) el.hidden = true; return; }
  try { const { data, error } = await sb.rpc("broj_neprocitanih"); if (error) return; unreadMsgs = data || 0; } catch { return; } // čitanje ne briše predmemoriju upita
  renderMsgs();
}
function renderMsgs() {
  let el = $("msgs");
  if (!el) {
    el = h("a", { class: "msgs", id: "msgs", href: "/poruke", hidden: true });
    $("account").before(el);
  }
  el.hidden = !session;
  el.setAttribute("aria-label", unreadMsgs ? `Poruke, nepročitano: ${unreadMsgs}` : "Poruke");
  el.title = "Poruke";
  el.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  if (unreadMsgs) el.append(h("span", { class: "badge" }, unreadMsgs > 99 ? "99+" : String(unreadMsgs)));
  renderBottomNav();
}
// Izbornik s ponudom što se može objaviti (gumb "+ Objavi" i dobrodošlica novom korisniku).
let pendingAction = null; // npr. "tema": forum nakon učitavanja otvori obrazac za novu temu
const OBJAVI = {
  oglas: ["🎸", "Oglas", "Prodaj ili kupi instrument i opremu", () => { go("/oglasi"); oglasForm(); }],
  glazbenik: ["🎤", "Profil glazbenika ili benda", "Predstavi se da te nađu za svirke i suradnje", () => { go("/glazbenici"); izvodacForm(); }],
  oprema: ["🎛️", "Moja oprema", "Pokaži na čemu sviraš i ocijeni opremu", () => go("/moja-oprema")],
  posao: ["🤝", "Posao ili svirka", "Tražiš zamjenu, glazbenika ili profesora", () => { go("/poslovi"); posaoForm(); }],
  dogadaj: ["📅", "Događaj", "Koncert, natjecanje, radionica ili jam session", () => { go("/dogadaji"); eventForm(); }],
  tema: ["💬", "Tema na forumu", "Pitaj zajednicu ili pokreni raspravu", () => { pendingAction = "tema"; go("/forum"); }],
  prostor: ["🏠", "Prostor ili usluga", "Studio, probaonica, servis ili glazbena škola", () => { go("/prostori"); mjestoForm(); }],
  koncerti: ["🎟️", "Pogledaj koncerte i natjecanja", "Što se događa ovaj tjedan u tvojoj blizini", () => go("/dogadaji")],
};
function choiceSheet({ title, intro, keys, close = "Zatvori", note }) {
  const dlg = $("dlg");
  if (dlg.open) dlg.close();
  const run = fn => () => {
    dlg.close();
    if (!session && fn !== OBJAVI.koncerti[3]) { needLogin(); return; }
    fn();
  };
  const sheetForm = h("form", { method: "dialog", class: "sheet", tabindex: "-1" },
    h("h2", {}, title),
    intro ? h("p", { class: "sheet-intro" }, intro) : null,
    h("div", { class: "sheet-list" }, keys.map(k => {
      const [ico, naslov, opis, fn] = OBJAVI[k];
      return h("button", { type: "button", class: "sheet-item", onclick: run(fn) },
        h("span", { class: "sheet-ico", "aria-hidden": "true" }, ico), h("span", {}, h("b", {}, naslov), h("small", {}, opis)));
    })),
    note ? h("p", { class: "hint" }, note) : null,
    h("div", { class: "actions" }, h("button", { class: "btn quiet", value: "x" }, close)));
  dlg.replaceChildren(sheetForm);
  dlg.classList.add("as-sheet");
  dlg.addEventListener("close", () => dlg.classList.remove("as-sheet"), { once: true });
  dlg.showModal();
  sheetForm.focus({ preventScroll: true }); // bez istaknutog prvog izbora
}
const objaviMenu = () => choiceSheet({ title: "Što želiš objaviti?", keys: ["oglas", "glazbenik", "oprema", "posao", "dogadaj", "tema", "prostor"],
  intro: session ? null : "Objava je besplatna. Za objavu se prvo prijavi ili napravi račun." });

// Dobrodošlica: novom korisniku (račun mlađi od 7 dana) jednom ponudimo prve korake.
function welcome() {
  if (!session || !me || $("dlg").open) return;
  const key = "bisstage-dobrodoslica-" + me.id;
  try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch { return; }
  if (!(Date.now() - Date.parse(session.user?.created_at || 0) < 7 * 864e5)) return;
  choiceSheet({ title: `Pozdrav, ${me.ime}! 🎶`, intro: "Dobrodošlica na BisStage. Što želiš prvo napraviti?",
    keys: ["glazbenik", "oglas", "oprema", "koncerti", "tema"], close: "Samo ću razgledati",
    note: matchMedia("(max-width: 760px)").matches ? "Sve ovo kasnije nađeš pod gumbom ＋ dolje na sredini." : "Sve ovo kasnije nađeš u rubrikama gornjeg izbornika." });
}

// Donja traka na mobitelu: Oglasnik · Događaji · + Objavi · Poruke (ili Glazbenici) · Profil
const BN_SVG = {
  oglasi: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  dogadaji: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  glazbenici: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .6 3.2 2.4 3.5 5.2"/>',
  poruke: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.2 4-6.5 8-6.5s7.2 2.3 8 6.5"/>',
};
const bnIco = k => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BN_SVG[k]}</svg>`;
function renderBottomNav() {
  let bar = $("bnav");
  if (!bar) { bar = h("nav", { class: "bnav", id: "bnav", "aria-label": "Brzi izbornik" }); document.body.append(bar); document.body.classList.add("has-bnav"); }
  const item = (href, k, label, badge) => {
    const a = h("a", { href, "data-k": k }); a.innerHTML = bnIco(k); a.append(h("span", {}, label));
    if (badge) a.append(h("span", { class: "badge" }, badge > 99 ? "99+" : String(badge)));
    return a;
  };
  const plus = h("button", { type: "button", class: "bn-plus", onclick: objaviMenu, "aria-haspopup": "dialog" },
    h("span", { class: "bn-circle", "aria-hidden": "true" }), h("span", {}, "Objavi"));
  plus.firstChild.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  const msgsOn = session && porukeIma !== false;
  bar.replaceChildren(item("/oglasi", "oglasi", "Oglasnik"), item("/dogadaji", "dogadaji", "Događaji"), plus,
    msgsOn ? item("/poruke", "poruke", "Poruke", unreadMsgs) : item("/glazbenici", "glazbenici", "Glazbenici"),
    session ? item(reportCount ? "/prijave" : "/racun", "profil", "Profil", reportCount) : item("/prijava", "profil", "Prijava"));
  markBottomNav();
}
function markBottomNav() {
  const bar = $("bnav"); if (!bar) return;
  const p = location.pathname, sec = document.documentElement.dataset.sec;
  const k = /^\/(poruke|razgovor)/.test(p) ? "poruke" : sec === "account" ? "profil" : sec;
  bar.querySelectorAll("a").forEach(a => a.dataset.k === k ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
}
function shareBtn(path, naslov) {
  const url = new URL(path, location.origin).href, text = naslov + " – BisStage";
  const wrap = h("span", { class: "share" });
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); toast("Poveznica je kopirana"); }
    catch { prompt("Kopiraj poveznicu:", url); }
  };
  let menu = null;
  const close = () => { menu?.remove(); menu = null; document.removeEventListener("click", outside, true); };
  const outside = e => { if (!wrap.contains(e.target)) close(); };
  const btn = h("button", { class: "btn small quiet", type: "button", "aria-haspopup": "true", onclick: async () => {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ title: text, url }); } catch { /* odustao */ }
      return;
    }
    if (menu) return close();
    const a = (label, href) => h("a", { href, target: "_blank", rel: "noopener", onclick: close }, label);
    menu = h("div", { class: "share-menu", role: "menu" },
      a("WhatsApp", "https://wa.me/?text=" + encodeURIComponent(text + " " + url)),
      a("Viber", "viber://forward?text=" + encodeURIComponent(text + " " + url)),
      a("Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url)),
      h("button", { type: "button", onclick: () => { close(); copy(); } }, "Kopiraj poveznicu"));
    wrap.append(menu);
    setTimeout(() => document.addEventListener("click", outside, true));
  } }, svgIcon('<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/>'), "Podijeli");
  wrap.prepend(btn);
  return wrap;
}

function reportBtn(vrsta, item, poveznica, naslov) {
  if (me && item.autor === me.id) return null;
  return h("button", { class: "btn small quiet report", type: "button", onclick: () => {
    if (needLogin()) return;
    openForm({ title: "Prijavi objavu", submit: "Pošalji prijavu", done: "Hvala, prijava je poslana",
      fields: [{ name: "razlog", label: "Razlog", options: RAZLOZI, placeholder: "Odaberi", required: true },
        { name: "napomena", label: "Napomena (nije obavezno)", type: "textarea", max: 500, hint: "Što nije u redu s ovom objavom?" }],
      save: async v => {
        try { await q(sb.from("prijave").insert({ vrsta, objekt: item.id, poveznica: poveznica.replace(/^\/([a-z]+)\//, "#$1-"), naslov: String(naslov || "Objava").slice(0, 200), razlog: v.razlog, napomena: v.napomena || null })); }
        catch (e) { if (e?.code === "23505") throw new UserError("Ovu si objavu već prijavio. Administrator će je pregledati."); throw e; }
      } });
  } }, "Prijavi");
}

function openGallery(paths, start, title) {
  const dlg = $("dlg");
  let i = start, x0 = null;
  const img = h("img", { class: "lb-img", alt: title });
  const count = h("span", { class: "lb-count" });
  const show = () => { img.src = imgUrl(paths[i]); count.textContent = `${i + 1} / ${paths.length}`; };
  const go = d => { i = (i + d + paths.length) % paths.length; show(); };
  const many = paths.length > 1;
  const stage = h("div", { class: "lb-stage",
    ontouchstart: e => { x0 = e.touches[0].clientX; },
    ontouchend: e => { if (x0 == null || !many) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); x0 = null; } },
    img,
    many ? h("button", { class: "lb-nav lb-prev", type: "button", "aria-label": "Prethodna fotografija", onclick: () => go(-1) }, "‹") : null,
    many ? h("button", { class: "lb-nav lb-next", type: "button", "aria-label": "Sljedeća fotografija", onclick: () => go(1) }, "›") : null);
  const bar = h("div", { class: "lb-bar" }, h("span", { class: "lb-title" }, title), many ? count : null,
    h("button", { class: "lb-close", type: "button", "aria-label": "Zatvori", onclick: () => dlg.close() }, "×"));
  const onKey = e => { if (!many) return; if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); };
  dlg.replaceChildren(bar, stage);
  dlg.classList.add("lightbox");
  dlg.addEventListener("keydown", onKey);
  dlg.addEventListener("close", () => { dlg.classList.remove("lightbox"); dlg.removeEventListener("keydown", onKey); }, { once: true });
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); }, { once: true });
  show();
  dlg.showModal();
}

/* Pozadinska animacija zaglavlja: zvučni valovi i note koje se lagano dižu. */
function bandFx(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, hgt = 0, dpr = 1, raf = 0, t0 = performance.now();
  const notes = Array.from({ length: 9 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: 0.6 + Math.random() * 0.8, v: 0.012 + Math.random() * 0.018, ph: Math.random() * 6.28, g: i % 3 === 0 ? "♫" : "♪" }));
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; hgt = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(hgt * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const draw = now => {
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, w, hgt);
    // valovi u gornjem dijelu, iza naslova
    const lines = 7, top = hgt * 0.08, span = hgt * 0.42;
    for (let i = 0; i < lines; i++) {
      const base = top + span * (i / (lines - 1));
      const amp = 6 + 10 * Math.sin(i * 0.9 + t * 0.35) ** 2;
      const k = 0.006 + i * 0.0007, sp = 0.6 + i * 0.12;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const env = 0.35 + 0.65 * (x / w);
        const y = base + Math.sin(x * k - t * sp + i) * amp * env + Math.sin(x * k * 2.3 + t * 0.4) * amp * 0.25 * env;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = `rgba(255,255,255,${0.06 + 0.05 * (i % 3)})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    // note koje se dižu s desne strane
    ctx.fillStyle = "rgba(255,200,61,0.28)";
    for (const n of notes) {
      const y = ((n.y - t * n.v) % 1 + 1) % 1;
      const x = 0.45 + n.x * 0.55 + Math.sin(t * 0.6 + n.ph) * 0.015;
      ctx.globalAlpha = Math.sin(y * Math.PI);
      ctx.font = `${Math.round(16 * n.s + 10)}px serif`;
      ctx.fillText(n.g, x * w, y * hgt * 0.45 + hgt * 0.08);
    }
    ctx.globalAlpha = 1;
  };
  const loop = now => {
    if (!canvas.isConnected) return;
    if (!document.hidden) draw(now);
    raf = requestAnimationFrame(loop);
  };
  size();
  if (typeof ResizeObserver === "function") new ResizeObserver(() => { size(); if (still) draw(t0 + 4000); }).observe(canvas);
  if (still) draw(t0 + 4000); else raf = requestAnimationFrame(loop);
}

/* ---------------- Događaji: pomoćne funkcije ---------------- */
const pad = n => String(n).padStart(2, "0");
const toLocalInput = iso => { if (!iso) return ""; const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const hm = d => `${d.getHours()}:${pad(d.getMinutes())}`;
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
function whenText(e) {
  const a = new Date(e.pocetak), b = e.kraj ? new Date(e.kraj) : null;
  const dl = d => d.toLocaleDateString("hr-HR", { weekday: "long", day: "numeric", month: "numeric", year: "numeric" });
  if (e.cijeli_dan) return !b || sameDay(a, b) ? dl(a) : `${a.toLocaleDateString("hr-HR")} – ${b.toLocaleDateString("hr-HR")}`;
  if (!b) return `${dl(a)} u ${hm(a)}`;
  if (sameDay(a, b)) return `${dl(a)}, ${hm(a)} – ${hm(b)}`;
  return `${a.toLocaleDateString("hr-HR")} ${hm(a)} – ${b.toLocaleDateString("hr-HR")} ${hm(b)}`;
}
function dayLabel(e, today) {
  const a = new Date(e.pocetak);
  if (a < today) return "U tijeku";
  const diff = Math.round((dayStart(a) - today) / 864e5);
  if (diff === 0) return "Danas";
  if (diff === 1) return "Sutra";
  const t = a.toLocaleDateString("hr-HR", { weekday: "long", day: "numeric", month: "long" });
  return t[0].toUpperCase() + t.slice(1);
}
const dateTile = e => { const a = new Date(e.pocetak); return h("span", { class: "date-tile", "aria-hidden": "true" }, h("b", {}, a.getDate()), h("small", {}, MJ[a.getMonth()])); };
const eventRow = e => h("a", { class: "row event", href: "/dogadaj/" + e.id }, dateTile(e), h("h3", {}, e.naziv),
  h("div", { class: "value" }, e.ulaz || ""),
  h("div", { class: "meta" }, h("span", { class: "tag" }, e.vrsta), e.cijeli_dan ? null : h("span", {}, hm(new Date(e.pocetak))), h("span", {}, e.mjesto), locSpan(e)));
const drzavaLok = d => ({ "Hrvatska": "u Hrvatskoj", "Slovenija": "u Sloveniji", "Bosna i Hercegovina": "u Bosni i Hercegovini", "Srbija": "u Srbiji", "Crna Gora": "u Crnoj Gori", "Sjeverna Makedonija": "u Sjevernoj Makedoniji" })[d] || "u " + d;
// Mali okvir za posjetitelje koji su došli izravno na jedan događaj (npr. s Googlea): što još ima na BisStageu.
const discover = () => h("section", { class: "discover" },
  h("h2", {}, "Glazbenik si? Na BisStageu još možeš:"),
  h("div", { class: "discover-grid" },
    h("a", { class: "discover-card", href: "/glazbenici" }, h("span", { class: "discover-ico", "aria-hidden": "true" }, "🎸"), h("b", {}, "Dodati svoj profil ili profil benda"), h("small", {}, "Nađi bend, zamjenu ili svirku")),
    h("a", { class: "discover-card", href: "/oglasi" }, h("span", { class: "discover-ico", "aria-hidden": "true" }, "🏷️"), h("b", {}, "Prodati ili kupiti opremu"), h("small", {}, "Oglas je besplatan, do 7 slika")),
    h("a", { class: "discover-card", href: "/ocjene" }, h("span", { class: "discover-ico", "aria-hidden": "true" }, "⭐"), h("b", {}, "Pročitati ocjene opreme"), h("small", {}, "Iskustva prije kupnje")),
    h("a", { class: "discover-card", href: "/forum" }, h("span", { class: "discover-ico", "aria-hidden": "true" }, "💬"), h("b", {}, "Pitati na forumu"), h("small", {}, "Savjeti o opremi i svirkama"))));
const upcoming = () => {
  const today = dayStart(new Date()).toISOString(), now = new Date().toISOString();
  return sb.from("dogadaji").select("*").or(`pocetak.gte.${today},kraj.gte.${now}`).order("pocetak");
};
// Je li to isti događaj? Isti dan, isti grad i slični nazivi ("Napalm Death" = "Napalm Death sa gostima").
const EV_STOP = new Set(["koncert", "koncerti", "live", "uzivo", "u", "na", "i", "and", "sa", "s", "gostima", "gosti", "the", "tour", "turneja", "show", "nastup", "feat", "ft", "vs", "x", "vecer", "noc", "klub", "klubu", "party", "festival", "2026", "2027", "2028"]);
const evWords = t => [...new Set(rijeci(t).filter(w => w.length > 1 && !EV_STOP.has(w)))];
const evDay = t => { const d = new Date(t); return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); };
function sameEvent(a, b) {
  if (evDay(a.pocetak) !== evDay(b.pocetak)) return false;
  if (a.grad && b.grad && norm(a.grad).trim() !== norm(b.grad).trim()) return false;
  const x = evWords(a.naziv), y = evWords(b.naziv);
  if (!x.length || !y.length) return norm(a.naziv).trim() === norm(b.naziv).trim();
  const Y = new Set(y), inter = x.filter(w => Y.has(w)).length;
  return inter / Math.min(x.length, y.length) >= 0.6;
}

function calLinks(e) {
  const a = new Date(e.pocetak), b = e.kraj ? new Date(e.kraj) : new Date(a.getTime() + 2 * 36e5);
  const z = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const where = [e.mjesto, e.grad, e.drzava].filter(Boolean).join(", ");
  const url = location.origin + "/dogadaj/" + e.id;
  const g = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: e.naziv, dates: `${z(a)}/${z(b)}`, location: where, details: url });
  const icsEsc = t => String(t).replace(/\\/g, "\\\\").replace(/[,;]/g, m => "\\" + m).replace(/\r?\n/g, "\\n");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BisStage//HR", "BEGIN:VEVENT", `UID:${e.id}@bisstage.com`, `DTSTAMP:${z(new Date())}`,
    `DTSTART:${z(a)}`, `DTEND:${z(b)}`, `SUMMARY:${icsEsc(e.naziv)}`, `LOCATION:${icsEsc(where)}`, `URL:${url}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const icsHref = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  return [h("a", { class: "btn small quiet", href: g, target: "_blank", rel: "noopener" }, "Dodaj u Google kalendar"),
    h("a", { class: "btn small quiet", href: icsHref, download: "bisstage-dogadaj.ics" }, "Preuzmi za kalendar (.ics)")];
}
function calForm(existing) {
  openForm({
    title: existing ? "Uredi kalendar" : "Dodaj kalendar", submit: existing ? "Spremi" : "Dodaj kalendar", done: existing ? "Spremljeno" : "Kalendar je dodan. Klikni Uvezi sada.",
    values: existing || { drzava: "Hrvatska", vrsta: "Koncert" },
    fields: [
      { name: "naziv", label: "Organizator", required: true, max: 120, min_len: 2, hint: "Prikazuje se uz svaki događaj, npr. Klub Boogaloo" },
      { name: "url", label: "Javna adresa kalendara (iCal, .ics)", type: "url", required: true, max: 500,
        hint: "Google kalendar: Postavke kalendara → Integriraj kalendar → Javna adresa u iCal formatu. Kalendar mora biti javan." },
      { name: "vrsta", label: "Vrsta događaja", options: EVENT_TYPES, required: true, hint: "Festivali, jam sessioni i radionice prepoznaju se i po nazivu." },
      { name: "mjesto", label: "Mjesto održavanja", required: true, max: 120, hint: "Mjesto, grad i država koriste se kad ih adresa događaja u kalendaru ne otkriva." },
      [{ name: "grad", label: "Grad", required: true, max: 60 }, { name: "drzava", label: "Država", options: COUNTRIES, required: true }],
      { name: "poveznica", label: "Web stranica organizatora (nije obavezno)", type: "url", max: 300 }],
    save: async v => {
      let url = String(v.url || "").trim().replace(/^webcal:\/\//i, "https://");
      if (!/^https:\/\/[^\s<>"]+$/.test(url)) throw new UserError("Adresa kalendara mora počinjati s https://");
      let link = v.poveznica || null;
      if (link && !/^https?:\/\//i.test(link)) link = "https://" + link;
      if (link && !/^https?:\/\/[^\s<>"]+$/.test(link)) throw new UserError("Poveznica nije ispravna.");
      const row = { naziv: v.naziv, url, vrsta: v.vrsta, mjesto: v.mjesto, grad: v.grad, drzava: v.drzava, poveznica: link };
      if (existing) await q(sb.from("kalendari").update(row).eq("id", existing.id));
      else await q(sb.from("kalendari").insert(row));
    },
  });
}
/* Automatski BisStage plakat za događaje bez fotografije (1200 × 630, kao pregled pri dijeljenju). */
const POSTER_BOJE = { "Koncert": "#2a2fd6", "Festival": "#c2410c", "Tečaj ili radionica": "#0f766e", "Jam session": "#6d28d9",
  "Audicija ili natjecanje": "#be185d", "Sajam opreme": "#166534", "Ostalo": "#15173c" };
function autoPoster(e) {
  const img = h("img", { alt: "Plakat: " + e.naziv, width: 1200, height: 630 });
  drawPoster(e).then(c => { img.src = c.toDataURL("image/jpeg", 0.9); }).catch(() => img.remove());
  return img;
}
async function drawPoster(e) {
  try { await Promise.all(["800 90px 'Bricolage Grotesque'", "600 40px 'Instrument Sans'", "700 26px 'JetBrains Mono'"].map(f => document.fonts.load(f))); } catch {}
  const W = 1200, H = 630, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.fillStyle = POSTER_BOJE[e.vrsta] || "#2a2fd6"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#ffc83d"; x.beginPath(); x.arc(1110, 40, 230, 0, Math.PI * 2); x.fill();
  x.fillStyle = "rgba(255,255,255,.14)"; x.beginPath(); x.arc(990, 330, 34, 0, Math.PI * 2); x.fill();
  x.textBaseline = "alphabetic";
  x.fillStyle = "#ffffff"; x.font = "800 34px 'Bricolage Grotesque', Arial, sans-serif"; x.fillText("BisStage", 72, 92);
  x.fillStyle = "#ffc83d"; x.font = "700 24px 'JetBrains Mono', monospace"; x.fillText(String(e.vrsta || "Događaj").toUpperCase(), 72, 142);
  // naziv: najviše 3 retka, slova se smanjuju dok ne stane
  const maxW = 820, words = String(e.naziv || "").split(/\s+/).filter(Boolean);
  let size = 96, lines = [];
  for (; size >= 44; size -= 4) {
    x.font = `800 ${size}px 'Bricolage Grotesque', Arial, sans-serif`;
    lines = []; let line = "";
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (x.measureText(t).width <= maxW || !line) line = t; else { lines.push(line); line = w; }
    }
    if (line) lines.push(line);
    if (lines.length <= 3 && lines.every(l => x.measureText(l).width <= maxW)) break;
  }
  if (lines.length > 3) { lines = lines.slice(0, 3); lines[2] = lines[2].replace(/\s*\S*$/, "") + "…"; }
  x.fillStyle = "#ffffff";
  const lh = size * 1.02, top = 160 + (3 - lines.length) * lh * 0.35;
  lines.forEach((l, i) => x.fillText(l, 72, top + lh * (i + 1)));
  // datum i mjesto
  const a = new Date(e.pocetak);
  let kad = a.toLocaleDateString("hr-HR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  kad = kad[0].toUpperCase() + kad.slice(1) + (e.cijeli_dan ? "" : ` · ${hm(a)}`);
  const gdje = [...new Set([e.mjesto, e.grad].filter(Boolean))].join(", ");
  const fit = (t, font, w) => { x.font = font; if (x.measureText(t).width <= w) return t; while (t && x.measureText(t + "…").width > w) t = t.slice(0, -1); return t + "…"; };
  x.fillStyle = "#ffc83d"; x.fillText(fit(kad, "600 40px 'Instrument Sans', Arial, sans-serif", W - 144), 72, 528);
  x.fillStyle = "#ffffff"; x.fillText(fit(gdje, "400 32px 'Instrument Sans', Arial, sans-serif", W - 400), 72, 576);
  x.fillStyle = "rgba(255,255,255,.75)"; x.font = "700 22px 'JetBrains Mono', monospace"; x.textAlign = "right"; x.fillText("bisstage.com", W - 72, 576);
  return c;
}
/* Uvoz više događaja odjednom: CSV (odvojeno točka-zarezom ili zarezom), prvi red su nazivi stupaca. */
const UVOZ_STUPCI = ["naziv", "vrsta", "datum", "vrijeme", "mjesto", "grad", "drzava", "poveznica", "organizator", "ulaz", "opis"];
function parseCsv(text) {
  text = String(text || "").replace(/^﻿/, "").trim();
  const first = text.split(/\r?\n/)[0] || "";
  const sep = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ";" : ",";
  const rows = []; let row = [], cell = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') inQ = false; else cell += ch; continue; }
    if (ch === '"' && cell === "") inQ = true;
    else if (ch === sep) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  row.push(cell); rows.push(row);
  return rows.filter(r => r.some(c => c.trim()));
}
function uvozRedovi(text) {
  const rows = parseCsv(text);
  if (!rows.length) return [];
  const norm = t => t.trim().toLowerCase().replace(/ž/g, "z").replace(/[čć]/g, "c").replace(/š/g, "s").replace(/đ/g, "d");
  let head = rows[0].map(norm), body = rows.slice(1);
  if (!head.includes("naziv")) { head = UVOZ_STUPCI; body = rows; } // bez reda s nazivima: zadani redoslijed
  const drzave = Object.fromEntries(COUNTRIES.map(c => [norm(c), c]).concat([["bih", "Bosna i Hercegovina"], ["croatia", "Hrvatska"], ["slovenia", "Slovenija"], ["serbia", "Srbija"], ["montenegro", "Crna Gora"], ["north macedonia", "Sjeverna Makedonija"], ["makedonija", "Sjeverna Makedonija"]]));
  const vrste = Object.fromEntries(EVENT_TYPES.map(v => [norm(v), v]));
  return body.map(r => {
    const o = {}; head.forEach((k, i) => { o[k] = (r[i] || "").trim(); });
    const greske = [];
    let d = o.datum, m;
    if ((m = d.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) d = [m[1], m[2], m[3]];
    else if ((m = d.match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})\.?$/))) d = [m[3], m[2], m[1]];
    else { d = null; greske.push("datum nije u obliku 2027-03-06 ili 6. 3. 2027."); }
    let t = (o.vrijeme || "").replace(".", ":"), bezVremena = !t;
    if (t && !/^\d{1,2}:\d{2}$/.test(t)) { greske.push("vrijeme nije u obliku 20:00"); t = ""; }
    const start = d ? new Date(+d[0], +d[1] - 1, +d[2], ...(t || "20:00").split(":").map(Number)) : null;
    if (start && isNaN(start)) greske.push("nepostojeći datum");
    else if (start && start < new Date()) greske.push("datum je prošao");
    const drzava = drzave[norm(o.drzava || "Hrvatska")];
    if (!drzava) greske.push("država nije iz regije");
    const vrsta = vrste[norm(o.vrsta || "Koncert")] || "Koncert";
    let link = o.poveznica || null;
    if (link && !/^https?:\/\//i.test(link)) link = "https://" + link;
    if (link && (!/^https?:\/\/[^\s<>"]+$/.test(link) || link.length > 300)) { greske.push("poveznica nije ispravna"); link = null; }
    if ((o.naziv || "").length < 3) greske.push("nema naziva");
    if (!o.mjesto) greske.push("nema mjesta");
    if (!o.grad) greske.push("nema grada");
    let opis = (o.opis || "").slice(0, 3000) || `${vrsta}: ${o.naziv}, ${[o.mjesto, o.grad].filter(Boolean).join(", ")}.`;
    if (bezVremena) opis += " Točno vrijeme provjeri kod organizatora.";
    return { greske, row: { naziv: (o.naziv || "").slice(0, 120), vrsta, pocetak: start && !isNaN(start) ? start.toISOString() : null, kraj: null,
      mjesto: (o.mjesto || "").slice(0, 120), grad: (o.grad || "").slice(0, 60), drzava, ulaz: (o.ulaz || "").slice(0, 80) || null, poveznica: link,
      opis, izvor: (o.organizator || "").slice(0, 120) || null } };
  });
}
function eventForm(existing) {
  if (needLogin()) return;
  openForm({
    title: existing ? "Uredi događaj" : "Novi događaj", submit: existing ? "Spremi promjene" : "Objavi događaj", done: existing ? "Spremljeno" : "Objavljeno",
    values: existing ? { ...existing, pocetak: toLocalInput(existing.pocetak), kraj: toLocalInput(existing.kraj) } : {},
    fields: [
      { name: "naziv", label: "Naziv događaja", required: true, max: 120, min_len: 3 },
      { name: "vrsta", label: "Vrsta", options: EVENT_TYPES, placeholder: "Odaberi", required: true },
      [{ name: "pocetak", label: "Početak", type: "datetime-local", required: true }, { name: "kraj", label: "Završetak (nije obavezno)", type: "datetime-local" }],
      { name: "izvor", label: "Organizator (nije obavezno)", max: 120, hint: "npr. Koncertna dvorana Vatroslava Lisinskog. Ako ostaviš prazno, uz događaj piše samo tko ga je objavio." },
      { name: "mjesto", label: "Mjesto održavanja", required: true, max: 120, hint: "npr. Dom kulture, klub Boogaloo, Trg bana Jelačića" },
      [{ name: "grad", label: "Grad", required: true, max: 60 }, { name: "drzava", label: "Država", options: COUNTRIES, required: true }],
      { name: "ulaz", label: "Ulaz (nije obavezno)", max: 60, hint: "npr. Besplatno, 10 €, pretprodaja 8 €" },
      { name: "poveznica", label: "Poveznica za ulaznice ili više informacija (nije obavezno)", type: "url", max: 300 },
      { name: "opis", label: "Opis", type: "textarea", required: true },
      { name: "plakat", label: "Plakat ili fotografija (nije obavezno)", type: "file", multiple: false, hint: existing?.plakat && !existing.plakat_auto ? "Ako odabereš novu, zamijenit će postojeću." : "Bez fotografije stranica sama napravi BisStage plakat. Dodaj samo sliku za koju imaš pravo objave." },
      ...(existing?.plakat && !existing.plakat_auto ? [{ name: "slika", label: "Postojeća fotografija", options: [["zadrzi", "Zadrži"], ["auto", "Ukloni i koristi BisStage plakat"]] }] : [])],
    save: async (v, files) => {
      const start = new Date(v.pocetak), end = v.kraj ? new Date(v.kraj) : null;
      if (isNaN(start)) throw new UserError("Upiši datum i vrijeme početka.");
      if (end && end < start) throw new UserError("Završetak ne može biti prije početka.");
      if (!existing && start < new Date(Date.now() - 864e5)) throw new UserError("Početak je u prošlosti. Provjeri datum.");
      let link = v.poveznica || null;
      if (link && !/^https?:\/\//i.test(link)) link = "https://" + link;
      if (link && !/^https?:\/\/[^\s<>"]+$/.test(link)) throw new UserError("Poveznica nije ispravna.");
      const id = existing?.id || crypto.randomUUID();
      const row = { naziv: v.naziv, vrsta: v.vrsta, pocetak: start.toISOString(), kraj: end ? end.toISOString() : null, mjesto: v.mjesto, grad: v.grad, drzava: v.drzava,
        ulaz: v.ulaz || null, poveznica: link, opis: v.opis, izvor: (v.izvor || "").trim() || null };
      let old = null;
      const mine = (existing?.autor || uid()) === uid(); // slika se sprema u mapu autora
      if (files[0]) {
        const blob = await shrink(files[0]);
        row.plakat = `${uid()}/dogadaji/${id}/${crypto.randomUUID()}.jpg`;
        await q(sb.storage.from("slike").upload(row.plakat, blob, { contentType: "image/jpeg", upsert: false }));
        row.plakat_auto = false;
        old = existing?.plakat;
      } else if (mine && (!existing?.plakat || existing.plakat_auto || v.slika === "auto")) {
        // automatski plakat: novi događaj, događaj bez slike ili promijenjeni podaci
        const canvas = await drawPoster({ ...existing, ...row });
        const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", 0.9));
        if (blob) {
          row.plakat = `${uid()}/dogadaji/${id}/${crypto.randomUUID()}.jpg`;
          await q(sb.storage.from("slike").upload(row.plakat, blob, { contentType: "image/jpeg", upsert: false }));
          row.plakat_auto = true;
          old = existing?.plakat;
        }
      }
      if (existing) await q(sb.from("dogadaji").update(row).eq("id", id));
      else await q(sb.from("dogadaji").insert({ id, ...row }));
      if (old) await removeSlike([old]);
    },
  });
}

function jobBody(o) {
  return [h("p", {}, linkText(o.opis)), h("p", { class: "by" }, "Objavio: ", authorLink(o.autor)), contact(o), h("div", { class: "actions" },
    ...featureBtns("poslovi", o),
    canEdit(o) ? h("button", { class: "btn small quiet", type: "button", onclick: () => posaoForm(o) }, "Uredi") : null,
    delBtn(o, () => q(sb.from("poslovi").delete().eq("id", o.id))),
    msgBtn(o.autor, "/posao/" + o.id, o.naslov), shareBtn("/posao/" + o.id, o.naslov), reportBtn("posao", o, "/posao/" + o.id, o.naslov))];
}

/* ------------------------------------------------------------------ */
/* Stranice                                                            */
/* ------------------------------------------------------------------ */
/* Patch kablovi na pedalboardu početne: utikači na vrhu pedala, kabel u blagom luku između susjeda u istom redu,
   a kad su sve pedale u jednom redu i ulazni (gitara) te izlazni (pojačalo) kabel preko ruba daske. */
const CABLE_DEFS = `<defs><linearGradient id="pb-met" x1="0" x2="1"><stop offset="0" stop-color="#7d818a"/><stop offset=".45" stop-color="#e3e5ea"/><stop offset="1" stop-color="#8a8e97"/></linearGradient>
  <linearGradient id="pb-plg" x1="0" x2="1"><stop offset="0" stop-color="#26282e"/><stop offset=".5" stop-color="#3b3e46"/><stop offset="1" stop-color="#1c1d22"/></linearGradient></defs>`;
const cablePlug = (x, y) => `<rect x="${x - 4}" y="${y - 5}" width="8" height="6" rx="1" fill="url(#pb-met)"/><rect x="${x - 6.5}" y="${y - 19}" width="13" height="15" rx="3" fill="url(#pb-plg)" stroke="#0c0d10" stroke-width="1"/><rect x="${x - 4.5}" y="${y - 17}" width="2" height="11" rx="1" fill="rgba(255,255,255,.12)"/>`;
const cableWire = d => `<path class="sh" d="${d}" transform="translate(1.5 2.5)"/><path class="cb" d="${d}"/><path class="hl" d="${d}" transform="translate(-1 -1)"/>`;
function drawCables(board) {
  const svg = board.querySelector(".cables");
  const draw = () => {
    if (!board.isConnected) { board._ro?.disconnect(); return; }
    const box = board.getBoundingClientRect();
    if (!box.width) return;
    const ps = [...board.querySelectorAll(".pedal")].map(el => { const r = el.getBoundingClientRect(); return { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top }; });
    const inset = box.width < 560 ? 14 : 20;
    let wires = "", plugs = "";
    ps.forEach((p, i) => {
      const n = ps[i + 1];
      if (n && Math.abs(n.t - p.t) < 4) {
        const ax = p.r - inset, bx = n.l + inset, y = p.t - 19, lift = 22;
        wires += cableWire(`M${ax} ${y} C ${ax} ${y - lift}, ${bx} ${y - lift}, ${bx} ${y}`);
        plugs += cablePlug(ax, p.t) + cablePlug(bx, n.t);
      }
    });
    const f = ps[0], z = ps[ps.length - 1];
    if (f && z && f !== z && Math.abs(f.t - z.t) < 4) {
      const ix = f.l + inset, ox = z.r - inset, y = f.t - 19;
      wires += cableWire(`M${ix} ${y} C ${ix} ${y - 20}, ${ix - 30} ${y - 22}, -10 ${y - 22}`) + cableWire(`M${ox} ${y} C ${ox} ${y - 20}, ${ox + 30} ${y - 22}, ${box.width + 10} ${y - 22}`);
      plugs += cablePlug(ix, f.t) + cablePlug(ox, z.t);
    }
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.innerHTML = CABLE_DEFS + wires + plugs;
  };
  draw();
  if (!board._ro && typeof ResizeObserver === "function") { board._ro = new ResizeObserver(draw); board._ro.observe(board); }
  document.fonts?.ready.then(draw);
}

let redraw = () => {};

const views = {
  async pocetna(_, alive) {
    // Početna kao pedalboard: svaki dio stranice je jedna pedala, ispod su popisi s bojom svojeg dijela.
    const q0 = h("input", { id: "hero-q", type: "search", placeholder: "Pretraži oglase: Fender, pianino, Split…", autocomplete: "off" });
    const PEDALS = [
      ["oglasi", "Oglasnik", "Instrumenti, pojačala i oprema iz ruke u ruku.", "oglasi", [["kupi", 40], ["prodaj", 70]]],
      ["poslovi", "Burza poslova", "Svirke, bendovi, zamjene i poduka.", "poslovi", [["svirke", -30], ["poduka", -60]]],
      ["glazbenici", "Glazbenici", "Glazbenici i bendovi iz regije.", "izvodaci", [["bendovi", -30], ["solo", 50]]],
      ["forum", "Forum", "Pitanja i savjeti među glazbenicima.", "teme", [["pitaj", -20], ["odgovori", 60]]],
      ["ocjene", "Ocjene opreme", "Iskustva glazbenika prije kupnje.", "oprema", [["zvuk", -50], ["izrada", -20], ["vrijednost", 30]]],
      ["dogadaji", "Događaji", "Koncerti, festivali i radionice.", "dogadaji", [["koncerti", -40], ["festivali", 20]]],
    ];
    const cnt = {}, led = {};
    const pedals = h("div", { class: "pedals" }, PEDALS.map(([href, naziv, opis, key, knobs]) => h("a", { class: "pedal", href: "/" + href },
      h("span", { class: "knobs", "aria-hidden": "true" }, knobs.map(([l, a]) => h("span", {}, h("i", { class: "knob", vars: { "--a": a + "deg" } }), l))),
      h("h2", {}, naziv), h("p", {}, opis), cnt[key] = h("span", { class: "count" }, "…"),
      h("span", { class: "foot", "aria-hidden": "true" }, led[key] = h("i", { class: "led" }), h("i", { class: "sw" })))));
    const cables = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    cables.setAttribute("class", "cables"); cables.setAttribute("aria-hidden", "true");
    const tapes = h("div", { class: "tapes" });
    const board = h("section", { class: "board", "aria-label": "Dijelovi stranice" }, pedals, cables, tapes);
    $("hero").replaceChildren(h("div", { class: "pb" },
      h("section", { class: "wrap pb-intro" },
        h("div", {}, h("span", { class: "pb-tag" }, "Zajednica glazbenika regije"), h("h1", {}, "Sviraš?", h("br"), "Ovo je tvoja pozornica.")),
        h("div", {},
          h("p", { class: "pb-lead" }, "Kupi i prodaj opremu, nađi svirku, pitaj kolege i saznaj gdje se svira. Besplatno, za Hrvatsku i cijelu regiju."),
          h("form", { class: "pb-search", role: "search", onsubmit: e => { e.preventDefault(); filters.oglasi.q = q0.value.trim(); go("/oglasi"); } },
            h("label", { for: "hero-q", class: "sr-only" }, "Pretraži oglase"), q0, h("button", { type: "submit" }, "Traži")),
          h("div", { class: "pb-acts" },
            h("button", { class: "pb-btn", type: "button", onclick: () => { if (!needLogin()) oglasForm(); } }, "Objavi oglas"),
            h("a", { class: "pb-btn line", href: "/oglasi" }, "Pregledaj oglase")))),
      h("div", { class: "wrap" }, board)));
    drawCables(board);

    const sec = (cls, title, href, label, body) => h("section", { class: "pb-sec " + cls }, h("h2", {}, title, h("a", { href: "/" + href }, label)), body);
    const ul = () => h("ul", { class: "pb-list" }, h("li", {}, loading()));
    const [a, t, g, j, e] = [ul(), ul(), ul(), h("div", {}, loading()), h("div", {}, loading())];
    const featList = h("div", { class: "feat-grid" });
    const featSec = h("section", { class: "feat-sec pb-sec", hidden: true }, h("h2", {}, "Istaknuti oglasi", h("a", { href: "/oglasi" }, "Svi oglasi")), featList);
    const clList = h("div", { class: "cl-grid cl-home" });
    const clSec = h("section", { class: "pb-sec cl-sec", hidden: true }, h("h2", {}, "Iz Backstagea", h("a", { href: "/backstage" }, "Svi članci")), clList);
    hasClanci().then(ok => ok && q(sb.from("clanci").select("id,naslov,sazetak,kategorija,slika,objavljeno,objavljeno_at,created_at").eq("objavljeno", true).order("objavljeno_at", { ascending: false }).limit(3)))
      .then(rows => { if (rows?.length && alive()) { clList.replaceChildren(...rows.map(clCard)); clSec.hidden = false; } }).catch(() => {});
    $("main").replaceChildren(h("div", { class: "pb pb-lists" },
      featSec, clSec,
      h("div", { class: "pb-grid2" }, sec("", "Novi oglasi", "oglasi", "Svi oglasi", a), sec("k-r", "Uskoro", "dogadaji", "Svi događaji", e)),
      h("div", { class: "pb-grid3" }, sec("k-b", "Na forumu", "forum", "Sve teme", t), sec("k-g", "Najbolje ocijenjeno", "ocjene", "Sve ocjene", g), sec("k-o", "Novi poslovi", "poslovi", "Svi poslovi", j))));

    const newest = (tbl, cols, n = 3) => q((tbl === "oglasi" ? activeAds(sb.from(tbl).select(cols)) : sb.from(tbl).select(cols)).order("created_at", { ascending: false }).limit(n));
    const count = tbl => (tbl === "oglasi" ? activeAds(sb.from(tbl).select("id", { count: "exact", head: true })) : sb.from(tbl).select("id", { count: "exact", head: true })).then(r => r.count ?? "–");
    const [og, po, te, ft, op, cOg, cPo, cTe, cOp, cIz, ev] = await Promise.all([
      newest("oglasi", OGLAS_JAVNO), newest("poslovi", POSAO_JAVNO), newest("teme_pregled", "*"),
      q(activeAds(sb.from("oglasi").select(OGLAS_JAVNO)).gt("istaknut_do", new Date().toISOString()).order("istaknut_od", { ascending: false }).limit(4)),
      q(sb.from("oprema_pregled").select("*").gt("broj_ocjena", 0).order("prosjek", { ascending: false }).limit(2)),
      count("oglasi"), count("poslovi"), count("teme"), count("oprema"), count("izvodaci").catch(() => "–"),
      upcoming().limit(5).then(r => r.data || []).catch(() => []),
    ]);
    await loadNames([...og, ...po, ...te, ...ft].map(x => x.autor));
    if (!alive()) return;

    // brojevi na pedalama; LED svijetli kad u dijelu ima sadržaja
    const forms = { oglasi: ["oglas", "oglasa", "oglasa"], poslovi: ["posao", "posla", "poslova"], teme: ["tema", "teme", "tema"], oprema: ["model", "modela", "modela"], izvodaci: ["profil", "profila", "profila"] };
    [["oglasi", cOg], ["poslovi", cPo], ["teme", cTe], ["oprema", cOp], ["izvodaci", cIz]].forEach(([k, n]) => {
      cnt[k].textContent = typeof n === "number" ? plural(n, ...forms[k]) : "–"; led[k].classList.toggle("on", n > 0); });
    cnt.dogadaji.textContent = ev.length ? (ev.length >= 4 ? "4+ nadolazeća" : plural(ev.length, "nadolazeći", "nadolazeća", "nadolazećih")) : "Uskoro novi";
    led.dogadaji.classList.toggle("on", ev.length > 0);

    // trake na dasci: sljedeći događaj i najnoviji oglas
    const tape = (href, label, text) => h("a", { href }, h("span", {}, label), h("b", {}, text));
    const e0 = ev[0], o0 = og[0];
    tapes.replaceChildren(...[
      e0 ? tape("/dogadaj/" + e0.id, "Sljedeći događaj", [e0.naziv, new Date(e0.pocetak).toLocaleDateString("hr-HR", { day: "numeric", month: "numeric" }) + (e0.cijeli_dan ? "" : " u " + hm(new Date(e0.pocetak))), e0.grad].filter(Boolean).join(", ")) : null,
      o0 ? tape("/oglas/" + o0.id, "Najnoviji oglas", [o0.naslov, price(o0), o0.grad].filter(Boolean).join(", ")) : null].filter(Boolean));
    drawCables(board);

    featSec.hidden = !ft.length;
    featList.replaceChildren(...ft.map(o => h("a", { class: "feat-card", href: "/oglas/" + o.id },
      o.slike?.length ? h("img", { src: imgUrl(o.slike[0]), alt: "", loading: "lazy" }) : h("span", { class: "feat-ph", "aria-hidden": "true" }, "♪"),
      h("span", { class: "tag feat" }, "Istaknuto"), h("strong", {}, o.naslov), h("span", { class: "value" }, price(o)), h("span", { class: "meta" }, place(o)))));

    const pic = (path, size) => path ? thumbImg(path, { class: "pb-thumb", alt: "", width: size, height: size, loading: "lazy" }) : h("span", { class: "pb-thumb ph", "aria-hidden": "true" }, "♪");
    const li = el => h("li", {}, el);
    const empty = (title, text, href, label) => h("div", { class: "pb-empty" }, h("b", {}, title), h("p", {}, text),
      typeof href === "function" ? h("button", { class: "pb-btn", type: "button", onclick: href }, label) : h("a", { class: "pb-btn", href }, label));

    fill(a, og.map(o => li(h("a", { class: "pb-ad", href: "/oglas/" + o.id }, h("span", { class: "price" }, price(o)), pic(o.slike?.[0], 56),
      h("span", { class: "ttl" }, h("b", {}, o.naslov), o.video ? h("span", { class: "vid" }, "▶ Video") : null, featTag(o),
        h("span", { class: "meta" }, [o.kategorija, o.stanje, place(o)].filter(Boolean).join(", "))),
      h("span", { class: "who" }, nameOf(o.autor), h("br"), date(o.created_at))))),
      li(empty("Još nema oglasa", "Prodaješ gitaru, pojačalo ili pedalu? Objavi prvi oglas u Oglasniku.", () => { if (!needLogin()) oglasForm(); }, "Objavi oglas")));

    // događaji grupirani po danu: veliki broj dana, a desno svirke tog dana
    const today = dayStart(new Date()), groups = [];
    ev.forEach(x => { const d = dayStart(new Date(Math.max(new Date(x.pocetak), today))), last = groups[groups.length - 1];
      if (last && +last.d === +d) last.ev.push(x); else groups.push({ d, ev: [x] }); });
    e.replaceChildren(...(groups.length ? groups.map(({ d, ev: xs }) => h("div", { class: "pb-day" },
      h("div", { class: "dnum" }, String(d.getDate()), h("small", {}, MJ[d.getMonth()]), h("span", {}, +d === +today ? "danas" : d.toLocaleDateString("hr-HR", { weekday: "long" }))),
      h("ul", { class: "pb-list" }, xs.map(x => li(h("a", { class: "pb-ev", href: "/dogadaj/" + x.id },
        h("time", {}, new Date(x.pocetak) < today ? "traje" : x.cijeli_dan ? "cijeli dan" : hm(new Date(x.pocetak))),
        h("span", {}, h("b", {}, x.naziv), h("span", {}, [x.mjesto, place(x)].filter(Boolean).join(", ")),
          h("em", {}, x.vrsta || "", x.ulaz ? h("i", {}, x.ulaz) : null)))))))) :
      [empty("Nema najavljenih događaja", "Znaš za koncert, festival ili radionicu? Dodaj ga u Događaje.", "/dogadaji", "Događaji")]));

    fill(t, te.map(x => li(h("a", { class: "pb-q", href: "/tema/" + x.id },
      h("span", { class: "n" }, String(x.broj_odgovora ?? 0), h("small", {}, "odg.")), h("b", {}, x.naslov),
      h("span", {}, topicPath(x)), h("span", {}, nameOf(x.autor) + ", " + date(x.created_at))))),
      li(empty("Još nema tema", "Imaš pitanje o opremi ili svirci? Otvori prvu temu na Forumu.", "/forum", "Na forum")));

    const sq = v => h("span", { class: "bars" }, Array.from({ length: 5 }, (_, i) => h("i", { class: i < Math.round(Number(v) || 0) ? "on" : "" })), h("u", {}, v ? dec(v) : "–"));
    fill(g, op.map(x => li(h("a", { class: "pb-gear", href: "/oprema/" + x.id }, pic(x.slika, 48),
      h("span", { class: "sc" }, x.broj_ocjena ? dec(x.prosjek) : "–", h("small", {}, plural(x.broj_ocjena || 0, "ocjena", "ocjene", "ocjena"))),
      h("span", {}, h("b", {}, x.naziv), h("span", { class: "cat" }, x.kategorija || ""),
        h("span", { class: "subs" }, CRIT.map(([k, l]) => h("span", {}, l, sq(x.broj_ocjena ? x[k] : null)))))))),
      li(empty("Još nema ocjena", "Svirao si na nečemu dobrom ili lošem? Ocijeni opremu.", "/ocjene", "Ocjene opreme")));

    j.replaceChildren(...(po.length ? [h("ul", { class: "pb-list" }, po.map(x => li(h("a", { class: "pb-job", href: "/posao/" + x.id },
      h("b", {}, x.naslov), h("span", { class: "val" }, x.honorar || "Po dogovoru"),
      h("span", { class: "meta" }, [x.vrsta, place(x), x.rok ? "rok " + day(x.rok) : ""].filter(Boolean).join(", "))))))]
      : [empty("Još nema poslova", "Traži se basist za vikend, zamjena za bubnjara ili profesor klavira? Objavi prvi posao na Burzi poslova.", () => { if (!needLogin()) posaoForm(); }, "Objavi posao")]));
  },

  async dogadaji(_, alive) {
    const st = filters.dogadaji, list = h("div", { class: "stack" }, loading()), chips = h("div", { class: "chips" });
    const sh = secHead({ title: "Događaji", lead: "Koncerti, festivali, tečajevi, jam sessioni i audicije u Hrvatskoj i regiji.", id: "q-dogadaji", st,
      ph: "Pretraži događaje: jazz, Rijeka…", list, sel: ".row.event", forms: ["nadolazeći", "nadolazeća", "nadolazećih"], listTitle: "Nadolazeći događaji",
      actions: [h("button", { class: "btn", type: "button", onclick: () => eventForm() }, "Dodaj događaj"), me?.admin ? h("a", { class: "btn quiet", href: "/kalendari" }, "Kalendari") : null] });
    $("main").replaceChildren(sh.intro,
      h("div", { class: "tools" }, pick("v-dogadaji", "Vrsta", st, "vrsta", EVENT_TYPES), pick("d-dogadaji", "Država", st, "drzava", COUNTRIES)),
      chips, sh.listHead, list);
    const rows = await q(upcoming().limit(LIMIT));
    if (!alive()) return;
    redraw = () => {
      const today = dayStart(new Date());
      const shown = rows.filter(e => (!st.vrsta || e.vrsta === st.vrsta) && (!st.drzava || e.drzava === st.drzava) && hit(st.q, e.naziv, e.opis, e.grad, e.mjesto));
      // brze vrste: samo one koje trenutno imaju događaja
      const types = EVENT_TYPES.filter(t => t === st.vrsta || rows.some(e => e.vrsta === t));
      chips.replaceChildren(...(types.length > 1 ? ["", ...types] : []).map(t => h("button", { class: "chip", type: "button", "aria-pressed": String((st.vrsta || "") === t),
        onclick: () => { st.vrsta = t; const sel = $("v-dogadaji"); if (sel) sel.value = t; redraw(); } }, t || "Sve")));
      const groups = new Map();
      shown.forEach(e => { const k = dayLabel(e, today); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); });
      const dnum = (k, e) => { const a = new Date(Math.max(new Date(e.pocetak), today)), soon = ["U tijeku", "Danas", "Sutra"].includes(k);
        return h("div", { class: "dnum" + (soon ? " soon" : ""), "aria-hidden": "true" }, String(a.getDate()), h("small", {}, MJ[a.getMonth()]),
          h("span", {}, soon ? k : a.toLocaleDateString("hr-HR", { weekday: "long" }))); };
      fill(list, [...groups].map(([k, es]) => h("section", { class: "day-group" }, dnum(k, es[0]), h("h2", { class: "sr-only" }, k), h("div", { class: "rows" }, es.map(eventRow)))),
        rows.length ? emptyBox("Nema takvih događaja", "Promijeni pretragu ili filtre.") : emptyBox("Još nema najavljenih događaja", "Organiziraš koncert, tečaj ili jam session? Dodaj ga."));
    };
    redraw();
  },

  async dogadaj(id, alive) {
    $("main").replaceChildren(h("a", { class: "back", href: "/dogadaji" }, "Natrag na događaje"), loading());
    const [e] = await q(sb.from("dogadaji").select("*").eq("id", id).limit(1));
    if (e) await loadNames([e.autor]);
    if (!alive()) return;
    if (!e) { $("main").replaceChildren(h("a", { class: "back", href: "/dogadaji" }, "Natrag na događaje"), emptyBox("Ovaj događaj više ne postoji", "Pogledaj ostale događaje.")); return; }
    setTitle(e.naziv);
    const endOf = e.kraj ? new Date(e.kraj) : new Date(dayStart(new Date(e.pocetak)).getTime() + 864e5);
    const past = endOf < new Date();
    const more = h("section", { class: "stack more-events" });
    $("main").replaceChildren(h("a", { class: "back", href: "/dogadaji" }, "Natrag na događaje"),
      h("div", { class: "event-page" },
        e.plakat ? h("button", { type: "button", class: "thumb-btn poster", "aria-label": "Povećaj plakat", onclick: () => openGallery([e.plakat], 0, e.naziv) }, h("img", { src: imgUrl(e.plakat), alt: "Plakat: " + e.naziv }))
          : h("div", { class: "poster" }, autoPoster(e)),
        h("div", { class: "stack" },
          h("div", { class: "head-row" }, h("div", {}, h("span", { class: "tag" }, e.vrsta), h("h1", {}, e.naziv))),
          past ? h("p", { class: "err" }, "Ovaj je događaj završio.") : null,
          h("dl", { class: "facts" },
            h("dt", {}, "Kada"), h("dd", {}, whenText(e)),
            h("dt", {}, "Gdje"), h("dd", {}, [e.mjesto, e.grad, e.drzava].filter(Boolean).join(", ")),
            e.ulaz ? [h("dt", {}, "Ulaz"), h("dd", {}, e.ulaz)] : null,
            e.izvor ? [h("dt", {}, "Organizator"), h("dd", {}, e.izvor)] : null,
            e.kalendar ? null : [h("dt", {}, "Objavio"), h("dd", {}, authorLink(e.autor))]),
          e.kalendar ? h("p", { class: "hint" }, "Događaj je preuzet iz organizatorova javnog kalendara. Provjeri pojedinosti kod organizatora.") : null,
          e.poveznica ? h("div", {}, h("a", { class: "btn", href: e.poveznica, target: "_blank", rel: "noopener nofollow ugc" }, ["Koncert", "Festival"].includes(e.vrsta) ? "Ulaznice i više informacija" : "Više informacija")) : null,
          h("p", { class: "prose" }, linkText(e.opis)),
          eventMap(e),
          past ? null : h("div", { class: "actions" }, ...calLinks(e)),
          h("div", { class: "actions" },
            canEdit(e) ? h("button", { class: "btn small quiet", type: "button", onclick: () => eventForm(e) }, "Uredi") : null,
            delBtn(e, async () => { await removeSlike(e.plakat ? [e.plakat] : []); await q(sb.from("dogadaji").delete().eq("id", e.id)); go("/dogadaji"); }),
            shareBtn("/dogadaj/" + e.id, e.naziv), reportBtn("dogadaj", e, "/dogadaj/" + e.id, e.naziv)))),
      more, discover());
    // Još događaja u istom gradu (ili državi, ako ih u gradu nema dovoljno)
    try {
      const other = list => list.filter(x => x.id !== e.id).slice(0, 4);
      let rel = e.grad ? other(await q(upcoming().eq("grad", e.grad).limit(5))) : [];
      let where = e.grad ? "u gradu " + e.grad : "";
      if (rel.length < 2 && e.drzava) { rel = other(await q(upcoming().eq("drzava", e.drzava).limit(5))); where = drzavaLok(e.drzava); }
      if (!alive() || !rel.length) return;
      more.replaceChildren(h("h2", {}, "Još događaja " + where), h("div", { class: "rows" }, rel.map(eventRow)),
        h("div", {}, h("a", { class: "btn quiet", href: "/dogadaji" }, "Svi događaji")));
    } catch { /* bez preporuka */ }
  },

  async oglasi(_, alive) {
    const st = filters.oglasi, list = h("div", { class: "rows" }, loading());
    const sh = secHead({ title: "Oglasnik", lead: "Instrumenti i oprema, novi i rabljeni. Kupi, prodaj ili zamijeni opremu s glazbenicima iz regije.", id: "q-oglasi", st,
      ph: "Pretraži oglase: Fender, pianino, Split…", list, sel: ".rows > details", forms: ["oglas", "oglasa", "oglasa"], listTitle: "Najnoviji oglasi",
      actions: h("button", { class: "btn", type: "button", onclick: () => oglasForm() }, "Objavi oglas") });
    $("main").replaceChildren(sh.intro,
      h("div", { class: "tools" }, pick("c-oglasi", "Kategorija", st, "cat", CATS), pick("d-oglasi", "Država", st, "drzava", COUNTRIES)),
      sh.listHead, list);
    const cols = session ? OGLAS_JAVNO + ",kontakt" : OGLAS_JAVNO;
    const rows = await withFeatured("oglasi", cols, q(activeAds(sb.from("oglasi").select(cols)).order("created_at", { ascending: false }).limit(LIMIT)));
    await loadNames(rows.map(r => r.autor));
    if (!alive()) return;
    const saveSearch = h("button", { class: "btn small quiet", type: "button", onclick: async e => {
      if (needLogin()) return;
      const b = e.currentTarget; b.disabled = true;
      try {
        await q(sb.from("pretrage").insert({ q: st.q.trim().slice(0, 80), kategorija: st.cat || null, drzava: st.drzava || null }));
        toast("Pretraga je spremljena. Javit ćemo ti e-poštom kad se pojavi novi oglas.");
      } catch (x) { toast(errText(x)); }
      b.disabled = false;
    } }, "🔔 Javi mi kad se pojavi novi oglas za ovu pretragu");
    const saveRow = h("div", { class: "save-search" }, saveSearch);
    list.before(saveRow);
    const drawList = () => fill(list, rows.filter(o => (!st.cat || gearCat(o.kategorija, o.naslov) === st.cat) && (!st.drzava || o.drzava === st.drzava) && hit(st.q, o.naslov, o.opis, o.grad))
      .map(o => expander("o" + o.id, adRow(o), adBody(o))), rows.length ? emptyBox("Nema takvih oglasa", "Promijeni pretragu ili filtre.") : emptyBox("Još nema oglasa", "Objavi prvi oglas."));
    redraw = () => { saveRow.hidden = !(st.q.trim() || st.cat || st.drzava); drawList(); };
    redraw();
  },

  async poslovi(_, alive) {
    const st = filters.poslovi, list = h("div", { class: "rows" }, loading());
    const sh = secHead({ title: "Burza poslova", lead: "Svirke, angažmani, snimanja, poduka i bendovi koji traže člana.", id: "q-poslovi", st,
      ph: "Pretraži poslove: bubnjar, Zagreb…", list, sel: ".rows > details", forms: ["posao", "posla", "poslova"], listTitle: "Najnoviji poslovi",
      actions: h("button", { class: "btn", type: "button", onclick: () => posaoForm() }, "Objavi posao") });
    $("main").replaceChildren(sh.intro,
      h("div", { class: "tools" }, pick("v-poslovi", "Vrsta", st, "vrsta", JOBS), pick("d-poslovi", "Država", st, "drzava", COUNTRIES)),
      sh.listHead, list);
    const cols = session ? POSAO_JAVNO + ",kontakt" : POSAO_JAVNO;
    const rows = await withFeatured("poslovi", cols, q(sb.from("poslovi").select(cols).order("created_at", { ascending: false }).limit(LIMIT)));
    await loadNames(rows.map(r => r.autor));
    if (!alive()) return;
    redraw = () => fill(list, rows.filter(o => (!st.vrsta || o.vrsta === st.vrsta) && (!st.drzava || o.drzava === st.drzava) && hit(st.q, o.naslov, o.opis, o.grad))
      .map(o => expander("p" + o.id, jobRow(o), jobBody(o))), rows.length ? emptyBox("Nema takvih poslova", "Promijeni pretragu ili filtre.") : emptyBox("Još nema poslova", "Objavi prvi posao."));
    redraw();
  },

  async forum(_, alive) {
    const st = filters.forum, list = h("div", { class: "rows" }, loading()), chips = h("div", { class: "chips" }), subs = h("div");
    const newTopic = () => {
      if (needLogin()) return;
      openForm({ title: "Nova tema", submit: "Otvori temu", values: { mjesto: st.kat ? st.kat + "|" + (st.pod && st.pod !== OPCENITO ? st.pod : "") : "" },
        fields: [{ name: "naslov", label: "Naslov", required: true, max: 120, min_len: 3 },
          { name: "mjesto", label: "Kategorija", options: TOPIC_OPTIONS, placeholder: "Odaberi", required: true },
          { name: "tekst", label: "Tekst", type: "textarea", required: true, max: 5000 }],
        save: v => { const [kategorija, pod] = v.mjesto.split("|"); return q(sb.from("teme").insert({ naslov: v.naslov, kategorija, podkategorija: pod || null, tekst: v.tekst })); } });
    };
    if (pendingAction === "tema") { pendingAction = null; setTimeout(newTopic); }
    const sh = secHead({ title: "Forum", lead: "Pitanja, savjeti i razgovori među glazbenicima. Pitaj kolege ili pomozi drugima.", id: "q-forum", st,
      ph: "Pretraži teme: ozvučenje, svadba…", list, sel: ".rows > a", forms: ["tema", "teme", "tema"], listTitle: "Teme",
      actions: h("button", { class: "btn", type: "button", onclick: newTopic }, "Otvori temu") });
    $("main").replaceChildren(sh.intro, chips, subs, sh.listHead, list);
    const allRows = await q(sb.from("teme_pregled").select("*").order("created_at", { ascending: false }).limit(LIMIT));
    await loadNames(allRows.map(r => r.autor));
    const all = st.kat ? allRows.filter(t => t.kategorija === st.kat) : [];
    const rows = !st.kat ? allRows : all.filter(t => !st.pod || (st.pod === OPCENITO ? !t.podkategorija : t.podkategorija === st.pod));
    if (!alive()) return;
    const pick = (kat, pod) => () => { st.kat = kat; st.pod = pod; refresh(); };
    chips.replaceChildren(...["", ...TOPICS].map(k => h("button", { class: "chip", type: "button", "aria-pressed": String((st.kat || "") === k), onclick: pick(k, "") }, k || "Sve teme")));
    if (st.kat) {
      const stat = {};
      for (const t of all) { const k = t.podkategorija || OPCENITO; const x = stat[k] ||= { n: 0, zadnja: null }; x.n++; if (!x.zadnja || t.created_at > x.zadnja) x.zadnja = t.created_at; }
      const item = (pod, label) => {
        const x = pod ? stat[pod] || { n: 0 } : { n: all.length };
        return h("li", {}, h("button", { type: "button", class: "subcat" + (x.n ? "" : " empty"), "aria-pressed": String((st.pod || "") === pod), onclick: pick(st.kat, pod) },
          h("span", { class: "subcat-name" }, label), h("span", { class: "subcat-n" }, plural(x.n, "tema", "teme", "tema")),
          h("span", { class: "subcat-date" }, x.zadnja ? "zadnja " + date(x.zadnja) : "")));
      };
      subs.replaceChildren(h("nav", { class: "subcats", "aria-label": "Podkategorije: " + st.kat }, h("ul", {},
        item("", "Sve u kategoriji " + st.kat), ...PODKAT[st.kat].map(p => item(p, p)), stat[OPCENITO] ? item(OPCENITO, OPCENITO) : null)));
    } else subs.replaceChildren();
    redraw = () => {
      fill(list, rows.filter(t => hit(st.q, t.naslov, t.tekst)).map(threadRow),
        rows.length ? emptyBox("Nema takvih tema", "Promijeni pretragu ili kategoriju, ili otvori novu temu.")
          : emptyBox(st.kat ? "Ovdje još nema tema" : "Još nema tema", "Otvori prvu temu."));
    };
    redraw();
  },

  async tema(id, alive) {
    const box = h("div", { class: "stack" }, loading()), list = h("div", { class: "stack" });
    $("main").replaceChildren(h("a", { class: "back", href: "/forum" }, "Natrag na forum"), box, list);
    const [t] = await q(sb.from("teme").select("*").eq("id", id).limit(1));
    if (!t) { if (alive()) box.replaceChildren(emptyBox("Ova tema više ne postoji", "Vrati se na forum.")); return; }
    const rs = await q(sb.from("odgovori").select("*").eq("tema", id).order("created_at"));
    await Promise.all([loadNames([t.autor, ...rs.map(r => r.autor)]), loadGearMatcher()]);
    if (!alive()) return;
    setTitle(t.naslov);
    const toCat = (kat, pod) => () => { filters.forum.kat = kat; filters.forum.pod = pod; go("/forum"); };
    const move = () => openForm({ title: "Premjesti temu", submit: "Premjesti", done: "Tema je premještena",
      values: { mjesto: t.kategorija + "|" + (t.podkategorija || "") },
      fields: [{ name: "mjesto", label: "Kategorija", options: TOPIC_OPTIONS, required: true }],
      save: async v => { const [k, pd] = v.mjesto.split("|"); await q(sb.rpc("premjesti_temu", { p_id: t.id, p_kategorija: k, p_podkategorija: pd || "" })); } });
    const canMove = session && (t.autor === uid() || me?.admin);
    box.replaceChildren(metaHead(t.naslov, [
        h("span", {}, h("a", { href: "/forum", onclick: e => { e.preventDefault(); toCat(t.kategorija, "")(); } }, t.kategorija),
          t.podkategorija ? [" › ", h("a", { href: "/forum", onclick: e => { e.preventDefault(); toCat(t.kategorija, t.podkategorija)(); } }, t.podkategorija)] : null),
        authorLink(t.autor), h("span", {}, date(t.created_at))]),
      h("article", { class: "post" }, h("p", { class: "prose" }, linkText(t.tekst, true)), textVideo(t.tekst, t.naslov), h("div", { class: "actions" },
        canMove ? h("button", { class: "btn small quiet", type: "button", onclick: move }, "Premjesti") : null,
        delBtn(t, async () => { await removeSlike(rs.flatMap(r => r.slike || [])); await q(sb.from("teme").delete().eq("id", t.id)); go("/forum"); }), shareBtn("/tema/" + t.id, t.naslov), reportBtn("tema", t, "/tema/" + t.id, t.naslov))));
    let form;
    const slikeOK = await hasColumn("odgovori", "slike");
    if (session) {
      const ta = h("textarea", { id: "reply-text", required: true, maxlength: 3000 });
      const err = h("p", { class: "err", role: "alert" });
      const send = h("button", { class: "btn", type: "submit" }, "Odgovori");
      let files = [];
      const previews = h("div", { class: "reply-previews" });
      const showFiles = () => previews.replaceChildren(...files.map((f, i) => {
        const url = URL.createObjectURL(f);
        return h("div", { class: "reply-preview" }, h("img", { src: url, alt: "", onload: () => URL.revokeObjectURL(url) }),
          h("button", { type: "button", class: "reply-preview-x", "aria-label": "Ukloni fotografiju", onclick: () => { files.splice(i, 1); showFiles(); } }, "×"));
      }));
      const pick = h("input", { type: "file", id: "reply-slike", accept: "image/*", multiple: true, class: "sr-only", onchange: e => {
        const all = [...files, ...e.target.files]; e.target.value = "";
        if (all.length > 4) toast("Najviše 4 fotografije po odgovoru");
        files = all.slice(0, 4);
        showFiles();
      } });
      const photoRow = slikeOK ? h("div", { class: "reply-photo-row" }, pick,
        h("label", { class: "btn small quiet", for: "reply-slike" }, "📷 Dodaj fotografije"), h("span", { class: "hint" }, "Najviše 4"), previews) : null;
      form = h("form", { class: "reply", onsubmit: async e => {
        e.preventDefault(); send.disabled = true; err.textContent = "";
        let paths = [];
        try {
          const row = { tema: id, tekst: ta.value.trim() };
          if (files.length) {
            row.id = crypto.randomUUID();
            for (const f of files) {
              const path = `${uid()}/forum/${row.id}/${crypto.randomUUID()}.jpg`;
              await putImage(path, f);
              paths.push(path);
            }
            row.slike = paths;
          }
          await q(sb.from("odgovori").insert(row)); toast("Odgovor je objavljen"); refresh();
        }
        catch (x) { await removeSlike(paths); err.textContent = errText(x); send.disabled = false; }
      } }, h("label", { class: "field", for: "reply-text" }, "Tvoj odgovor", ta), photoRow, err, h("div", {}, send));
    } else {
      form = h("p", {}, h("a", { href: "/prijava", onclick: () => { try { sessionStorage.setItem("povratak", location.pathname); } catch {} } }, "Prijavi se"), " da odgovoriš.");
    }
    list.replaceChildren(h("h2", {}, plural(rs.length, "odgovor", "odgovora", "odgovora")),
      ...rs.map(r => h("article", { class: "post" }, h("div", { class: "meta" }, authorLink(r.autor), h("span", {}, date(r.created_at))), h("p", { class: "prose" }, linkText(r.tekst, true)), textVideo(r.tekst, t.naslov),
        r.slike?.length ? h("div", { class: "reply-photos" }, r.slike.map((p, i) => h("button", { type: "button", class: "reply-photo", "aria-label": `Otvori fotografiju ${i + 1}`, onclick: () => openGallery(r.slike, i, "Fotografija u odgovoru") },
          h("img", { src: imgUrl(p), alt: "", loading: "lazy" })))) : null,
        h("div", { class: "actions" }, delBtn(r, async () => { await removeSlike(r.slike); await q(sb.from("odgovori").delete().eq("id", r.id)); }), reportBtn("odgovor", r, "/tema/" + t.id, "Odgovor u temi: " + t.naslov)))), form);
  },

  async ocjene(_, alive) {
    const st = filters.ocjene, list = h("div", { class: "gear" }, loading());
    const add = () => {
      if (needLogin()) return;
      openForm({ title: "Nova oprema", submit: "Dodaj opremu", done: "Dodano",
        fields: [{ name: "naziv", label: "Proizvođač i model", required: true, max: 90, min_len: 2 }, { name: "kategorija", label: "Kategorija", options: GEAR_CATS, required: true },
          { name: "slika", label: "Fotografija (nije obavezno)", type: "file", multiple: false, hint: "Tvoja fotografija ovog modela. Ne koristi tuđe slike s interneta." }],
        save: async (v, files) => {
          const id = crypto.randomUUID();
          const slika = files[0] ? await uploadGearImg(id, files[0]) : null;
          try { await q(sb.from("oprema").insert({ id, naziv: v.naziv, kategorija: v.kategorija, slika })); }
          catch (e) { await removeSlike(slika ? [slika] : []); throw e; }
        } });
    };
    const sh = secHead({ title: "Ocjene opreme", lead: "Iskustva glazbenika prije kupnje. Svaki model ocjenjuje se od 1 do 5 za zvuk, izradu i vrijednost za novac.", id: "q-ocjene", st,
      ph: "Pretraži opremu: pojačalo, Shure…", list, sel: ".gear-card", forms: ["model", "modela", "modela"], listTitle: "Najbolje ocijenjeno",
      actions: [h("button", { class: "btn", type: "button", onclick: add }, "Dodaj opremu"), me?.admin ? h("a", { class: "btn quiet", href: "/uvoz-opreme" }, "Uvezi popis") : null] });
    $("main").replaceChildren(sh.intro,
      h("div", { class: "tools one" }, pick("k-ocjene", "Kategorija", st, "kat", GEAR_CATS)),
      sh.listHead, list);
    const rows = await q(sb.from("oprema_pregled").select("*").order("broj_ocjena", { ascending: false }).order("prosjek", { ascending: false, nullsFirst: false }).limit(LIMIT));
    if (!alive()) return;
    redraw = () => fill(list, rows.filter(g => (!st.kat || gearCat(g.kategorija, g.naziv) === st.kat) && hit(st.q, g.naziv)).map(gearCard),
      rows.length ? emptyBox("Nema takve opreme", "Promijeni pretragu ili dodaj model.") : emptyBox("Još nema opreme", "Dodaj prvi model."));
    redraw();
  },

  async oprema(id, alive) {
    const box = h("div", { class: "stack" }, loading()), list = h("div", { class: "stack" }), ads = h("div", { class: "stack" });
    const owners0 = h("div");
    $("main").replaceChildren(h("a", { class: "back", href: "/ocjene" }, "Natrag na ocjene"), box, ads, owners0, list);
    const [g] = await q(sb.from("oprema_pregled").select("*").eq("id", id).limit(1));
    if (!g) { if (alive()) box.replaceChildren(emptyBox("Ova oprema više ne postoji", "Vrati se na ocjene.")); return; }
    const [rs, mo] = await Promise.all([
      q(sb.from("recenzije").select("*").eq("oprema", id).order("created_at", { ascending: false })),
      hasMojaOprema().then(ok => ok ? q(sb.from("moja_oprema").select("korisnik,status,created_at").eq("oprema", id).order("created_at")).catch(() => null) : null)]);
    await loadNames([...rs.map(r => r.autor), ...(mo || []).map(m => m.korisnik)]);
    if (!alive()) return;
    const mine = rs.find(r => r.autor === uid());
    const myMo = mo?.find(m => m.korisnik === uid());
    const owners = h("div", { class: "stack" });
    const imam = () => {
      if (needLogin()) return;
      openForm({ title: myMo ? "Moja oprema" : "Dodaj u moju opremu", submit: "Spremi", done: "Moja oprema je spremljena", values: { status: myMo?.status || "Koristim" },
        fields: [{ name: "status", label: g.naziv, options: [["Koristim", "Koristim ga"], ["Imao sam", "Imao sam ga (prodao ili više ne koristim)"], ...(myMo ? [["ukloni", "Ukloni s mog popisa"]] : [])], required: true,
          hint: "Vidi se na tvom javnom profilu." }],
        save: v => setMojaOprema(id, v.status, myMo) });
    };
    if (mo) {
      const using = mo.filter(m => m.status === "Koristim"), had = mo.filter(m => m.status !== "Koristim");
      owners.replaceChildren(h("h2", {}, using.length ? `Tko ovo koristi (${using.length})` : "Tko ovo koristi"),
        using.length ? h("div", { class: "owners" }, using.map(m => authorLink(m.korisnik))) : h("p", { class: "hint" }, "Još nitko nije dodao ovaj model u svoju opremu. ", h("a", { href: "#", onclick: e => { e.preventDefault(); imam(); } }, "Koristiš ga?")),
        had.length ? h("p", { class: "hint" }, "Imali su ga: ", ...had.flatMap((m, i) => [i ? ", " : "", h("a", { href: "/korisnik/" + m.korisnik }, nameOf(m.korisnik))])) : null);
    }
    owners0.replaceWith(owners);
    // Oglasi za ovaj model (ako je pokrenut SQL 24).
    (async () => {
      if (!(await hasGearLink())) return;
      const og = await q(activeAds(sb.from("oglasi").select(OGLAS_JAVNO)).eq("oprema", id).order("created_at", { ascending: false }).limit(20)).catch(() => null);
      if (!og) return;
      await loadNames(og.map(o => o.autor)).catch(() => {});
      if (!alive()) return;
      ads.replaceChildren(h("h2", {}, og.length ? `Oglasi za ovaj model (${og.length})` : "Oglasi za ovaj model"),
        og.length ? h("div", { class: "rows" }, og.map(o => adRow(o, "a", "/oglas/" + o.id)))
          : h("p", { class: "hint" }, "Trenutno nema oglasa za ovaj model. ", h("a", { href: "/oglasi", onclick: e => { e.preventDefault(); if (!needLogin()) oglasForm(); } }, "Prodaješ ga? Objavi oglas.")));
    })();
    const rate = () => {
      if (needLogin()) return;
      const nums = ["1", "2", "3", "4", "5"];
      openForm({ title: mine ? "Promijeni ocjenu" : "Ocijeni opremu", submit: "Spremi ocjenu", done: "Ocjena je spremljena",
        fields: [[{ name: "zvuk", label: "Zvuk", options: nums, placeholder: "Odaberi", required: true }, { name: "izrada", label: "Izrada", options: nums, placeholder: "Odaberi", required: true }],
          { name: "vrijednost", label: "Vrijednost za novac", options: nums, placeholder: "Odaberi", required: true },
          { name: "tekst", label: "Tvoje iskustvo", type: "textarea", required: true },
          ...(mo ? [{ name: "koristim", label: "Moja oprema", type: "checks", options: ["Ovu opremu i dalje koristim"] }] : [])],
        values: { ...(mine || {}), koristim: myMo?.status === "Imao sam" ? [] : ["Ovu opremu i dalje koristim"] },
        save: async v => {
          const row = { zvuk: +v.zvuk, izrada: +v.izrada, vrijednost: +v.vrijednost, tekst: v.tekst };
          await (mine ? q(sb.from("recenzije").update(row).eq("id", mine.id)) : q(sb.from("recenzije").insert({ oprema: id, ...row })));
          if (mo) await setMojaOprema(id, v.koristim?.length ? "Koristim" : "Imao sam", myMo).catch(() => {});
        } });
    };
    setTitle(g.naziv);
    box.replaceChildren(metaHead(g.naziv, [h("span", {}, g.kategorija)], h("div", { class: "actions" }, h("button", { class: "btn", type: "button", onclick: rate }, mine ? "Promijeni ocjenu" : "Ocijeni"),
        mo ? h("button", { class: "btn quiet", type: "button", onclick: imam }, myMo ? (myMo.status === "Koristim" ? "✓ Koristim" : "✓ Imao sam") : "Imam ovo") : null)),
      g.slika ? h("button", { type: "button", class: "thumb-btn gear-hero", "aria-label": "Povećaj fotografiju", onclick: () => openGallery([g.slika], 0, g.naziv) }, h("img", { src: imgUrl(g.slika), alt: g.naziv })) : null,
      h("div", { class: "post" }, scoreBox(g), bars(g), h("div", { class: "actions" },
        canEdit(g) ? h("button", { class: "btn small quiet", type: "button", onclick: () => openForm({ title: g.slika ? "Promijeni fotografiju" : "Dodaj fotografiju", submit: "Spremi fotografiju", done: "Fotografija je spremljena",
          fields: [{ name: "slika", label: "Fotografija", type: "file", multiple: false, hint: "Tvoja fotografija ovog modela. Ne koristi tuđe slike s interneta." }],
          save: async (v, files) => {
            if (!files[0]) throw new UserError("Odaberi fotografiju.");
            const path = await uploadGearImg(g.id, files[0]);
            await q(sb.from("oprema").update({ slika: path }).eq("id", g.id));
            await removeSlike(g.slika ? [g.slika] : []);
          } }) }, g.slika ? "Promijeni fotografiju" : "Dodaj fotografiju") : null,
        canEdit(g) || me?.admin ? h("button", { class: "btn small quiet", type: "button", onclick: () => openForm({ title: "Uredi opremu", submit: "Spremi", done: "Promjene su spremljene",
          values: { naziv: g.naziv, kategorija: GEAR_CATS.includes(g.kategorija) ? g.kategorija : gearCat(g.kategorija, g.naziv) },
          fields: [{ name: "naziv", label: "Naziv (proizvođač i model)", required: true, max: 90, min_len: 2 }, { name: "kategorija", label: "Kategorija", options: GEAR_CATS, required: true }],
          save: async v => {
            const row = { kategorija: v.kategorija }, naziv = v.naziv.replace(/\s+/g, " ").trim();
            if (naziv !== g.naziv) row.naziv = naziv;
            try {
              const r = await q(sb.from("oprema").update(row).eq("id", g.id).select("id"));
              if (!r.length) throw new UserError("Ne možeš mijenjati ovu opremu.");
            } catch (e) { if (e?.code === "23505") throw new UserError("Oprema s tim nazivom već postoji. Pronađi je na popisu."); throw e; }
          } }) }, "Uredi") : null,
        delBtn(g, async () => { await removeSlike(g.slika ? [g.slika] : []); await q(sb.from("oprema").delete().eq("id", g.id)); go("/ocjene"); }), shareBtn("/oprema/" + g.id, g.naziv + " – ocjene"), reportBtn("oprema", g, "/oprema/" + g.id, g.naziv))));
    list.replaceChildren(h("h2", {}, "Iskustva korisnika"),
      ...(rs.length ? rs.map(r => h("article", { class: "post" },
        h("div", { class: "meta" }, authorLink(r.autor), h("span", {}, date(r.created_at)), ...CRIT.map(([k, l]) => h("span", {}, `${l} ${r[k]}/5`))),
        h("p", { class: "prose" }, linkText(r.tekst, true)), h("div", { class: "actions" }, delBtn(r, () => q(sb.from("recenzije").delete().eq("id", r.id))), reportBtn("recenzija", r, "/oprema/" + g.id, "Ocjena za: " + g.naziv)))) : [emptyBox("Još nema ocjena", "Budi prvi koji će ocijeniti ovaj model.")]));
  },

  async oglas(id, alive) {
    $("main").replaceChildren(h("a", { class: "back", href: "/oglasi" }, "Natrag na oglasnik"), loading());
    const [o] = await q(sb.from("oglasi").select(session ? OGLAS_JAVNO + ",kontakt" : OGLAS_JAVNO).eq("id", id).limit(1));
    if (o) await loadNames([o.autor]);
    if (!alive()) return;
    if (o) setTitle(o.naslov);
    $("main").replaceChildren(h("a", { class: "back", href: "/oglasi" }, "Natrag na oglasnik"), !o ? emptyBox("Ovaj oglas više ne postoji", "Možda je prodano. Pogledaj ostale oglase.") :
      h("div", { class: "stack" }, metaHead(o.naslov, [h("span", {}, o.kategorija), h("span", {}, o.stanje), locSpan(o), authorLink(o.autor), ago(o.created_at)], h("div", { class: "value big" }, price(o))),
        h("article", { class: "post" }, adBody(o))));
  },

  async glazbenici(_, alive) {
    const st = filters.glazbenici, list = h("div", { class: "muz-grid" }, loading());
    const add = h("button", { class: "btn", type: "button", onclick: () => izvodacForm() }, "Dodaj svoj profil");
    const sh = secHead({ title: "Glazbenici i bendovi", lead: "Imenik glazbenika, solo izvođača i bendova iz regije. Nađi zamjenu, člana benda, bend za svadbu ili učitelja.", id: "q-muz", st,
      ph: "Pretraži: ime, grad, repertoar…", list, sel: ".muz-card", forms: ["profil", "profila", "profila"], listTitle: "Profili", actions: add });
    $("main").replaceChildren(sh.intro,
      h("div", { class: "tools muz-tools" }, pick("v-muz", "Tko", st, "vrsta", IZV_OPTS),
        multiPick("i-muz", "Instrumenti", st, "instrument", INSTRUMENTI), multiPick("z-muz", "Žanrovi", st, "zanr", ZANROVI),
        multiPick("a-muz", "Dostupan za", st, "dostupno", DOSTUPNO), pick("d-muz", "Država", st, "drzava", COUNTRIES)),
      sh.listHead, list);
    const rows = await q(sb.from("izvodaci").select(IZV_JAVNO).order("updated_at", { ascending: false }).limit(LIMIT));
    if (!alive()) return;
    const any = (sel, have) => !sel.length || sel.some(x => have.includes(x));
    redraw = () => fill(list, rows.filter(o => (!st.vrsta || o.vrsta === st.vrsta) && any(st.instrument, o.instrumenti)
        && any(st.zanr, o.zanrovi) && any(st.dostupno, dostupnoOf(o)) && (!st.drzava || o.drzava === st.drzava)
        && hit(st.q, o.naziv, o.opis, o.grad, o.instrumenti.join(" "), o.zanrovi.join(" "))).map(muzCard),
      rows.length ? emptyBox("Nema takvih profila", "Promijeni pretragu ili filtre.") : emptyBox("Imenik je još prazan", "Budi prvi: dodaj svoj profil ili profil svog benda."));
    redraw();
  },

  async prostori(_, alive) {
    const st = filters.prostori, list = h("div", { class: "muz-grid" }, loading());
    const sh = secHead({ title: "Prostori i usluge", lead: "Prostori za probe, studiji, servisi, trgovine, najam opreme i glazbene škole u regiji.", id: "q-mj", st,
      ph: "Pretraži: naziv, grad, usluga…", list, sel: ".muz-card", forms: ["mjesto", "mjesta", "mjesta"], listTitle: "Mjesta",
      actions: h("button", { class: "btn", type: "button", onclick: () => mjestoForm() }, "Dodaj mjesto") });
    $("main").replaceChildren(sh.intro,
      h("div", { class: "tools muz-tools" }, multiPick("v-mj", "Vrsta", st, "vrsta", MJ_VRSTE), pick("d-mj", "Država", st, "drzava", COUNTRIES)),
      sh.listHead, list);
    const rows = await q(sb.from("mjesta").select("*").order("updated_at", { ascending: false }).limit(LIMIT));
    if (!alive()) return;
    redraw = () => fill(list, rows.filter(o => (!st.vrsta.length || st.vrsta.includes(o.vrsta)) && (!st.drzava || o.drzava === st.drzava)
        && hit(st.q, o.naziv, o.opis, o.grad, o.adresa, o.vrsta)).map(mjCard),
      rows.length ? emptyBox("Nema takvih mjesta", "Promijeni pretragu ili filtre.") : emptyBox("Još nema mjesta", "Dodaj prvi prostor za probe, studio ili servis koji znaš."));
    redraw();
  },

  async prostor(id, alive) {
    const back = h("a", { class: "back", href: "/prostori" }, "Natrag na prostore i usluge");
    $("main").replaceChildren(back, loading());
    const [o] = await q(sb.from("mjesta").select("*").eq("id", id).limit(1));
    if (o) await loadNames([o.autor]);
    if (!alive()) return;
    if (!o) { $("main").replaceChildren(back, emptyBox("Ovo mjesto više ne postoji", "Pogledaj ostala mjesta.")); return; }
    setTitle(o.naziv);
    const fact = (k, v) => v ? [h("dt", {}, k), h("dd", {}, v)] : [];
    const pv = o.poveznica ? h("a", { href: o.poveznica, target: "_blank", rel: "noopener nofollow ugc" }, o.poveznica.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")) : null;
    $("main").replaceChildren(back, h("div", { class: "stack" },
      h("div", {}, h("span", { class: "tag" }, (MJ_ICON[o.vrsta] || "") + " " + o.vrsta), h("h1", { class: "muz-title" }, o.naziv), h("div", { class: "meta" }, h("span", {}, "📍 " + o.adresa + ", " + place(o)))),
      o.slike?.length ? h("div", { class: "gallery" }, o.slike.map((p, i) => h("button", { type: "button", class: "thumb-btn", "aria-label": `Otvori fotografiju ${i + 1} od ${o.slike.length}`, onclick: () => openGallery(o.slike, i, o.naziv) },
        h("img", { src: imgUrl(p), alt: o.naziv, loading: "lazy" })))) : null,
      h("dl", { class: "facts" }, ...fact("Cijena", o.cijena), ...fact("Radno vrijeme", o.radno_vrijeme), ...fact("Kontakt", o.kontakt), ...fact("Web", pv)),
      h("p", { class: "prose" }, linkText(o.opis)),
      eventMap({ mjesto: o.adresa, grad: o.grad, drzava: o.drzava }),
      h("p", { class: "by" }, "Dodao: ", authorLink(o.autor), " · ažurirano " + date(o.updated_at)),
      h("div", { class: "actions" },
        canEdit(o) || me?.admin ? h("button", { class: "btn small quiet", type: "button", onclick: () => mjestoForm(o) }, "Uredi") : null,
        delBtn(o, async () => { await removeSlike(o.slike); await q(sb.from("mjesta").delete().eq("id", o.id)); go("/prostori"); }),
        msgBtn(o.autor, "/prostor/" + o.id, o.naziv), shareBtn("/prostor/" + o.id, o.naziv), reportBtn("mjesto", o, "/prostor/" + o.id, o.naziv))));
  },

  async glazbenik(id, alive) {
    const back = h("a", { class: "back", href: "/glazbenici" }, "Natrag na glazbenike");
    $("main").replaceChildren(back, loading());
    const [o] = await q(sb.from("izvodaci").select(session ? IZV_JAVNO + ",kontakt" : IZV_JAVNO).eq("id", id).limit(1));
    if (o) await loadNames([o.autor]);
    if (!alive()) return;
    if (!o) { $("main").replaceChildren(back, emptyBox("Ovaj profil više ne postoji", "Pogledaj ostale glazbenike.")); return; }
    setTitle(o.naziv);
    const pv = o.poveznica ? h("p", {}, h("a", { href: o.poveznica, target: "_blank", rel: "noopener nofollow ugc" }, "🔗 " + o.poveznica.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))) : null;
    $("main").replaceChildren(back, h("div", { class: "muz-page" },
      h("div", { class: "muz-side" }, o.slika ? h("button", { type: "button", class: "muz-big-btn", "aria-label": "Povećaj fotografiju", onclick: () => openGallery([o.slika], 0, o.naziv) }, muzPhoto(o, "muz-big")) : muzPhoto(o, "muz-big")),
      h("div", { class: "stack" },
        h("div", {}, h("span", { class: "tag" }, IZV_LABEL[o.vrsta] || o.vrsta), h("h1", { class: "muz-title" }, o.naziv), h("div", { class: "meta" }, h("span", {}, "📍 " + place(o)), o.cijena ? h("span", { class: "value" }, o.cijena) : null)),
        chipList("Instrumenti", o.instrumenti), chipList("Žanrovi", o.zanrovi), chipList("Dostupan za", dostupnoOf(o)),
        h("p", { class: "prose" }, linkText(o.opis)), pv,
        o.video ? videoBox(o.video, o.naziv) : null,
        h("p", { class: "by" }, "Profil objavio: ", authorLink(o.autor), " · ažurirano " + date(o.updated_at)),
        contact(o),
        h("div", { class: "actions" },
          canEdit(o) ? h("button", { class: "btn small quiet", type: "button", onclick: () => izvodacForm(o) }, "Uredi") : null,
          delBtn(o, async () => { await removeSlike(o.slika ? [o.slika] : []); await q(sb.from("izvodaci").delete().eq("id", o.id)); go("/glazbenici"); }),
          msgBtn(o.autor, "/glazbenik/" + o.id, o.naziv), shareBtn("/glazbenik/" + o.id, o.naziv), reportBtn("izvodac", o, "/glazbenik/" + o.id, o.naziv)))));
  },

  async posao(id, alive) {
    $("main").replaceChildren(h("a", { class: "back", href: "/poslovi" }, "Natrag na burzu poslova"), loading());
    const [o] = await q(sb.from("poslovi").select(session ? POSAO_JAVNO + ",kontakt" : POSAO_JAVNO).eq("id", id).limit(1));
    if (o) await loadNames([o.autor]);
    if (!alive()) return;
    if (o) setTitle(o.naslov);
    $("main").replaceChildren(h("a", { class: "back", href: "/poslovi" }, "Natrag na burzu poslova"), !o ? emptyBox("Ovaj posao više ne postoji", "Pogledaj ostale poslove.") :
      h("div", { class: "stack" }, metaHead(o.naslov, [h("span", {}, o.vrsta), locSpan(o), o.rok ? h("span", {}, "Rok: " + day(o.rok)) : null, authorLink(o.autor), ago(o.created_at)], h("div", { class: "value big" }, o.honorar || "Po dogovoru")),
        h("article", { class: "post" }, jobBody(o))));
  },

  async prijave(_, alive) {
    if (!me?.admin) { go("/"); return; }
    const st = filters.prijave, list = h("div", { class: "stack" }, loading()), chips = h("div", { class: "chips" });
    $("main").replaceChildren(pageHead("Prijave", "Objave koje su korisnici prijavili. Otvori objavu, izbriši je ako krši pravila i označi prijavu kao riješenu."), chips, list);
    const rows = await q(sb.from("prijave").select("*").order("created_at", { ascending: false }).limit(LIMIT));
    await loadNames(rows.map(r => r.autor));
    if (!alive()) return;
    const solve = (r, val) => async () => { try { await q(sb.from("prijave").update({ rijeseno: val }).eq("id", r.id)); await updateReportCount(); refresh(); } catch (e) { toast(errText(e)); } };
    redraw = () => {
      const open = rows.filter(r => !r.rijeseno).length;
      chips.replaceChildren(...[["otvorene", `Otvorene (${open})`], ["rijesene", `Riješene (${rows.length - open})`]].map(([k, l]) =>
        h("button", { class: "chip", type: "button", "aria-pressed": String(st.tab === k), onclick: () => { st.tab = k; redraw(); } }, l)));
      const shown = rows.filter(r => st.tab === "rijesene" ? r.rijeseno : !r.rijeseno);
      fill(list, shown.map(r => h("article", { class: "post" },
        h("div", { class: "meta" }, h("span", { class: "tag" }, r.vrsta), h("span", {}, r.razlog), h("span", {}, "prijavio: " + nameOf(r.autor)), h("span", {}, date(r.created_at))),
        h("h3", {}, r.naslov),
        r.napomena ? h("p", { class: "prose" }, r.napomena) : null,
        h("div", { class: "actions" }, h("a", { class: "btn small", href: r.poveznica.replace(/^#([a-z]+)-/, "/$1/") }, "Otvori objavu"),
          r.rijeseno ? h("button", { class: "btn small quiet", type: "button", onclick: solve(r, false) }, "Vrati u otvorene")
            : h("button", { class: "btn small quiet", type: "button", onclick: solve(r, true) }, "Označi riješeno")))),
        emptyBox(st.tab === "rijesene" ? "Nema riješenih prijava" : "Nema otvorenih prijava", st.tab === "rijesene" ? "" : "Sve je u redu."));
    };
    redraw();
  },

  async statistika(_, alive) {
    if (!me?.admin) { go("/"); return; }
    const body = h("div", { class: "stack" }, loading());
    $("main").replaceChildren(pageHead("Statistika", "Korisnici i objave na BisStageu. Ovu stranicu vidiš samo ti kao administrator."), body);
    let d;
    try { d = await q(sb.rpc("admin_statistika")); } catch (e) { body.replaceChildren(h("p", { class: "err" }, errText(e))); return; }
    if (!alive()) return;
    const k = d.korisnici, c = d.sadrzaj;
    const tile = (n, label, sub) => h("div", { class: "stat" }, h("b", {}, String(n ?? 0)), h("span", {}, label), sub ? h("small", {}, sub) : null);
    const when = t => t ? new Date(t).toLocaleString("hr-HR", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
    const max = Math.max(1, ...d.po_danima.map(x => x.broj));
    const dayLbl = s => { const [y, m, dd] = s.split("-"); return `${+dd}. ${+m}.`; };
    const rows = [
      ["Oglasi", c.oglasi, `aktivnih: ${c.oglasi.aktivni}`, "/oglasi"],
      ["Poslovi", c.poslovi, "", "/poslovi"],
      ["Teme na forumu", c.teme, "", "/forum"],
      ["Odgovori na forumu", c.odgovori, "", null],
      ["Oprema u ocjenama", c.oprema, "", "/ocjene"],
      ["Ocjene opreme", c.recenzije, "", null],
      ["Događaji", c.dogadaji, `nadolazećih: ${c.dogadaji.nadolazeci}`, "/dogadaji"],
    ];
    body.replaceChildren(
      h("h2", {}, "Korisnici"),
      h("div", { class: "stat-grid" },
        tile(k.ukupno, "registriranih ukupno", k.google ? `od toga ${k.google} preko Googlea` : null),
        tile(k.danas, "novih danas"),
        tile(k.tjedan, "novih u 7 dana"),
        tile(k.mjesec, "novih u 30 dana"),
        tile(k.aktivni_tjedan, "prijavljenih u 7 dana"),
        tile(k.nepotvrdeni, "nisu potvrdili e-mail", k.nepotvrdeni ? "poruka im je možda u neželjenoj pošti" : null)),
      h("h2", {}, "Nove registracije po danima (30 dana)"),
      h("div", { class: "chart-bars", role: "img", "aria-label": "Broj novih registracija po danima" },
        ...d.po_danima.map(x => h("div", { class: "chart-bar", title: `${dayLbl(x.dan)}: ${x.broj}` },
          x.broj ? h("em", {}, String(x.broj)) : null, h("i", { style: `height:${Math.round(x.broj / max * 85)}%` })))),
      h("div", { class: "chart-axis" }, h("span", {}, dayLbl(d.po_danima[0].dan)), h("span", {}, "danas")),
      h("h2", {}, "Objave"),
      h("div", { class: "table-wrap" }, h("table", { class: "stats" },
        h("thead", {}, h("tr", {}, h("th", {}, "Rubrika"), h("th", { class: "num" }, "Ukupno"), h("th", { class: "num" }, "Novih u 7 dana"), h("th", {}, ""))),
        h("tbody", {}, ...rows.map(([n, v, extra, href]) => h("tr", {},
          h("td", {}, href ? h("a", { href }, n) : n), h("td", { class: "num" }, String(v.ukupno)), h("td", { class: "num" }, String(v.tjedan)), h("td", { class: "muted" }, extra))),
          h("tr", {}, h("td", {}, h("a", { href: "/prijave" }, "Prijave neprimjerenih objava")), h("td", { class: "num" }, String(c.prijave.ukupno)), h("td", { class: "num" }, ""), h("td", { class: c.prijave.otvorene ? "err" : "muted" }, `otvorenih: ${c.prijave.otvorene}`))))),
      h("h2", {}, "Zadnje registracije"),
      h("div", { class: "table-wrap" }, h("table", { class: "stats" },
        h("thead", {}, h("tr", {}, h("th", {}, "Korisnik"), h("th", {}, "E-mail"), h("th", {}, "Način"), h("th", {}, "Registriran"), h("th", {}, "Zadnja prijava"), h("th", {}, "Potvrđen"))),
        h("tbody", {}, ...d.novi.map(u => h("tr", {},
          h("td", {}, u.ime ? h("a", { href: "/korisnik/" + u.id }, u.ime) : "—"), h("td", {}, u.email || "—"),
          h("td", {}, u.nacin === "google" ? "Google" : "E-mail"), h("td", {}, when(u.created_at)), h("td", {}, when(u.last_sign_in_at)),
          h("td", { class: u.potvrden ? "" : "muted" }, u.potvrden ? "da" : "čeka potvrdu")))))),
      h("p", { class: "hint" }, "Broj posjeta (i onih koji se nisu registrirali) vidiš u Cloudflareu: Workers & Pages → bisstage → Metrics → Web Analytics."));
  },
  async "uvoz-opreme"(_, alive) {
    if (!me?.admin) { go("/"); return; }
    const norm = t => String(t || "").trim().toLowerCase().replace(/ž/g, "z").replace(/[čć]/g, "c").replace(/š/g, "s").replace(/đ/g, "d").replace(/\s+/g, " ");
    const katOf = Object.fromEntries([...GEAR_CATS, "Gitare", "Gitare i basovi", "Gitarske pedale i pojačala"].map(c => [norm(c), c]));
    const ta = h("textarea", { id: "uvoz-oprema", rows: 12, spellcheck: "false",
      placeholder: "Klavijature;Yamaha P-45\nStudijska oprema;Focusrite Scarlett 2i2 4th Gen\n\nMože i cijela tablica kopirana iz dokumenta (Kategorija, Model, Vrsta)." });
    const zadana = h("select", { id: "uvoz-oprema-kat" }, h("option", { value: "" }, "Nema (svaki red ima kategoriju)"), GEAR_CATS.map(c => h("option", { value: c }, c)));
    const out = h("div", { class: "stack" });
    let rows = [];
    const preview = async () => {
      const lines = ta.value.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      rows = [];
      for (const l of lines) {
        let cells = (l.includes("\t") ? l.split("\t") : l.includes("|") ? l.replace(/^\||\|$/g, "").split("|") : l.split(";")).map(c => c.trim());
        if (cells.every(c => /^:?-{2,}:?$/.test(c) || !c)) continue;              // crta ispod zaglavlja tablice
        if (cells.some(c => norm(c) === "model")) continue;                          // red sa zaglavljem
        let kat = katOf[norm(cells[0])], naziv = kat ? cells[1] : cells[0];
        if (!kat) kat = zadana.value || null;
        naziv = (naziv || "").replace(/\s+/g, " ").trim();
        kat = kat && gearCat(kat, naziv);
        const greske = [];
        if (!kat) greske.push("nepoznata kategorija");
        if (naziv.length < 2 || naziv.length > 90) greske.push("naziv mora imati 2–90 znakova");
        rows.push({ naziv, kat, greske });
      }
      if (!rows.length) { out.replaceChildren(h("p", { class: "err" }, "Zalijepi popis opreme.")); return; }
      const ex = await q(sb.from("oprema").select("naziv").limit(5000));
      const have = new Set(ex.map(e => norm(e.naziv)));
      const seen = new Set();
      rows.forEach(r => { const k = norm(r.naziv); if (have.has(k)) r.vec = "već postoji"; else if (seen.has(k)) r.vec = "dvaput na popisu"; seen.add(k); r.odabran = !r.greske.length && !r.vec; });
      draw();
    };
    const draw = () => {
      const n = rows.filter(r => r.odabran).length;
      const btn = h("button", { class: "btn", type: "button", disabled: !n }, `Dodaj odabrane (${n})`);
      btn.onclick = async () => {
        btn.disabled = true; let gotovo = 0, palo = 0;
        const sel = rows.filter(r => r.odabran);
        for (let i = 0; i < sel.length; i += 25) {           // u paketima od 25
          const part = sel.slice(i, i + 25);
          btn.textContent = `Dodajem ${Math.min(i + 25, sel.length)} / ${sel.length}…`;
          try { await q(sb.from("oprema").insert(part.map(r => ({ naziv: r.naziv, kategorija: r.kat })))); part.forEach(r => { r.odabran = false; r.dodan = true; }); gotovo += part.length; }
          catch (e) { part.forEach(r => { r.odabran = false; r.greske.push(errText(e)); }); palo += part.length; }
        }
        toast(`Dodano: ${gotovo}` + (palo ? `, nije uspjelo: ${palo}` : ""));
        draw();
      };
      out.replaceChildren(
        h("div", { class: "table-wrap" }, h("table", { class: "stats" },
          h("thead", {}, h("tr", {}, h("th", {}, ""), h("th", {}, "Model"), h("th", {}, "Kategorija"), h("th", {}, "Stanje"))),
          h("tbody", {}, ...rows.map(r => {
            const cb = h("input", { type: "checkbox", checked: r.odabran, disabled: !!r.greske.length || r.dodan, "aria-label": "Dodaj " + r.naziv });
            cb.onchange = () => { r.odabran = cb.checked; draw(); };
            return h("tr", {}, h("td", {}, cb), h("td", {}, h("b", {}, r.naziv || "—")), h("td", {}, r.kat || "—"),
              h("td", { class: r.greske.length ? "err" : r.vec ? "muted" : "" }, r.dodan ? "dodano" : r.greske.length ? r.greske.join("; ") : r.vec || "spremno"));
          })))),
        h("div", { class: "actions" }, btn, rows.some(r => r.dodan) ? h("a", { class: "btn quiet", href: "/ocjene" }, "Na Ocjene opreme") : null));
    };
    $("main").replaceChildren(h("a", { class: "back", href: "/ocjene" }, "Natrag na Ocjene opreme"),
      pageHead("Uvoz opreme", "Zalijepi popis modela: u svakom redu kategorija i model, odvojeni točka-zarezom. Može i tablica kopirana iz dokumenta. Fotografije dodaješ poslije, na stranici svakog modela."),
      h("label", { for: "uvoz-oprema" }, "Popis opreme"), ta,
      h("label", { for: "uvoz-oprema-kat" }, "Kategorija za redove bez kategorije"), zadana,
      h("div", { class: "actions" }, h("button", { class: "btn quiet", type: "button", onclick: () => preview().catch(e => toast(errText(e))) }, "Pregledaj")),
      out);
  },
  async backstage(_, alive) {
    $("main").replaceChildren(loading());
    if (!(await hasClanci())) { if (alive()) $("main").replaceChildren(emptyBox("Backstage uskoro", "Prvi članci stižu uskoro.")); return; }
    const rows = await q(sb.from("clanci").select("id,naslov,sazetak,kategorija,slika,objavljeno,objavljeno_at,created_at").order("objavljeno_at", { ascending: false, nullsFirst: true }).limit(200));
    if (!alive()) return;
    let kat = "";
    const grid = h("div", { class: "cl-grid" });
    const chips = h("div", { class: "chips" });
    const draw = () => {
      const list = rows.filter(c => !kat || c.kategorija === kat);
      chips.replaceChildren(...["", ...CL_KAT.filter(k => rows.some(c => c.kategorija === k))].map(k => h("button", { class: "chip", type: "button", "aria-pressed": String(kat === k), onclick: () => { kat = k; draw(); } }, k || "Sve")));
      grid.replaceChildren(...(list.length ? list.map(clCard) : [emptyBox("Još nema članaka", "Savjeti, intervjui i priče sa scene stižu uskoro.")]));
    };
    draw();
    $("main").replaceChildren(h("div", { class: "stack" },
      pageHead("Backstage", "Savjeti, intervjui i priče sa scene, za glazbenike iz Hrvatske i regije.",
        me?.admin ? h("a", { class: "btn", href: "/uredi-clanak" }, "Novi članak") : null),
      rows.length > 3 ? chips : null, grid));
  },

  async clanak(id, alive) {
    $("main").replaceChildren(h("a", { class: "back", href: "/backstage" }, "Backstage"), loading());
    const [c] = await q(sb.from("clanci").select("*").eq("id", id).limit(1)).catch(() => []);
    if (!c) { if (alive()) $("main").replaceChildren(h("a", { class: "back", href: "/backstage" }, "Backstage"), emptyBox("Članak nije pronađen", "Možda je uklonjen.")); return; }
    await Promise.all([loadNames([c.autor]), loadGearMatcher()]);
    const more = await q(sb.from("clanci").select("id,naslov,sazetak,kategorija,slika,objavljeno,objavljeno_at,created_at").eq("objavljeno", true).neq("id", id).order("objavljeno_at", { ascending: false }).limit(3)).catch(() => []);
    if (!alive()) return;
    setTitle(c.naslov);
    const admin = me?.admin ? h("div", { class: "actions" },
      h("a", { class: "btn small quiet", href: "/uredi-clanak?id=" + c.id }, "Uredi"),
      delBtn(c, async () => { await q(sb.from("clanci").delete().eq("id", c.id)); await removeSlike([c.slika, ...(c.slike || [])].filter(Boolean)); go("/backstage"); })) : null;
    $("main").replaceChildren(h("a", { class: "back", href: "/backstage" }, "Backstage"),
      h("article", { class: "cl-article" },
        h("p", { class: "cl-kat" }, c.kategorija, !c.objavljeno ? h("span", { class: "tag" }, "Skica – vidiš je samo ti") : null),
        h("h1", {}, c.naslov),
        h("p", { class: "meta" }, authorLink(c.autor), h("span", {}, clDate(c))),
        c.sazetak ? h("p", { class: "cl-lead" }, c.sazetak) : null,
        c.slika ? h("figure", { class: "cl-cover" }, h("img", { src: imgUrl(c.slika), alt: "" })) : null,
        h("div", { class: "cl-text" }, mdBlocks(c.tekst)),
        h("div", { class: "actions" }, shareBtn("/clanak/" + c.id, c.naslov), admin)),
      more.length ? h("section", { class: "stack cl-more" }, h("h2", {}, "Još iz Backstagea"), h("div", { class: "cl-grid" }, more.map(clCard))) : null);
  },

  async "uredi-clanak"(_, alive) {
    if (!me?.admin) { $("main").replaceChildren(emptyBox("Samo za administratora", "Članke za Backstage piše administrator.")); return; }
    if (!(await hasClanci())) { $("main").replaceChildren(emptyBox("Potreban je SQL korak 32", "Pokreni 32-backstage.sql u Supabaseu.")); return; }
    const editId = new URLSearchParams(location.search).get("id");
    let c = null;
    if (editId) [c] = await q(sb.from("clanci").select("*").eq("id", editId).limit(1)).catch(() => []);
    if (!alive()) return;
    if (editId && !c) { $("main").replaceChildren(emptyBox("Članak nije pronađen", "")); return; }
    const id = c?.id || crypto.randomUUID();
    let cover = c?.slika || null;
    const imgs = new Set(c?.slike || []);
    setTitle(c ? "Uredi članak" : "Novi članak");
    const naslov = h("input", { id: "cl-naslov", maxlength: 140, minlength: 5, required: true, value: c?.naslov || "", placeholder: "npr. Koliko naplatiti svirku na svadbi u 2027.?" });
    const kat = h("select", { id: "cl-kat" }, CL_KAT.map(k => h("option", { value: k, selected: (c?.kategorija || "Savjeti") === k }, k)));
    const saz = h("textarea", { id: "cl-saz", maxlength: 300, rows: 2, value: c?.sazetak || "", placeholder: "Jedna-dvije rečenice: o čemu je članak. Vidi se u popisu i na Googleu." });
    const tekst = h("textarea", { id: "cl-tekst", class: "cl-editor", maxlength: 40000, rows: 22, value: c?.tekst || "" });
    const coverBox = h("div", { class: "cl-cover-edit" });
    const coverInput = h("input", { id: "cl-cover", type: "file", accept: "image/jpeg,image/png,image/webp" });
    const err = h("p", { class: "err", role: "alert" });
    const preview = h("div", { class: "cl-text cl-preview", hidden: true });
    const drawCover = () => coverBox.replaceChildren(cover ? h("img", { src: imgUrl(cover), alt: "Naslovna slika" }) : h("span", { class: "hint" }, "Nema naslovne slike."),
      cover ? h("button", { class: "btn small quiet", type: "button", onclick: () => { cover = null; drawCover(); } }, "Ukloni") : null);
    drawCover();
    coverInput.addEventListener("change", async () => {
      const f = coverInput.files[0]; if (!f) return;
      err.textContent = "Šaljem sliku…";
      try { cover = await uploadClImg(id, f); imgs.add(cover); err.textContent = ""; drawCover(); } catch (x) { err.textContent = errText(x); }
      coverInput.value = "";
    });
    const wrap = (pre, post = pre, ph = "tekst") => {
      const s = tekst.selectionStart, e = tekst.selectionEnd, sel = tekst.value.slice(s, e) || ph;
      tekst.setRangeText(pre + sel + post, s, e, "end"); tekst.focus();
    };
    const atLine = pre => {
      const s = tekst.selectionStart, ls = tekst.value.lastIndexOf("\n", s - 1) + 1;
      tekst.setRangeText(pre, ls, ls, "end"); tekst.focus();
    };
    const imgInput = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp", hidden: true });
    imgInput.addEventListener("change", async () => {
      const f = imgInput.files[0]; if (!f) return;
      err.textContent = "Šaljem sliku…";
      try {
        const path = await uploadClImg(id, f); imgs.add(path);
        const s = tekst.selectionStart;
        tekst.setRangeText(`\n\n![Opis slike](${path})\n\n`, s, s, "end"); tekst.focus(); err.textContent = "";
      } catch (x) { err.textContent = errText(x); }
      imgInput.value = "";
    });
    const tb = (label, title, fn) => h("button", { class: "btn small quiet", type: "button", title, onclick: fn }, label);
    const toolbar = h("div", { class: "cl-toolbar" },
      tb("Podnaslov", "## Podnaslov", () => atLine("## ")), tb("B", "**podebljano**", () => wrap("**")), tb("I", "*kurziv*", () => wrap("*")),
      tb("Poveznica", "[tekst](https://…)", () => { const url = prompt("Adresa poveznice (https://…):"); if (url) wrap("[", `](${url.trim()})`, "tekst poveznice"); }),
      tb("• Popis", "- stavka", () => atLine("- ")), tb("Citat", "> citat", () => atLine("> ")),
      tb("Slika", "Umetni sliku u tekst", () => imgInput.click()), imgInput,
      tb("Pregled", "Prikaži kako će članak izgledati", () => {
        preview.hidden = !preview.hidden;
        if (!preview.hidden) preview.replaceChildren(h("h1", {}, naslov.value || "Naslov"), saz.value ? h("p", { class: "cl-lead" }, saz.value) : null, ...mdBlocks(tekst.value));
      }));
    const save = async objavi => {
      err.textContent = "";
      if (naslov.value.trim().length < 5) { err.textContent = "Naslov mora imati barem 5 znakova."; naslov.focus(); return; }
      if (!tekst.value.trim()) { err.textContent = "Napiši tekst članka."; tekst.focus(); return; }
      const used = new Set([cover, ...[...tekst.value.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)].map(m => m[1])].filter(Boolean));
      const row = { naslov: naslov.value.trim(), kategorija: kat.value, sazetak: saz.value.trim() || null, tekst: tekst.value.trim(), slika: cover,
        slike: [...used].filter(p => mdImgSrc(p)).slice(0, 30), objavljeno: objavi ?? (c?.objavljeno || false) };
      try {
        if (c) await q(sb.from("clanci").update(row).eq("id", id));
        else await q(sb.from("clanci").insert({ id, ...row }));
        await removeSlike([...imgs].filter(p => !used.has(p)));
        toast(row.objavljeno ? "Članak je objavljen" : "Skica je spremljena");
        go("/clanak/" + id);
      } catch (x) { err.textContent = errText(x); }
    };
    const help = h("details", { class: "cl-help" }, h("summary", {}, "Kako oblikovati tekst"),
      h("ul", {}, h("li", {}, "Prazan red = novi odlomak."), h("li", {}, "## na početku retka = podnaslov (### manji podnaslov)."),
        h("li", {}, "**riječ** = podebljano, *riječ* = kurziv."), h("li", {}, "[tekst](https://adresa) = poveznica."),
        h("li", {}, "- na početku retka = popis s točkama, 1. = numerirani popis, > = citat."),
        h("li", {}, "Gumb Slika umeće sliku; tekst u uglatim zagradama je opis ispod slike."),
        h("li", {}, "Nazivi opreme iz Ocjena opreme (npr. Shure SM57) sami postaju poveznice.")));
    $("main").replaceChildren(h("a", { class: "back", href: c ? "/clanak/" + c.id : "/backstage" }, c ? "Natrag na članak" : "Backstage"),
      h("div", { class: "stack cl-edit" },
        pageHead(c ? "Uredi članak" : "Novi članak", c?.objavljeno ? "Članak je objavljen. Izmjene su vidljive odmah nakon spremanja." : "Spremi kao skicu dok ne bude gotov; skicu vidiš samo ti."),
        h("label", { class: "field", for: "cl-naslov" }, "Naslov", naslov),
        h("div", { class: "grid2" }, h("label", { class: "field", for: "cl-kat" }, "Kategorija", kat), h("label", { class: "field", for: "cl-cover" }, "Naslovna slika", coverInput)),
        coverBox,
        h("label", { class: "field", for: "cl-saz" }, "Sažetak", saz),
        h("label", { class: "field", for: "cl-tekst" }, "Tekst", toolbar, tekst), help, preview, err,
        h("div", { class: "actions" },
          c?.objavljeno ? h("button", { class: "btn", type: "button", onclick: () => save(true) }, "Spremi izmjene")
            : h("button", { class: "btn", type: "button", onclick: () => save(true) }, "Objavi"),
          c?.objavljeno ? h("button", { class: "btn quiet", type: "button", onclick: () => save(false) }, "Povuci u skice")
            : h("button", { class: "btn quiet", type: "button", onclick: () => save(false) }, "Spremi skicu"))));
    naslov.focus();
  },

  async poruke(_, alive) {
    if (!session) { needLogin(); return; }
    $("main").replaceChildren(loading());
    if (!(await hasPoruke())) { if (alive()) $("main").replaceChildren(emptyBox("Poruke još nisu uključene", "Administrator treba pokrenuti SQL korak 31.")); return; }
    const [rows, blk] = await Promise.all([q(sb.rpc("moji_razgovori")), q(sb.from("blokade").select("blokiran"))]);
    await loadNames([...rows.map(r => r.drugi), ...blk.map(b => b.blokiran)]);
    if (!alive()) return;
    setTitle("Poruke");
    $("main").replaceChildren(h("div", { class: "stack" },
      pageHead("Poruke", "Razgovori s drugim korisnicima. Poruke vidite samo vi i osoba s kojom razgovarate."),
      rows.length ? h("div", { class: "rows" }, rows.map(r => h("a", { class: "row conv" + (r.neprocitano ? " unread" : ""), href: "/razgovor/" + r.id },
        h("span", { class: "mo-name" }, avatar(r.drugi), h("span", {}, h("strong", {}, nameOf(r.drugi)),
          h("span", { class: "meta conv-last" }, (r.zadnji_autor === uid() ? "Ti: " : "") + (r.zadnja_poruka || "")))),
        h("span", { class: "conv-side" }, h("span", { class: "meta" }, date(r.zadnja)), r.neprocitano ? h("span", { class: "badge" }, String(r.neprocitano)) : null))))
        : emptyBox("Još nemaš poruka", "Poruku možeš poslati s oglasa, profila glazbenika, prostora ili profila korisnika."),
      blk.length ? h("details", { class: "blocked" }, h("summary", {}, `Blokirani korisnici (${blk.length})`),
        h("div", { class: "rows" }, blk.map(b => h("div", { class: "row mo-row" }, authorLink(b.blokiran),
          h("button", { class: "btn small quiet", type: "button", onclick: async () => { try { await q(sb.from("blokade").delete().eq("blokiran", b.blokiran)); toast("Korisnik je odblokiran"); refresh(); } catch (x) { toast(errText(x)); } } }, "Odblokiraj"))))) : null));
    updateMsgCount();
  },

  async razgovor(id, alive) {
    if (!session) { needLogin(); return; }
    $("main").replaceChildren(h("a", { class: "back", href: "/poruke" }, "Sve poruke"), loading());
    const [rz] = await q(sb.from("razgovori").select("*").eq("id", id).limit(1)).catch(() => []);
    if (!rz) { if (alive()) $("main").replaceChildren(h("a", { class: "back", href: "/poruke" }, "Sve poruke"), emptyBox("Razgovor nije pronađen", "Možda je korisnik izbrisao račun.")); return; }
    const sudionik = [rz.a, rz.b].includes(uid());
    const drugi = rz.a === uid() ? rz.b : rz.a;
    await loadNames([rz.a, rz.b]);
    const [blk] = sudionik ? await q(sb.from("blokade").select("blokiran").eq("blokiran", drugi).limit(1)) : [null];
    if (!alive()) return;
    setTitle(sudionik ? "Poruke: " + nameOf(drugi) : "Prijavljene poruke");
    const thread = h("div", { class: "thread", "aria-live": "polite" });
    let last = null;
    const bubble = m => h("div", { class: "msg" + (m.autor === uid() ? " mine" : "") },
      m.kontekst_url ? h("a", { class: "msg-ctx", href: m.kontekst_url }, "U vezi s: " + (m.kontekst_naziv || "objava")) : null,
      h("p", { class: "prose" }, linkText(m.tekst)),
      h("div", { class: "msg-meta" }, h("span", {}, (sudionik ? "" : nameOf(m.autor) + " · ") + date(m.created_at)),
        m.autor !== uid() ? reportBtn("poruka", m, "/razgovor/" + id, `Poruka od ${nameOf(m.autor)}: ${m.tekst}`) : null));
    const load = async () => {
      const ms = await q(sb.from("poruke").select("*").eq("razgovor", id).order("created_at").limit(500));
      if (!alive()) return;
      const lastId = ms.length ? ms[ms.length - 1].id : null;
      if (lastId === last) return;
      const atBottom = innerHeight + scrollY >= document.body.scrollHeight - 80;
      last = lastId;
      thread.replaceChildren(...(ms.length ? ms.map(bubble) : [emptyBox(null, "Još nema poruka.")]));
      if (sudionik) { sb.rpc("procitaj_razgovor", { p_razgovor: id }).then(updateMsgCount, () => {}); }
      if (atBottom || ms.length) thread.lastElementChild?.scrollIntoView({ block: "end" });
    };
    let form = null;
    if (sudionik) {
      const ta = h("textarea", { id: "msg-text", required: true, maxlength: 2000, rows: 3, placeholder: "Napiši poruku…" });
      const send = h("button", { class: "btn", type: "submit" }, "Pošalji");
      const err = h("p", { class: "err", role: "alert" });
      form = h("form", { class: "reply msg-form", onsubmit: async e => {
        e.preventDefault(); if (!ta.value.trim()) return;
        send.disabled = true; err.textContent = "";
        try { await q(sb.rpc("posalji_poruku", { p_primatelj: drugi, p_tekst: ta.value })); ta.value = ""; await load(); }
        catch (x) { err.textContent = errText(x); }
        send.disabled = false; ta.focus();
      } }, h("label", { class: "sr-only", for: "msg-text" }, "Poruka"), ta, err,
        h("div", { class: "actions" }, send, h("span", { class: "hint" }, "Ctrl + Enter za slanje")));
      ta.addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) form.requestSubmit(); });
    }
    const blockBtn = sudionik ? h("button", { class: "btn small quiet", type: "button", onclick: async () => {
      try {
        if (blk) { await q(sb.from("blokade").delete().eq("blokiran", drugi)); toast("Korisnik je odblokiran"); }
        else { await q(sb.from("blokade").insert({ blokiran: drugi })); toast("Korisnik je blokiran i više ti ne može slati poruke"); }
        refresh();
      } catch (x) { toast(errText(x)); }
    } }, blk ? "Odblokiraj" : "Blokiraj") : null;
    $("main").replaceChildren(h("a", { class: "back", href: "/poruke" }, "Sve poruke"),
      h("div", { class: "stack" },
        h("div", { class: "head-row" }, h("div", { class: "mo-name" }, sudionik ? authorLink(drugi) : h("h1", {}, "Prijavljene poruke")), h("div", { class: "actions" }, blockBtn)),
        !sudionik ? h("p", { class: "hint" }, "Kao administrator vidiš samo poruke koje su ti prijavljene.") : null,
        blk ? h("p", { class: "hint" }, "Blokirao si ovog korisnika. Ne može ti slati poruke dok ga ne odblokiraš.") : null,
        thread, blk ? null : form));
    await load();
    const timer = setInterval(() => { if (!alive()) { clearInterval(timer); return; } if (!document.hidden) load().catch(() => {}); }, 15000);
  },

  async "moja-oprema"(_, alive) {
    if (!session) { needLogin(); return; }
    $("main").replaceChildren(loading());
    if (!(await hasMojaOprema())) { if (alive()) $("main").replaceChildren(emptyBox("Moja oprema još nije uključena", "Administrator treba pokrenuti SQL korak 30.")); return; }
    const [all, mineRows] = await Promise.all([
      q(sb.from("oprema_pregled").select("id,naziv,kategorija,slika").order("naziv").limit(3000)),
      q(sb.from("moja_oprema").select("oprema,status,created_at").eq("korisnik", uid()).order("created_at", { ascending: false }))]);
    if (!alive()) return;
    setTitle("Moja oprema");
    const byId = new Map(all.map(g => [g.id, g]));
    const thumb = g => g.slika ? h("img", { class: "mo-thumb", src: imgUrl(g.slika), alt: "", loading: "lazy" }) : h("span", { class: "mo-thumb empty", "aria-hidden": "true" }, "♪");
    const nameCell = g => h("div", { class: "mo-name" }, thumb(g), h("div", {}, h("a", { href: "/oprema/" + g.id }, g.naziv), h("div", { class: "meta" }, h("span", {}, g.kategorija))));
    const mine = new Map(mineRows.map(r => [r.oprema, r.status]));
    const search = h("input", { id: "mo-q", type: "search", placeholder: "npr. SM57, Fender Stratocaster, Boss DS-1", autocomplete: "off", maxlength: 90 });
    const results = h("div", { class: "rows" }), listBox = h("div", { class: "stack" });
    const statusBtns = g => mine.has(g.id) ? h("span", { class: "tag" }, "✓ " + mine.get(g.id))
      : h("span", { class: "actions" }, MO_STATUS.map(s => h("button", { class: "btn small" + (s === "Koristim" ? "" : " quiet"), type: "button", onclick: async ev => {
          ev.target.disabled = true;
          try { await setMojaOprema(g.id, s, false); mine.set(g.id, s); toast(`Dodano: ${g.naziv}`); drawList(); drawResults(); }
          catch (x) { toast(errText(x)); ev.target.disabled = false; }
        } }, s)));
    const addNew = naziv => openForm({ title: "Dodaj novi model", submit: "Dodaj", done: "Model je dodan u tvoju opremu i u Ocjene opreme",
      values: { naziv, status: "Koristim" },
      fields: [{ name: "naziv", label: "Proizvođač i model", required: true, max: 90, min_len: 2, hint: "Npr. „Shure SM57”, „Fender Player Stratocaster”, „Boss DS-1”." },
        [{ name: "kategorija", label: "Kategorija", options: GEAR_CATS, placeholder: "Odaberi", required: true }, { name: "status", label: "Status", options: MO_STATUS, required: true }]],
      save: async v => {
        const gid = await addGearModel(v.naziv, v.kategorija);
        await setMojaOprema(gid, v.status, mine.has(gid));
      } });
    function drawResults() {
      const t = search.value.trim();
      if (t.length < 2) { results.replaceChildren(); return; }
      const hits = all.filter(g => hit(t, g.naziv)).slice(0, 8);
      const exact = all.some(g => norm(g.naziv) === norm(t));
      results.replaceChildren(...hits.map(g => h("div", { class: "row mo-row" }, nameCell(g), statusBtns(g))),
        exact ? null : h("div", { class: "row mo-row" }, h("div", {}, hits.length ? `Nije ni jedan od ovih?` : `„${t}” još nije u Ocjenama opreme.`),
          h("button", { class: "btn small", type: "button", onclick: () => addNew(t) }, `Dodaj „${t.length > 40 ? t.slice(0, 40) + "…" : t}”`)));
    }
    function drawList() {
      const rows = [...mine.entries()].map(([gid, s]) => [byId.get(gid), s]).filter(([g]) => g);
      listBox.replaceChildren(h("h2", {}, `Na mom popisu (${rows.length})`),
        rows.length ? h("div", { class: "rows" }, rows.map(([g, s]) => {
          const sel = h("select", { "aria-label": "Status za " + g.naziv, onchange: async () => {
            try { await setMojaOprema(g.id, sel.value, true); mine.set(g.id, sel.value); toast("Spremljeno"); } catch (x) { toast(errText(x)); sel.value = s; }
          } }, MO_STATUS.map(o => h("option", { value: o, selected: o === s }, o)));
          return h("div", { class: "row mo-row" }, nameCell(g),
            h("span", { class: "actions" }, sel, h("button", { class: "btn small quiet", type: "button", "aria-label": "Ukloni " + g.naziv, onclick: async () => {
              try { await setMojaOprema(g.id, "ukloni", true); mine.delete(g.id); drawList(); drawResults(); } catch (x) { toast(errText(x)); }
            } }, "Ukloni")));
        })) : emptyBox(null, "Još ništa. Potraži model iznad i dodaj ga."));
    }
    search.addEventListener("input", drawResults);
    $("main").replaceChildren(h("div", { class: "stack" },
      pageHead("Moja oprema", "Instrumenti i oprema koju koristiš ili si nekad imao. Vidi se na tvom javnom profilu."),
      h("div", { class: "actions" }, h("a", { class: "btn small quiet", href: "/korisnik/" + uid() }, "Moj javni profil")),
      h("label", { class: "field", for: "mo-q" }, "Potraži model", search), results, listBox));
    drawList();
    search.focus();
  },

  async "novi-modeli"(_, alive) {
    if (!me?.admin) { $("main").replaceChildren(emptyBox("Samo za administratora", "")); return; }
    $("main").replaceChildren(loading());
    let rows;
    try { rows = await q(sb.from("oprema_pregled").select("*").eq("provjereno", false).order("created_at", { ascending: false }).limit(200)); }
    catch { if (alive()) $("main").replaceChildren(emptyBox("Potreban je SQL korak 30", "Pokreni 30-moja-oprema.sql u Supabaseu.")); return; }
    const all = await q(sb.from("oprema_pregled").select("id,naziv").order("naziv").limit(3000));
    await loadNames(rows.map(g => g.autor));
    if (!alive()) return;
    setTitle("Novi modeli");
    const ok = async g => { await q(sb.from("oprema").update({ provjereno: true }).eq("id", g.id)); toast("Označeno kao provjereno"); refresh(); };
    const edit = g => openForm({ title: "Uredi model", submit: "Spremi i označi provjerenim", done: "Spremljeno",
      values: { naziv: g.naziv, kategorija: GEAR_CATS.includes(g.kategorija) ? g.kategorija : gearCat(g.kategorija, g.naziv) },
      fields: [{ name: "naziv", label: "Proizvođač i model", required: true, max: 90, min_len: 2 }, { name: "kategorija", label: "Kategorija", options: GEAR_CATS, required: true }],
      save: async v => {
        try { await q(sb.from("oprema").update({ naziv: v.naziv.replace(/\s+/g, " ").trim(), kategorija: v.kategorija, provjereno: true }).eq("id", g.id)); }
        catch (e) { if (e?.code === "23505") throw new UserError("Model s tim nazivom već postoji. Umjesto toga ga spoji s njim."); throw e; }
      } });
    const merge = g => openForm({ title: "Spoji s postojećim modelom", submit: "Spoji", done: "Modeli su spojeni",
      fields: [{ name: "novi", label: `„${g.naziv}” je isto što i:`, options: all.filter(x => x.id !== g.id).map(x => [x.id, x.naziv]), placeholder: "Odaberi model", required: true,
        hint: "Ocjene, „Moja oprema” i oglasi prelaze na odabrani model, a ovaj se briše." }],
      save: v => q(sb.rpc("spoji_opremu", { p_stari: g.id, p_novi: v.novi })) });
    $("main").replaceChildren(h("div", { class: "stack" },
      pageHead("Novi modeli za provjeru", "Oprema koju su korisnici dodali. Ispravi naziv ili kategoriju, spoji duplikate ili označi da je u redu."),
      rows.length ? h("div", { class: "rows" }, rows.map(g => h("div", { class: "row mo-row" },
        h("div", {}, h("a", { href: "/oprema/" + g.id }, g.naziv), h("div", { class: "meta" }, h("span", {}, g.kategorija), authorLink(g.autor), h("span", {}, date(g.created_at)), g.broj_ocjena ? h("span", {}, plural(g.broj_ocjena, "ocjena", "ocjene", "ocjena")) : null)),
        h("span", { class: "actions" },
          h("button", { class: "btn small", type: "button", onclick: () => ok(g).catch(x => toast(errText(x))) }, "U redu"),
          h("button", { class: "btn small quiet", type: "button", onclick: () => edit(g) }, "Uredi"),
          h("button", { class: "btn small quiet", type: "button", onclick: () => merge(g) }, "Spoji s…"),
          delBtn(g, async () => { await removeSlike(g.slika ? [g.slika] : []); await q(sb.from("oprema").delete().eq("id", g.id)); }))))) : emptyBox("Sve je provjereno", "Nema novih modela.")));
  },

  async "uvoz-dogadaja"(_, alive) {
    if (!me?.admin) { go("/"); return; }
    const ta = h("textarea", { id: "uvoz-csv", rows: 10, spellcheck: "false", placeholder: "naziv;vrsta;datum;vrijeme;mjesto;grad;drzava;poveznica;organizator;ulaz;opis\nSenidah;Koncert;2027-03-06;20:00;Arena Varaždin;Varaždin;Hrvatska;https://www.eventim.hr/...;TIPO marketing;;Koncert Senidah u Varaždinu." });
    const out = h("div", { class: "stack" });
    let parsed = [];
    const preview = async () => {
      parsed = uvozRedovi(ta.value);
      if (!parsed.length) { out.replaceChildren(h("p", { class: "err" }, "Zalijepi popis događaja.")); return; }
      // već objavljeni: isti naziv istog dana
      const ok = parsed.filter(p => p.row.pocetak);
      if (ok.length) {
        const times = ok.map(p => +new Date(p.row.pocetak));
        const ex = await q(sb.from("dogadaji").select("naziv,pocetak,grad").gte("pocetak", new Date(Math.min(...times) - 864e5).toISOString()).lte("pocetak", new Date(Math.max(...times) + 864e5).toISOString()).limit(3000));
        parsed.forEach(p => { if (!p.row.pocetak) return; const d = ex.find(e => sameEvent(e, p.row)); if (d) p.vec = d.naziv; });
      }
      parsed.forEach(p => { p.odabran = !p.greske.length && !p.vec; });
      draw();
    };
    const draw = () => {
      const n = parsed.filter(p => p.odabran).length;
      const btn = h("button", { class: "btn", type: "button", disabled: !n }, `Objavi odabrane (${n})`);
      btn.onclick = async () => {
        btn.disabled = true; let gotovo = 0, palo = 0;
        for (const p of parsed.filter(x => x.odabran)) {
          btn.textContent = `Objavljujem ${gotovo + palo + 1} / ${n}…`;
          try {
            const id = crypto.randomUUID(), row = { ...p.row, id };
            const canvas = await drawPoster(row);
            const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", 0.9));
            if (blob) {
              row.plakat = `${uid()}/dogadaji/${id}/${crypto.randomUUID()}.jpg`;
              await q(sb.storage.from("slike").upload(row.plakat, blob, { contentType: "image/jpeg", upsert: false }));
              row.plakat_auto = true;
            }
            await q(sb.from("dogadaji").insert(row));
            p.odabran = false; p.objavljen = true; gotovo++;
          } catch (e) { p.greske.push(errText(e)); p.odabran = false; palo++; }
        }
        toast(`Objavljeno: ${gotovo}` + (palo ? `, nije uspjelo: ${palo}` : ""));
        draw();
      };
      out.replaceChildren(
        h("div", { class: "table-wrap" }, h("table", { class: "stats" },
          h("thead", {}, h("tr", {}, h("th", {}, ""), h("th", {}, "Događaj"), h("th", {}, "Kada"), h("th", {}, "Gdje"), h("th", {}, "Stanje"))),
          h("tbody", {}, ...parsed.map(p => {
            const cb = h("input", { type: "checkbox", checked: p.odabran, disabled: !!p.greske.length || p.objavljen, "aria-label": "Objavi " + p.row.naziv });
            cb.onchange = () => { p.odabran = cb.checked; draw(); };
            const st = p.objavljen ? "objavljeno" : p.greske.length ? p.greske.join("; ") : p.vec ? `vjerojatno već postoji: ${p.vec}` : "spremno";
            return h("tr", {}, h("td", {}, cb), h("td", {}, h("b", {}, p.row.naziv || "—"), h("br"), h("span", { class: "muted" }, [p.row.vrsta, p.row.izvor].filter(Boolean).join(" · "))),
              h("td", {}, p.row.pocetak ? new Date(p.row.pocetak).toLocaleString("hr-HR", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"),
              h("td", {}, [p.row.mjesto, p.row.grad].filter(Boolean).join(", ")),
              h("td", { class: p.greske.length ? "err" : p.vec ? "muted" : "" }, st));
          })))),
        h("div", { class: "actions" }, btn));
    };
    $("main").replaceChildren(h("a", { class: "back", href: "/kalendari" }, "Natrag na kalendare"),
      pageHead("Uvoz više događaja", "Zalijepi popis događaja, npr. iz tjednog popisa koncerata. Prvi red su nazivi stupaca, a stupci se odvajaju točka-zarezom ili zarezom. Svaki događaj dobiva BisStage plakat."),
      h("details", { class: "post" }, h("summary", {}, "Stupci i primjer"),
        h("p", { class: "hint" }, "naziv; vrsta (Koncert, Festival, Jam session…); datum (2027-03-06 ili 6. 3. 2027.); vrijeme (20:00, može ostati prazno); mjesto; grad; drzava (Hrvatska, Slovenija, Bosna i Hercegovina, Srbija, Crna Gora, Sjeverna Makedonija); poveznica (službena prodaja ulaznica); organizator; ulaz; opis (vlastitim riječima, može ostati prazno)")),
      h("label", { for: "uvoz-csv" }, "Popis događaja"), ta,
      h("div", { class: "actions" }, h("button", { class: "btn quiet", type: "button", onclick: () => preview().catch(e => toast(errText(e))) }, "Pregledaj")),
      out);
  },
  async duplikati(_, alive) {
    if (!me?.admin) { go("/"); return; }
    const out = h("div", { class: "stack" }, loading());
    $("main").replaceChildren(h("a", { class: "back", href: "/kalendari" }, "Natrag na kalendare"),
      pageHead("Mogući duplikati događaja", "Nadolazeći događaji istog dana, u istom gradu i sa sličnim nazivom. Pogledaj ih i izbriši onaj koji je višak. Ako to nisu duplikati, samo ih ostavi."), out);
    const rows = await q(upcoming().limit(3000));
    await loadNames(rows.map(e => e.autor));
    if (!alive()) return;
    // grupe: povezani parovi istog dana
    const byDay = {};
    rows.forEach(e => (byDay[evDay(e.pocetak)] ||= []).push(e));
    const groups = [];
    Object.values(byDay).forEach(list => {
      const seen = new Set();
      list.forEach((e, i) => {
        if (seen.has(e.id)) return;
        const g = [e];
        for (let j = i + 1; j < list.length; j++) if (!seen.has(list[j].id) && g.some(x => sameEvent(x, list[j]))) g.push(list[j]);
        if (g.length > 1) { g.forEach(x => seen.add(x.id)); groups.push(g); }
      });
    });
    const src = e => e.kalendar ? "iz kalendara" : "objavio " + nameOf(e.autor);
    const draw = () => out.replaceChildren(...(groups.length ? [h("p", { class: "hint" }, `Pronađeno ${plural(groups.length, "skupina", "skupine", "skupina")}.`)].concat(groups.map(g =>
      h("section", { class: "dup-group" }, h("h2", {}, new Date(g[0].pocetak).toLocaleDateString("hr-HR", { weekday: "long", day: "numeric", month: "long" }) + (g[0].grad ? " · " + g[0].grad : "")),
        h("div", { class: "rows" }, g.map(e => h("div", { class: "dup-row" }, eventRow(e),
          h("div", { class: "dup-meta" }, h("span", { class: "hint" }, src(e) + (e.poveznica ? " · " : ""), e.poveznica ? h("a", { href: e.poveznica, target: "_blank", rel: "noopener" }, "izvor") : null),
            h("button", { class: "btn small danger", type: "button", onclick: async ev => {
              if (!confirm(`Izbrisati "${e.naziv}"?`)) return;
              ev.target.disabled = true;
              try { await removeSlike(e.plakat ? [e.plakat] : []); await q(sb.from("dogadaji").delete().eq("id", e.id)); toast("Izbrisano");
                g.splice(g.indexOf(e), 1); if (g.length < 2) groups.splice(groups.indexOf(g), 1); draw(); }
              catch (x) { toast(errText(x)); ev.target.disabled = false; }
            } }, "Izbriši")))))))) : [emptyBox("Nema mogućih duplikata", "Svi nadolazeći događaji su različiti.")]));
    draw();
  },

  async kalendari(_, alive) {
    if (!me?.admin) { go("/"); return; }
    const list = h("div", { class: "stack" }, loading());
    $("main").replaceChildren(h("a", { class: "back", href: "/dogadaji" }, "Natrag na događaje"),
      pageHead("Kalendari događaja", "Događaji iz ovih javnih kalendara (Google kalendar, iCal, .ics) automatski se dodaju u Događaje svako jutro. Promjene i otkazivanja u kalendaru prenose se sami.",
        h("div", { class: "actions" }, h("a", { class: "btn quiet", href: "/duplikati" }, "Mogući duplikati"), h("a", { class: "btn quiet", href: "/uvoz-dogadaja" }, "Uvezi popis"), h("button", { class: "btn", type: "button", onclick: () => calForm() }, "Dodaj kalendar"))),
      list);
    const rows = await q(sb.from("kalendari").select("*").order("created_at"));
    if (!alive()) return;
    const counts = {};
    if (rows.length) (await q(sb.from("dogadaji").select("kalendar").in("kalendar", rows.map(r => r.id)).gte("pocetak", new Date().toISOString()))).forEach(d => { counts[d.kalendar] = (counts[d.kalendar] || 0) + 1; });
    if (!alive()) return;
    const importNow = (c, btn) => async () => {
      btn.disabled = true; btn.textContent = "Uvozim…";
      try {
        await q(sb.rpc("kalendar_uvezi", { p_id: c.id }));
        let r = { stanje: "ceka" };
        for (let i = 0; i < 10 && r.stanje === "ceka"; i++) { await new Promise(ok => setTimeout(ok, 2500)); r = await q(sb.rpc("kalendar_stanje", { p_id: c.id })); }
        if (r.stanje === "gotovo") toast(`Uvezeno: ${plural(r.broj || 0, "događaj", "događaja", "događaja")}`);
        else if (r.stanje === "ceka") toast("Kalendar se još učitava. Osvježi stranicu za minutu.");
        else toast(r.greska || "Uvoz nije uspio.");
      } catch (e) { toast(errText(e)); }
      refresh();
    };
    const toggle = c => async () => { try { await q(sb.from("kalendari").update({ aktivan: !c.aktivan }).eq("id", c.id)); refresh(); } catch (e) { toast(errText(e)); } };
    const remove = c => async () => {
      if (!confirm(`Ukloniti kalendar „${c.naziv}” i sve njegove događaje sa stranice?`)) return;
      try { await q(sb.from("kalendari").delete().eq("id", c.id)); toast("Kalendar je uklonjen"); refresh(); } catch (e) { toast(errText(e)); }
    };
    fill(list, rows.map(c => {
      const btn = h("button", { class: "btn small", type: "button" }, "Uvezi sada");
      btn.onclick = importNow(c, btn);
      return h("article", { class: "post" },
        h("div", { class: "meta" }, h("span", { class: "tag" }, c.aktivan ? "Uključen" : "Isključen"), h("span", {}, c.vrsta), h("span", {}, place(c)),
          h("span", {}, c.zadnji_uvoz ? "zadnji uvoz: " + date(c.zadnji_uvoz) : "još nije uvezen"),
          h("span", {}, "nadolazećih: " + (counts[c.id] || 0))),
        h("h3", {}, c.naziv),
        h("p", { class: "hint" }, c.url),
        c.greska ? h("p", { class: "err" }, c.greska) : null,
        h("div", { class: "actions" }, btn,
          h("button", { class: "btn small quiet", type: "button", onclick: () => calForm(c) }, "Uredi"),
          h("button", { class: "btn small quiet", type: "button", onclick: toggle(c) }, c.aktivan ? "Isključi" : "Uključi"),
          h("button", { class: "btn small quiet", type: "button", onclick: remove(c) }, "Ukloni")));
    }), emptyBox("Još nema kalendara", "Zamoli klub, festival ili bend za javnu adresu njihova kalendara u iCal obliku i dodaj je ovdje."));
  },

  /* ---------------- Pravila ---------------- */
  async privatnost() { legalPage(window.PRAVNO.privatnost); },
  async uvjeti() { legalPage(window.PRAVNO.uvjeti); },

  /* ---------------- Računi ---------------- */
  async prijava() {
    if (session) { go("/racun"); return; }
    authPage("Prijava", "Prijavi se da objavljuješ oglase, poslove i odgovore.", [
      { name: "email", label: "E-mail", type: "email", auto: "email" },
      { name: "lozinka", label: "Lozinka", type: "password", auto: "current-password" }],
      "Prijavi se", async v => {
        await q(sb.auth.signInWithPassword({ email: v.email, password: v.lozinka, options: { captchaToken: v.captcha || undefined } }));
        let back = "/"; try { back = sessionStorage.getItem("povratak") || back; sessionStorage.removeItem("povratak"); } catch {}
        go(back); toast("Prijavljen si");
      },
      [h("a", { href: "/zaboravljena-lozinka" }, "Zaboravio si lozinku?"), h("span", {}, "Nemaš račun? ", h("a", { href: "/registracija" }, "Registriraj se"))]);
  },

  async registracija() {
    if (session) { go("/racun"); return; }
    authPage("Registracija", "Besplatno. Ime koje upišeš vidjet će drugi uz tvoje objave. Poslat ćemo ti e-poruku za potvrdu računa, pa provjeri i neželjenu poštu.", [
      { name: "ime", label: "Ime ili nadimak", type: "text", auto: "nickname", max: 60 },
      { name: "email", label: "E-mail", type: "email", auto: "email" },
      { name: "lozinka", label: "Lozinka", type: "password", auto: "new-password", min: 8, hint: "Najmanje 8 znakova." }],
      "Registriraj se", async (v, ok) => {
        const data = await q(sb.auth.signUp({ email: v.email, password: v.lozinka, options: { data: { ime: v.ime }, emailRedirectTo: location.origin + "/", captchaToken: v.captcha || undefined } }));
        if (data.session) { go("/"); toast("Dobro došao na BisStage"); }
        else ok("Poslali smo ti e-poruku. Klikni poveznicu u njoj da potvrdiš račun, a zatim se prijavi. Ako poruku ne vidiš za nekoliko minuta, provjeri neželjenu poštu (Spam).");
      },
      [h("span", {}, "Već imaš račun? ", h("a", { href: "/prijava" }, "Prijavi se"))], true,
      h("label", { class: "check", for: "a-uvjeti" }, h("input", { id: "a-uvjeti", name: "uvjeti", type: "checkbox", required: true }),
        h("span", {}, "Imam najmanje 16 godina i prihvaćam ", h("a", { href: "/uvjeti", target: "_blank" }, "Uvjete korištenja"), " i ",
          h("a", { href: "/privatnost", target: "_blank" }, "Pravila privatnosti"), ".")));
  },

  async ["zaboravljena-lozinka"]() {
    authPage("Nova lozinka", "Upiši e-mail i poslat ćemo ti poveznicu za novu lozinku. Otvori je u istom pregledniku.", [
      { name: "email", label: "E-mail", type: "email", auto: "email" }],
      "Pošalji poveznicu", async (v, ok) => {
        await q(sb.auth.resetPasswordForEmail(v.email, { redirectTo: location.origin + "/?reset=1", captchaToken: v.captcha || undefined }));
        ok("Ako postoji račun s tom adresom, poslali smo ti poveznicu. Ako je ne vidiš, provjeri neželjenu poštu (Spam).");
      }, [h("a", { href: "/prijava" }, "Natrag na prijavu")], false);
  },

  async ["nova-lozinka"]() {
    if (!session) { authPage("Poveznica je istekla", "Zatraži novu poveznicu za promjenu lozinke.", [], null, null, [h("a", { class: "btn", href: "/zaboravljena-lozinka" }, "Zatraži novu poveznicu")], false); return; }
    authPage("Postavi novu lozinku", "Upiši novu lozinku za svoj račun.", [
      { name: "lozinka", label: "Nova lozinka", type: "password", auto: "new-password", min: 8, hint: "Najmanje 8 znakova." }],
      "Spremi lozinku", async () => {
        await q(sb.auth.updateUser({ password: $("a-lozinka").value }));
        go("/"); toast("Lozinka je promijenjena");
      }, [], false);
  },

  async korisnik(id, alive) {
    $("main").replaceChildren(loading());
    const [[p], og, po, te, ev, iz, rc] = await Promise.all([
      q(sb.from("profili").select("id,ime,slika,created_at").eq("id", id).limit(1)),
      q(activeAds(sb.from("oglasi").select(OGLAS_JAVNO)).eq("autor", id).order("created_at", { ascending: false }).limit(100)),
      q(sb.from("poslovi").select(POSAO_JAVNO).eq("autor", id).order("created_at", { ascending: false }).limit(100)),
      q(sb.from("teme_pregled").select("*").eq("autor", id).order("created_at", { ascending: false }).limit(100)),
      q(upcoming().eq("autor", id).limit(50)),
      q(sb.from("izvodaci").select(IZV_JAVNO).eq("autor", id).limit(10)).catch(() => []),
      hasMojaOprema().then(ok => ok ? q(sb.from("moja_oprema").select("oprema,status,created_at").eq("korisnik", id).order("created_at", { ascending: false }).limit(150)).catch(() => null) : null),
    ]);
    const gearList = rc || []; // bez SQL 30 nema popisa
    const gear = gearList.length ? await q(sb.from("oprema_pregled").select("*").in("id", gearList.map(r => r.oprema))).catch(() => []) : [];
    const gOrder = new Map(gearList.map((r, i) => [r.oprema, i])), gStatus = new Map(gearList.map(r => [r.oprema, r.status]));
    gear.sort((x, y) => gOrder.get(x.id) - gOrder.get(y.id));
    const using = gear.filter(g => gStatus.get(g.id) === "Koristim"), had = gear.filter(g => gStatus.get(g.id) !== "Koristim");
    if (!alive()) return;
    if (!p) { $("main").replaceChildren(emptyBox("Ovaj korisnik više ne postoji", "Možda je izbrisao račun.")); return; }
    nameCache.set(p.id, p.ime); avatarCache.set(p.id, p.slika || null);
    setTitle(p.ime);
    const own = session && uid() === p.id;
    const sec = (title, items, empty) => h("section", { class: "stack" }, h("h2", {}, title), items.length ? h("div", { class: "rows" }, items) : emptyBox(null, empty));
    $("main").replaceChildren(...[
      h("div", { class: "profile-head" }, avatar(p.id, "xl"), pageHead(p.ime, `Član od ${["siječnja","veljače","ožujka","travnja","svibnja","lipnja","srpnja","kolovoza","rujna","listopada","studenoga","prosinca"][new Date(p.created_at).getMonth()]} ${new Date(p.created_at).getFullYear()}. · ${plural(og.length, "oglas", "oglasa", "oglasa")} · ${plural(te.length, "tema", "teme", "tema")} na forumu${using.length ? " · koristi " + plural(using.length, "komad opreme", "komada opreme", "komada opreme") : ""}`)),
      !own ? h("div", { class: "actions" }, msgBtn(p.id, "/korisnik/" + p.id, null)) : null,
      iz.length ? h("section", { class: "stack" }, h("h2", {}, "U imeniku glazbenika"), h("div", { class: "muz-grid" }, iz.map(muzCard))) : null,
      rc && (gear.length || own) ? h("section", { class: "stack" },
        h("div", { class: "head-row" }, h("h2", {}, own ? "Moja oprema" : "Oprema"), own ? h("a", { class: "btn small quiet", href: "/moja-oprema" }, gear.length ? "Uredi moju opremu" : "Dodaj opremu") : null),
        !gear.length ? emptyBox(null, "Dodaj instrumente i opremu koju koristiš, da drugi vide na čemu sviraš.") : null,
        using.length ? [h("h3", { class: "sub" }, "Koristi" + (own ? "m" : "")), h("div", { class: "rows" }, using.map(gearMini))] : null,
        had.length ? [h("h3", { class: "sub" }, own ? "Prije sam imao" : "Prije je imao"), h("div", { class: "rows" }, had.map(gearMini))] : null) : null,
      sec("Oglasi", featFirst(og).map(o => adRow(o, "a", "/oglas/" + o.id)), "Nema aktivnih oglasa."),
      po.length ? sec("Poslovi", po.map(o => jobRow(o, "a", "/posao/" + o.id)), "") : null,
      ev.length ? sec("Nadolazeći događaji", ev.map(eventRow), "") : null,
      sec("Teme na forumu", te.map(threadRow), "Još nije otvorio nijednu temu.")].filter(Boolean));
  },

  async racun(_, alive) {
    if (!session) { go("/prijava"); return; }
    const err = h("p", { class: "err", role: "alert" });
    const name = h("input", { id: "r-ime", required: true, maxlength: 60, value: me?.ime || "" });
    const save = h("button", { class: "btn", type: "submit" }, "Spremi ime");
    const notif = h("input", { id: "r-obavijesti", type: "checkbox", checked: true, disabled: true });
    notif.addEventListener("change", async () => {
      notif.disabled = true;
      try { await q(sb.from("postavke").upsert({ id: uid(), obavijesti_forum: notif.checked })); toast(notif.checked ? "Obavijesti su uključene" : "Obavijesti su isključene"); }
      catch (x) { notif.checked = !notif.checked; toast(errText(x)); }
      notif.disabled = false;
    });
    const notifS = h("input", { id: "r-pretrage", type: "checkbox", checked: true, disabled: true });
    notifS.addEventListener("change", async () => {
      notifS.disabled = true;
      try { await q(sb.from("postavke").upsert({ id: uid(), obavijesti_pretrage: notifS.checked })); toast(notifS.checked ? "Obavijesti su uključene" : "Obavijesti su isključene"); }
      catch (x) { notifS.checked = !notifS.checked; toast(errText(x)); }
      notifS.disabled = false;
    });
    const notifP = h("input", { id: "r-poruke", type: "checkbox", checked: true, disabled: true });
    notifP.addEventListener("change", async () => {
      notifP.disabled = true;
      try { await q(sb.from("postavke").upsert({ id: uid(), obavijesti_poruke: notifP.checked })); toast(notifP.checked ? "Obavijesti su uključene" : "Obavijesti su isključene"); }
      catch (x) { notifP.checked = !notifP.checked; toast(errText(x)); }
      notifP.disabled = false;
    });
    const mine = h("div", { class: "rows" }, loading()), tabs = h("div", { class: "chips" });
    const settings = h("div", { class: "auth" },
      h("h1", {}, "Moj račun"),
      h("p", {}, session.user.email),
      h("form", { onsubmit: async e => {
        e.preventDefault(); save.disabled = true; err.textContent = "";
        try { await q(sb.from("profili").update({ ime: name.value.trim() }).eq("id", uid())); nameCache.delete(uid()); await loadMe(); renderAccount(); toast("Ime je spremljeno"); }
        catch (x) { err.textContent = errText(x); }
        save.disabled = false;
      } }, h("label", { class: "field", for: "r-ime" }, "Ime koje drugi vide", name), err, h("div", {}, save)),
      avatarEditor(),
      h("label", { class: "check", for: "r-obavijesti" }, notif, h("span", {}, "Pošalji mi e-poruku kad netko odgovori na moju temu na forumu")),
      h("label", { class: "check", for: "r-pretrage" }, notifS, h("span", {}, "Pošalji mi e-poruku kad se pojavi novi oglas za moje spremljene pretrage")),
      h("label", { class: "check", for: "r-poruke" }, notifP, h("span", {}, "Pošalji mi e-poruku kad dobijem novu privatnu poruku")),
      me?.admin ? h("p", {}, h("span", { class: "tag" }, "Administrator"), " Možeš brisati sve objave. ", h("a", { href: "/prijave" }, reportCount ? `Otvorene prijave: ${reportCount}` : "Pregled prijava"), " · ", h("a", { href: "/kalendari" }, "Kalendari događaja"), " · ", h("a", { href: "/duplikati" }, "Duplikati događaja"), " · ", h("a", { href: "/statistika" }, "Statistika"), " · ", h("a", { href: "/novi-modeli" }, "Novi modeli opreme")) : null,
      h("div", { class: "actions" },
        h("a", { class: "btn quiet", href: "/korisnik/" + uid() }, "Moj javni profil"),
        h("a", { class: "btn quiet", href: "/moja-oprema" }, "Moja oprema"),
        h("a", { class: "btn quiet", href: "/zaboravljena-lozinka" }, "Promijeni lozinku"),
        h("button", { class: "btn danger", type: "button", onclick: async () => { await sb.auth.signOut(); go("/"); toast("Odjavljen si"); } }, "Odjavi se")),
      h("details", { class: "danger-zone" }, h("summary", {}, "Izbriši račun"),
        h("p", {}, "Brisanjem računa trajno se brišu tvoj profil, svi oglasi, poslovi, teme, odgovori, ocjene, fotografije, spremljeni oglasi i pretrage. To se ne može poništiti."),
        h("button", { class: "btn confirm", type: "button", onclick: deleteAccount }, "Izbriši moj račun")));
    $("main").replaceChildren(settings, h("section", { class: "stack my-posts" }, h("h2", {}, "Moje objave"), tabs, mine));

    const [pref, og, po, te, ev, sp, pr] = await Promise.all([
      q(sb.from("postavke").select("obavijesti_forum,obavijesti_pretrage").eq("id", uid()).limit(1)).catch(() => []),
      q(sb.from("oglasi").select(OGLAS_JAVNO + ",kontakt").eq("autor", uid()).order("created_at", { ascending: false })),
      q(sb.from("poslovi").select(POSAO_JAVNO + ",kontakt").eq("autor", uid()).order("created_at", { ascending: false })),
      q(sb.from("teme_pregled").select("*").eq("autor", uid()).order("created_at", { ascending: false })),
      q(sb.from("dogadaji").select("*").eq("autor", uid()).order("pocetak", { ascending: false })),
      q(sb.from("spremljeni").select("oglas").order("created_at", { ascending: false })).then(async r => r.length ? q(sb.from("oglasi").select(OGLAS_JAVNO + ",kontakt").in("id", r.map(x => x.oglas))) : []),
      q(sb.from("pretrage").select("*").order("created_at", { ascending: false })),
    ]);
    await loadNames(sp.map(o => o.autor));
    if (!alive()) return;
    notif.checked = pref[0]?.obavijesti_forum ?? true; notif.disabled = false;
    notifS.checked = pref[0]?.obavijesti_pretrage ?? true; notifS.disabled = false;
    hasPoruke().then(async ok => {
      const lbl = notifP.closest("label");
      if (!ok) { lbl?.remove(); return; }
      const [pp] = await q(sb.from("postavke").select("obavijesti_poruke").eq("id", uid()).limit(1)).catch(() => []);
      notifP.checked = pp?.obavijesti_poruke ?? true; notifP.disabled = false;
    });
    const searchRow = p => h("div", { class: "row" }, h("h3", {}, [p.q && `„${p.q}”`, p.kategorija, p.drzava].filter(Boolean).join(" · ")),
      h("div", { class: "value" }, h("button", { class: "btn small danger", type: "button", onclick: async () => {
        try { await q(sb.from("pretrage").delete().eq("id", p.id)); pr.splice(pr.indexOf(p), 1); toast("Pretraga je izbrisana"); redraw(); } catch (x) { toast(errText(x)); }
      } }, "Izbriši")),
      h("div", { class: "meta" }, h("span", {}, "Spremljeno " + date(p.created_at)), p.zadnja_obavijest ? h("span", {}, "Zadnja obavijest " + date(p.zadnja_obavijest)) : null));
    const st = filters.mojeObjave;
    const lists = {
      oglasi: [`Oglasi (${og.length})`, () => og.map(o => expander("o" + o.id, adRow(o), adBody(o))), ["Još nemaš oglasa", "Objavi prvi oglas u Oglasniku."]],
      poslovi: [`Poslovi (${po.length})`, () => po.map(o => expander("p" + o.id, jobRow(o), jobBody(o))), ["Još nemaš poslova", "Objavi posao na Burzi poslova."]],
      teme: [`Teme (${te.length})`, () => te.map(threadRow), ["Još nemaš tema", "Otvori temu na Forumu."]],
      dogadaji: [`Događaji (${ev.length})`, () => ev.map(eventRow), ["Još nemaš događaja", "Dodaj koncert, tečaj ili jam session u Događajima."]],
      spremljeno: [`Spremljeno (${sp.length})`, () => sp.map(o => expander("s" + o.id, adRow(o), adBody(o))), ["Još nemaš spremljenih oglasa", "U oglasu klikni ♡ Spremi."]],
      pretrage: [`Pretrage (${pr.length})`, () => pr.map(searchRow), ["Još nemaš spremljenih pretraga", "U Oglasniku upiši što tražiš i klikni 🔔 Javi mi kad se pojavi novi oglas."]],
    };
    redraw = () => {
      tabs.replaceChildren(...Object.entries(lists).map(([k, [l]]) => h("button", { class: "chip", type: "button", "aria-pressed": String(st.tab === k), onclick: () => { st.tab = k; redraw(); } }, l)));
      const [, items, [et, ex]] = lists[st.tab];
      fill(mine, items(), emptyBox(et, ex));
    };
    redraw();
  },

};

async function squareAvatar(file) {
  let bmp;
  try { bmp = await createImageBitmap(file); }
  catch { throw new UserError("Tu sliku ne mogu otvoriti. Koristi JPG, PNG ili WebP."); }
  const side = Math.min(bmp.width, bmp.height), out = 320;
  const c = document.createElement("canvas"); c.width = c.height = out;
  c.getContext("2d").drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, out, out);
  return new Promise(r => c.toBlob(r, "image/jpeg", 0.85));
}
function avatarEditor() {
  const input = h("input", { id: "r-slika", type: "file", accept: "image/jpeg,image/png,image/webp", hidden: true });
  const pic = h("span", { class: "avatar-slot" }, avatar(uid(), "lg"));
  const status = h("span", { class: "hint" });
  const setPath = async path => {
    const old = me.slika;
    await q(sb.from("profili").update({ slika: path }).eq("id", uid()));
    me.slika = path; avatarCache.set(uid(), path);
    pic.replaceChildren(avatar(uid(), "lg")); renderAccount(); remove.hidden = !path;
    if (old) await removeSlike([old]);
  };
  input.addEventListener("change", async () => {
    const f = input.files[0]; if (!f) return;
    status.textContent = "Spremam…";
    try {
      const blob = await squareAvatar(f);
      const path = `${uid()}/profil/${crypto.randomUUID()}.jpg`;
      await q(sb.storage.from("slike").upload(path, blob, { contentType: "image/jpeg", upsert: false }));
      await setPath(path); toast("Profilna slika je spremljena");
    } catch (e) { toast(errText(e)); }
    status.textContent = ""; input.value = "";
  });
  const remove = h("button", { class: "btn small quiet", type: "button", hidden: !me?.slika, onclick: async () => {
    try { await setPath(null); toast("Profilna slika je uklonjena"); } catch (e) { toast(errText(e)); }
  } }, "Ukloni");
  return h("div", { class: "avatar-edit" }, pic, h("div", { class: "stack-sm" },
    h("strong", {}, "Profilna slika"),
    h("div", { class: "actions" }, h("label", { class: "btn small", for: "r-slika" }, "Odaberi sliku"), remove, input),
    status, h("span", { class: "hint" }, "Slika se izreže u kvadrat. Vidljiva je svima uz tvoje ime.")));
}

function deleteAccount() {
  openForm({ title: "Izbriši račun", submit: "Trajno izbriši račun", done: "Račun je izbrisan",
    fields: [{ name: "potvrda", label: "Za potvrdu upiši IZBRIŠI", required: true, max: 20, hint: "Brišu se profil, sve objave, ocjene i fotografije. To se ne može poništiti." }],
    save: async v => {
      if (v.potvrda.toUpperCase() !== "IZBRIŠI") throw new UserError("Upiši točno riječ IZBRIŠI.");
      const [og, op, ev] = await Promise.all([
        q(sb.from("oglasi").select("slike").eq("autor", uid())),
        q(sb.from("oprema").select("slika").eq("autor", uid())),
        q(sb.from("dogadaji").select("plakat").eq("autor", uid())),
      ]);
      const od = (await hasColumn("odgovori", "slike")) ? await q(sb.from("odgovori").select("slike").eq("autor", uid())) : [];
      const iz = await q(sb.from("izvodaci").select("slika").eq("autor", uid())).catch(() => []);
      const mj = await q(sb.from("mjesta").select("slike").eq("autor", uid())).catch(() => []);
      const paths = [...og.flatMap(o => o.slike || []), ...op.map(o => o.slika), ...ev.map(e => e.plakat), ...od.flatMap(o => o.slike || []), ...iz.map(o => o.slika), ...mj.flatMap(o => o.slike || []), me?.slika].filter(Boolean);
      for (let i = 0; i < paths.length; i += 100) await removeSlike(paths.slice(i, i + 100));
      await q(sb.rpc("obrisi_racun"));
      await sb.auth.signOut();
      go("/");
    } });
}

function legalPage(d) {
  const mail = t => {
    const parts = String(t).split("kontakt@bisstage.com");
    return parts.flatMap((x, i) => i ? [h("a", { href: "mailto:kontakt@bisstage.com" }, "kontakt@bisstage.com"), x] : [x]);
  };
  const block = x => Array.isArray(x) ? h("ul", {}, x.map(li => h("li", {}, mail(li)))) : h("p", {}, mail(x));
  $("main").replaceChildren(h("article", { class: "doc" },
    h("h1", {}, d.naslov), h("p", { class: "updated" }, "Posljednja izmjena: " + d.azurirano), h("p", {}, d.uvod),
    d.odjeljci.flatMap(([title, ...rest]) => [h("h2", {}, title), ...rest.map(block)])));
}

let tsLoad = null;
function loadTurnstile() {
  return tsLoad ||= new Promise((res, rej) => {
    const sc = document.createElement("script");
    sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    sc.async = true; sc.onload = () => res(window.turnstile); sc.onerror = () => { tsLoad = null; rej(new Error("Failed to fetch")); };
    document.head.append(sc);
  });
}

function authPage(title, text, fields, submitLabel, run, links = [], google = true, extra = null) {
  const err = h("p", { class: "err", role: "alert" });
  // Nevidljiva provjera protiv botova (Cloudflare Turnstile), kad je ključ upisan u config.js.
  const cap = CFG.turnstileKljuc && run && fields.some(f => f.name === "email") ? { box: h("div", { class: "captcha" }), token: null, id: null } : null;
  if (cap) loadTurnstile().then(ts => {
    if (!cap.box.isConnected) return;
    cap.id = ts.render(cap.box, { sitekey: CFG.turnstileKljuc, size: "flexible", appearance: "interaction-only", language: "hr",
      callback: t => { cap.token = t; }, "expired-callback": () => { cap.token = null; }, "error-callback": () => { cap.token = null; } });
  }).catch(() => { err.textContent = "Sigurnosna provjera se nije učitala. Osvježi stranicu."; });
  const ok = h("p", { class: "ok", role: "status" });
  const send = submitLabel ? h("button", { class: "btn", type: "submit" }, submitLabel) : null;
  const inputs = fields.map(f => h("label", { class: "field", for: "a-" + f.name }, f.label,
    h("input", { id: "a-" + f.name, name: f.name, type: f.type, autocomplete: f.auto, required: true, minlength: f.min, maxlength: f.max }),
    f.hint ? h("span", { class: "hint" }, f.hint) : null));
  const form = run ? h("form", { onsubmit: async e => {
    e.preventDefault(); send.disabled = true; err.textContent = ""; ok.textContent = "";
    const v = Object.fromEntries([...new FormData(form).entries()].filter(([k]) => !k.startsWith("cf-")).map(([k, x]) => [k, k === "lozinka" ? x : String(x).trim()]));
    if (cap) {
      v.captcha = cap.token || (cap.id != null && window.turnstile?.getResponse(cap.id)) || null;
      if (!v.captcha) { err.textContent = "Sigurnosna provjera još traje. Pričekaj trenutak i pokušaj ponovo."; send.disabled = false; return; }
    }
    try { await run(v, m => { ok.textContent = m; form.reset(); }); }
    catch (x) { console.error(x); err.textContent = errText(x); }
    if (cap && cap.id != null) { try { window.turnstile.reset(cap.id); } catch {} cap.token = null; }
    send.disabled = false;
  } }, inputs, extra, cap?.box, err, ok, h("div", {}, send)) : null;
  const g = google && CFG.googlePrijava ? [h("button", { class: "btn google", type: "button", onclick: async () => {
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/" } });
    if (error) err.textContent = errText(error);
  } }, "Nastavi s Google računom"),
    h("p", { class: "hint" }, "Nastavkom s Google računom potvrđuješ da imaš najmanje 16 godina i prihvaćaš ", h("a", { href: "/uvjeti", target: "_blank" }, "Uvjete korištenja"), " i ",
      h("a", { href: "/privatnost", target: "_blank" }, "Pravila privatnosti"), "."),
    h("div", { class: "or" }, "ili")] : [];
  $("main").replaceChildren(h("div", { class: "auth" }, h("h1", {}, title), h("p", {}, text), ...g, form, h("div", { class: "actions" }, links)));
}

/* ------------------------------------------------------------------ */
/* Usmjeravanje i pokretanje                                           */
/* ------------------------------------------------------------------ */
const NAV_OF = { prostor: "prostori", glazbenik: "glazbenici", dogadaj: "dogadaji", tema: "forum", oprema: "ocjene", oglas: "oglasi", posao: "poslovi", prijava: "account", registracija: "account", racun: "account", prijave: "account", kalendari: "dogadaji", statistika: "account", "uvoz-dogadaja": "dogadaji", duplikati: "dogadaji", "uvoz-opreme": "ocjene", "moja-oprema": "account", "novi-modeli": "ocjene", poruke: "account", razgovor: "account", clanak: "backstage", "uredi-clanak": "backstage" };

const TITLE = "BisStage – glazbeni oglasnik, koncerti, glazbenici i forum";
const SECTION_TITLE = {
  oglasi: "Glazbeni oglasnik – rabljeni i novi instrumenti i oprema | BisStage",
  dogadaji: "Koncerti i glazbeni događaji u Hrvatskoj i regiji | BisStage",
  glazbenici: "Glazbenici i bendovi za svadbe, svirke i zamjene | BisStage",
  prostori: "Prostori za probe, studiji, servisi i glazbene škole | BisStage",
  poslovi: "Poslovi za glazbenike – svirke, angažmani i bendovi | BisStage",
  forum: "Glazbeni forum – pitanja i iskustva glazbenika | BisStage",
  ocjene: "Ocjene glazbene opreme – gitare, pojačala, pedale i mikrofoni | BisStage",
  backstage: "Backstage – savjeti, intervjui i priče za glazbenike | BisStage",
};
function setTitle(t) { document.title = t ? `${t} – BisStage` : TITLE; }

function go(path) {
  if (path !== location.pathname + location.search) history.pushState(null, "", path);
  route();
}

// Stare adrese s # (npr. #oglas-<id>, #forum) prebacuju se na prave putanje.
function legacyHash() {
  const h = location.hash.slice(1);
  if (!h) return null;
  const m = h.match(/^(tema|oprema|oglas|posao|dogadaj)-([0-9a-f-]{36})$/);
  if (m) return `/${m[1]}/${m[2]}`;
  if (h === "pocetna") return "/";
  return views[h] ? "/" + h : null;
}

async function route(keepScroll) {
  const token = ++navToken;
  const alive = () => token === navToken;
  const raw = location.pathname.replace(/^\/+|\/+$/g, "") || "pocetna";
  const m = raw.match(/^(tema|oprema|oglas|posao|korisnik|dogadaj|glazbenik|prostor|razgovor|clanak)\/([0-9a-f-]{36})$/);
  const name = m ? m[1] : views[raw] ? raw : "pocetna";
  redraw = () => {};
  if (!keepScroll) open.clear(); // prelaskom na drugi dio stranice otvoreni oglasi se zatvaraju
  setTitle(null);
  if (SECTION_TITLE[name]) document.title = SECTION_TITLE[name];
  if (name !== "pocetna") $("hero").replaceChildren();
  $("top").classList.remove("open"); $("menu-btn").setAttribute("aria-expanded", "false");
  const navName = NAV_OF[name] || name;
  document.documentElement.dataset.sec = navName; // boja dijela kao na pedali početne (styles.css)
  document.querySelectorAll("#nav a").forEach(a => a.getAttribute("href") === "/" + navName ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  navName === "account" ? $("account").setAttribute("aria-current", "page") : $("account").removeAttribute("aria-current");
  markBottomNav();
  const y = window.scrollY;
  try { await views[name](m && m[2], alive); }
  catch (e) {
    console.error(e);
    if (alive()) $("main").replaceChildren(emptyBox("Stranica se nije učitala", errText(e)));
  }
  if (alive()) window.scrollTo(0, keepScroll ? y : 0);
}
function refresh() { route(true); }

const savedAds = new Set();
async function loadSaved() {
  savedAds.clear();
  if (!session) return;
  const rows = await q(sb.from("spremljeni").select("oglas")).catch(() => []);
  rows.forEach(r => savedAds.add(r.oglas));
}
async function loadMe() {
  if (!session) { me = null; savedAds.clear(); return; }
  await loadSaved();
  const rows = await q(sb.from("profili").select("id,ime,admin,slika").eq("id", session.user.id).limit(1)).catch(() => []);
  me = rows[0] || { id: session.user.id, ime: "Član", admin: false, slika: null };
  nameCache.set(me.id, me.ime); avatarCache.set(me.id, me.slika || null);
}
let reportCount = 0;
async function updateReportCount() {
  if (!me?.admin) { reportCount = 0; return; }
  const { count } = await sb.from("prijave").select("id", { count: "exact", head: true }).eq("rijeseno", false);
  reportCount = count || 0;
  renderAccount();
}
function renderAccount() {
  const a = $("account");
  a.classList.toggle("login", !session);
  if (session) { a.replaceChildren(me ? avatar(me.id) : "", (me?.ime || "Moj račun") + (reportCount ? " · " + plural(reportCount, "prijava", "prijave", "prijava") : "")); a.href = reportCount ? "/prijave" : "/racun"; }
  else { a.textContent = "Prijava"; a.href = "/prijava"; }
  renderBottomNav();
}


async function boot() {
  if (!window.supabase?.createClient || !CFG.supabaseUrl) {
    $("main").replaceChildren(emptyBox("Stranica se nije učitala", "Provjeri internet i osvježi stranicu."));
    return;
  }
  sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } });
  const params = new URLSearchParams(location.search);
  const { data } = await sb.auth.getSession();
  session = data.session;
  const legacy = legacyHash();
  if (params.get("reset")) history.replaceState(null, "", "/nova-lozinka");
  else if (legacy) history.replaceState(null, "", legacy);
  else if (location.pathname === "/uredi-clanak" && /^\?id=[0-9a-f-]{36}$/.test(location.search)) history.replaceState(null, "", location.pathname + location.search);
  else if (location.search || location.hash) history.replaceState(null, "", location.pathname);
  if (params.get("error_description")) toast("Poveznica nije valjana ili je istekla. Zatraži novu.");
  hasGearLink().then(ok => { if (ok && !OGLAS_JAVNO.includes(",oprema")) OGLAS_JAVNO += ",oprema"; });
  await loadMe();
  renderAccount();
  updateReportCount().catch(() => {});
  updateMsgCount().catch(() => {});
  setTimeout(() => fixThumbs().catch(() => {}), 4000);
  setInterval(() => { if (!document.hidden) updateMsgCount().catch(() => {}); }, 60000);
  sb.auth.onAuthStateChange((event, s) => {
    if (event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED") { session = s; return; }
    setTimeout(async () => {
      session = s; qCache.clear();
      await loadMe();
      renderAccount();
      updateReportCount().catch(() => {});
      updateMsgCount().catch(() => {});
      if (event === "PASSWORD_RECOVERY") { go("/nova-lozinka"); return; }
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") refresh();
      if (event === "SIGNED_IN") setTimeout(welcome, 1200);
    }, 0);
  });
  addEventListener("popstate", () => route());
  let installEvt = null;
  // Izbornik na mobitelu
  $("menu-btn").onclick = () => { const o = $("top").classList.toggle("open"); $("menu-btn").setAttribute("aria-expanded", String(o)); };
  // Gumb "Natrag na vrh": pojavi se kad se stranica spusti više od dva zaslona.
  const top = h("button", { class: "to-top", type: "button", "aria-label": "Natrag na vrh", title: "Natrag na vrh", hidden: true,
    onclick: () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }) });
  top.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.append(top);
  let topTick = false;
  addEventListener("scroll", () => {
    if (topTick) return; topTick = true;
    requestAnimationFrame(() => { top.hidden = scrollY < innerHeight * 2; topTick = false; });
  }, { passive: true });
  // Instalacija kao aplikacija. Android/računalo: preglednik javi "beforeinstallprompt".
  // iPhone/iPad (Safari) to ne podržava, pa tamo pokažemo upute "Dodaj na početni zaslon".
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const INSTALL_KEY = "bisstage-instalacija";
  const installLater = () => { try { localStorage.setItem(INSTALL_KEY, String(Date.now())); } catch {} };
  const installSnoozed = () => { try { return Date.now() - Number(localStorage.getItem(INSTALL_KEY) || 0) < 30 * 864e5; } catch { return false; } };
  let banner = null;
  const hideInstall = () => { const b = $("install"); if (b) b.hidden = true; banner?.remove(); banner = null; };
  const iosHelp = () => {
    const dlg = $("dlg") || document.body.appendChild(h("dialog", { id: "dlg" }));
    const share = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Dijeli"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
    const plus = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-label="Dodaj"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
    const step = (n, html) => { const li = h("li", {}, h("span", { class: "ios-n" }, String(n)), h("span", {})); li.lastChild.innerHTML = html; return li; };
    dlg.replaceChildren(h("form", { method: "dialog", class: "ios-help" },
      h("h2", {}, "Instaliraj BisStage na iPhone"),
      h("ol", {},
        step(1, `U Safariju dodirni gumb <b>Dijeli</b> ${share} (dolje na sredini ili gore desno).`),
        step(2, `Pomakni se dolje i odaberi <b>Dodaj na početni zaslon</b> ${plus}.`),
        step(3, "Dodirni <b>Dodaj</b>. BisStage se otvara ikonom s početnog zaslona, preko cijelog ekrana, kao prava aplikacija.")),
      h("p", { class: "hint" }, "Ako koristiš Chrome ili neki drugi preglednik na iPhoneu, gumb Dijeli je u izborniku adresne trake."),
      h("div", { class: "actions" }, h("button", { class: "btn", value: "ok" }, "U redu"))));
    dlg.showModal();
  };
  const doInstall = async () => {
    if (ios && !installEvt) { iosHelp(); return; }
    if (!installEvt) return;
    installEvt.prompt();
    const { outcome } = await installEvt.userChoice.catch(() => ({}));
    if (outcome === "accepted") { hideInstall(); toast("BisStage je dodan na početni zaslon"); }
    else installLater();
    installEvt = null;
  };
  const showBanner = () => {
    if (banner || standalone || installSnoozed() || !matchMedia("(max-width: 760px)").matches) return;
    banner = h("aside", { class: "install-bar", role: "region", "aria-label": "Instaliraj aplikaciju" },
      h("img", { src: "/icons/icon-192.png?v=2", width: 44, height: 44, alt: "" }),
      h("div", {}, h("b", {}, "BisStage kao aplikacija"), h("span", {}, "Brže otvaranje, ikona na početnom zaslonu")),
      h("button", { class: "btn small", type: "button", onclick: doInstall }, ios ? "Kako?" : "Instaliraj"),
      h("button", { class: "install-x", type: "button", "aria-label": "Zatvori", onclick: () => { installLater(); banner.remove(); banner = null; } }, "×"));
    document.body.append(banner);
  };
  if (!standalone) {
    addEventListener("beforeinstallprompt", e => {
      e.preventDefault(); installEvt = e;
      const b = $("install"); if (b) b.hidden = false;
      setTimeout(showBanner, 4000);
    });
    if (ios) { const b = $("install"); if (b) b.hidden = false; setTimeout(showBanner, 4000); }
  }
  $("install")?.addEventListener("click", doInstall);
  addEventListener("appinstalled", hideInstall);
  addEventListener("hashchange", () => { const l = legacyHash(); if (l) { history.replaceState(null, "", l); route(); } });
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download") || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || /\.[a-z0-9]+$/i.test(u.pathname)) return;
    e.preventDefault();
    if (a.closest("dialog")) a.closest("dialog").close();
    go(u.pathname + u.search);
  });
  route();
  setTimeout(welcome, 1500);
}
boot();
