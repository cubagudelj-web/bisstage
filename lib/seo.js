// Zajednički kod za Cloudflare Pages Functions: priprema stranice s pravim
// naslovom, opisom i slikom za tražilice i pregled pri dijeljenju (WhatsApp, Facebook...).
// Koristi samo javni ključ i javne stupce, iste koje vidi i neprijavljeni posjetitelj.

export const SUPA = "https://livgzretoteimhcwocvk.supabase.co";
export const KEY = "sb_publishable_NyRP3eh3NfSww1sM0yYh5w_ILarcC21";

export const CSP = "default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; style-src 'self'; font-src 'self'; img-src 'self' data: blob: https://livgzretoteimhcwocvk.supabase.co; connect-src 'self' https://livgzretoteimhcwocvk.supabase.co wss://livgzretoteimhcwocvk.supabase.co https://cloudflareinsights.com; frame-src https://www.youtube-nocookie.com https://www.google.com https://challenges.cloudflare.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const CURS = { EUR: "€", KM: "KM", RSD: "RSD", MKD: "MKD" };

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clip = (s, n) => { const t = String(s ?? "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t; };
const imgUrl = path => `${SUPA}/storage/v1/object/public/slike/${String(path).split("/").map(encodeURIComponent).join("/")}`;

export async function rest(path, fetchImpl = fetch) {
  // Baza mora odgovoriti brzo; inače šaljemo stranicu bez popisa, da posjetitelj ne čeka.
  const signal = typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(1500) : undefined;
  const r = await fetchImpl(`${SUPA}/rest/v1/${path}`, { headers: { apikey: KEY, Accept: "application/json" }, signal });
  if (!r.ok) return null;
  return r.json();
}

// Opisi pojedinih vrsta stranica: koji se podaci čitaju i kako se slaže tekst.
export const KINDS = {
  oglas: {
    path: id => `oglasi?id=eq.${id}&select=naslov,opis,cijena,valuta,grad,drzava,kategorija,stanje,slike`,
    meta: o => ({
      // Cijena i grad u naslovu: vide se odmah u pregledu na WhatsAppu i Facebooku.
      title: o.naslov,
      get shareTitle() { return `${o.naslov} – ${this.price}${o.grad ? ", " + o.grad : ""}`; },
      price: o.cijena == null ? "Po dogovoru" : `${Number(o.cijena).toLocaleString("hr-HR")} ${CURS[o.valuta] || ""}`.trim(),
      get description() { return clip(`${this.price} · ${o.stanje} · ${[o.grad, o.drzava].filter(Boolean).join(", ")}. ${o.opis}`, 200); },
      image: o.slike?.length ? imgUrl(o.slike[0]) : null,
      body: `${o.kategorija} · ${o.stanje} · ${[o.grad, o.drzava].filter(Boolean).join(", ")}\n\n${o.opis}`,
    }),
  },
  posao: {
    path: id => `poslovi?id=eq.${id}&select=naslov,opis,vrsta,honorar,grad,drzava`,
    meta: o => ({
      title: o.naslov,
      description: clip(`${o.vrsta} · ${[o.grad, o.drzava].filter(Boolean).join(", ")} · ${o.honorar || "Honorar po dogovoru"}. ${o.opis}`, 200),
      image: null,
      body: `${o.vrsta} · ${[o.grad, o.drzava].filter(Boolean).join(", ")} · ${o.honorar || "Honorar po dogovoru"}\n\n${o.opis}`,
    }),
  },
  tema: {
    path: id => `teme_pregled?id=eq.${id}&select=naslov,tekst,kategorija,broj_odgovora`,
    meta: o => ({
      title: o.naslov,
      description: clip(`Forum · ${o.kategorija} · ${o.broj_odgovora ?? 0} odg. ${o.tekst}`, 200),
      image: null,
      body: `Forum · ${o.kategorija}\n\n${o.tekst}`,
    }),
  },
  dogadaj: {
    path: id => `dogadaji?id=eq.${id}&select=naziv,vrsta,pocetak,mjesto,grad,drzava,ulaz,opis,plakat`,
    meta: o => {
      const d = new Date(o.pocetak);
      const when = d.toLocaleString("hr-HR", { timeZone: "Europe/Zagreb", weekday: "long", day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
      const where = [o.mjesto, o.grad, o.drzava].filter(Boolean).join(", ");
      return {
        title: o.naziv,
        description: clip(`${o.vrsta} · ${when} · ${where}${o.ulaz ? " · " + o.ulaz : ""}. ${o.opis}`, 200),
        image: o.plakat ? imgUrl(o.plakat) : null,
        body: `${o.vrsta} · ${when}\n${where}${o.ulaz ? "\nUlaz: " + o.ulaz : ""}\n\n${o.opis}`,
      };
    },
  },
  clanak: {
    path: id => `clanci?id=eq.${id}&objavljeno=eq.true&select=naslov,sazetak,kategorija,tekst,slika`,
    meta: o => {
      const plain = String(o.tekst || "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*#>]/g, "");
      return {
        title: o.naslov,
        description: clip(o.sazetak || plain.replace(/\s+/g, " "), 200),
        image: o.slika ? imgUrl(o.slika) : null,
        body: `Backstage · ${o.kategorija}\n\n${o.sazetak ? o.sazetak + "\n\n" : ""}${clip(plain, 6000)}`,
      };
    },
  },
  prostor: {
    path: id => `mjesta?id=eq.${id}&select=naziv,vrsta,adresa,grad,drzava,opis,cijena,radno_vrijeme,slike`,
    meta: o => {
      const where = [o.adresa, o.grad, o.drzava].filter(Boolean).join(", ");
      return {
        title: `${o.naziv} – ${o.vrsta.toLowerCase()}, ${o.grad}`,
        description: clip(`${o.vrsta} · ${where}${o.cijena ? " · " + o.cijena : ""}. ${o.opis}`, 200),
        image: o.slike?.length ? imgUrl(o.slike[0]) : null,
        body: `${o.vrsta} · ${where}${o.radno_vrijeme ? "\nRadno vrijeme: " + o.radno_vrijeme : ""}${o.cijena ? "\nCijena: " + o.cijena : ""}\n\n${o.opis}`,
      };
    },
  },
  glazbenik: {
    path: id => `izvodaci?id=eq.${id}&select=naziv,vrsta,instrumenti,zanrovi,dostupno,grad,drzava,opis,cijena,slika`,
    meta: o => {
      const where = [o.grad, o.drzava].filter(Boolean).join(", ");
      const what = [o.vrsta, (o.instrumenti || []).join(", "), where].filter(Boolean).join(" · ");
      return {
        title: `${o.naziv} – ${o.vrsta === "Bend ili sastav" ? "bend" : o.vrsta === "Solo izvođač" ? "solo izvođač" : (o.instrumenti?.[0] || "glazbenik").toLowerCase()}, ${o.grad}`,
        description: clip(`${what}${o.zanrovi?.length ? " · " + o.zanrovi.join(", ") : ""}${o.cijena ? " · " + o.cijena : ""}. ${o.opis}`, 200),
        image: o.slika ? imgUrl(o.slika) : null,
        body: `${what}${o.dostupno?.length ? "\nDostupan za: " + o.dostupno.join(", ") : ""}\n\n${o.opis}`,
      };
    },
  },
  oprema: {
    path: id => `oprema_pregled?id=eq.${id}&select=naziv,kategorija,broj_ocjena,prosjek,slika`,
    meta: o => {
      const score = o.broj_ocjena ? `Prosječna ocjena ${Number(o.prosjek).toLocaleString("hr-HR", { maximumFractionDigits: 1 })}/5 (${o.broj_ocjena})` : "Još nema ocjena";
      return { title: `${o.naziv} – ocjene i iskustva`, description: `${o.kategorija} · ${score}. Iskustva glazbenika na BisStageu.`, image: o.slika ? imgUrl(o.slika) : null, body: `${o.kategorija} · ${score}` };
    },
  },
};

// Zamijeni blok <!--meta-->...<!--/meta--> i početni sadržaj stranice.
export function render(html, m, url) {
  const title = `${m.title} – BisStage`;
  const image = m.image || new URL("/og.png?v=2", url).href;
  const head = `<!--meta-->
<title>${esc(title)}</title>
<meta name="description" content="${esc(m.description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:site_name" content="BisStage">
<meta property="og:title" content="${esc(m.shareTitle || m.title)}">
<meta property="og:description" content="${esc(m.description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:alt" content="${esc(m.title)}">
<meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary_large_image">
<!--/meta-->`;
  const body = `<article class="doc"><h1>${esc(m.title)}</h1>${m.price ? `<p><strong>${esc(m.price)}</strong></p>` : ""}<p class="prose">${esc(clip(m.body, 1200))}</p></article>`;
  return html
    // Zamjena kroz funkciju: znakovi poput "$&" iz naslova objave ostaju obični tekst.
    .replace(/<!--meta-->[\s\S]*?<!--\/meta-->/, () => head)
    .replace('<main class="wrap" id="main"><div class="empty">Učitavam…</div></main>', () => `<main class="wrap" id="main">${body}</main>`);
}

export const securityHeaders = {
  "Content-Security-Policy": CSP,
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

// Rubrike (popisi): vlastiti naslov i opis za Google te kratak uvod s najnovijim objavama,
// da tražilica odmah vidi o čemu je stranica i ima poveznice do pojedinih objava.
const placeOf = o => [o.grad, o.drzava].filter(Boolean).join(", ");
export const SECTIONS = {
  oglasi: {
    title: "Glazbeni oglasnik – rabljeni i novi instrumenti i oprema | BisStage",
    description: "Besplatni glazbeni oglasnik za Hrvatsku i regiju: gitare, bas gitare, pojačala, bubnjevi, klavijature, harmonike, tamburice, mikrofoni i ozvučenje. Kupi ili prodaj bez provizije.",
    h1: "Glazbeni oglasnik",
    intro: "Kupi i prodaj instrumente i glazbenu opremu, novu i rabljenu: akustične i električne gitare, bas gitare, gitarske pedale i pojačala, bubnjeve, klavijature, harmonike, tamburice, gudačke i puhačke instrumente, mikrofone, ozvučenje i studijsku opremu. Objava oglasa je besplatna, bez provizije.",
    list: now => `oglasi?select=id,naslov,cijena,valuta,grad,drzava&prodano=eq.false&istjece=gt.${now}&order=created_at.desc&limit=40`,
    item: o => [`/oglas/${o.id}`, `${o.naslov}${o.cijena != null ? ` – ${Number(o.cijena).toLocaleString("hr-HR")} ${CURS[o.valuta] || ""}`.trimEnd() : ""}${o.grad ? ", " + o.grad : ""}`],
    listTitle: "Najnoviji oglasi",
  },
  dogadaji: {
    title: "Koncerti i glazbeni događaji u Hrvatskoj i regiji | BisStage",
    description: "Kalendar koncerata, festivala, jam sessiona, audicija i glazbenih radionica u Hrvatskoj, Sloveniji, BiH, Srbiji, Crnoj Gori i Sjevernoj Makedoniji, s cijenama ulaznica.",
    h1: "Koncerti i glazbeni događaji",
    intro: "Koncerti, festivali, jam sessioni, audicije, natjecanja, sajmovi opreme i glazbeni tečajevi u Hrvatskoj i regiji: Zagreb, Split, Rijeka, Osijek, Zadar, Ljubljana, Sarajevo, Beograd, Podgorica i Skopje. Kalendar se obnavlja svaki tjedan.",
    list: now => `dogadaji?select=id,naziv,pocetak,grad&pocetak=gte.${now}&order=pocetak.asc&limit=60`,
    item: o => [`/dogadaj/${o.id}`, `${o.naziv} – ${new Date(o.pocetak).toLocaleDateString("hr-HR", { timeZone: "Europe/Zagreb", day: "numeric", month: "numeric", year: "numeric" })}${o.grad ? ", " + o.grad : ""}`],
    listTitle: "Nadolazeći događaji",
  },
  glazbenici: {
    title: "Glazbenici i bendovi za svadbe, svirke i zamjene | BisStage",
    description: "Imenik glazbenika, solo izvođača i bendova iz Hrvatske i regije. Nađi bend za svadbu ili proslavu, zamjenu za svirku, člana benda ili učitelja glazbe.",
    h1: "Glazbenici i bendovi",
    intro: "Imenik glazbenika, solo izvođača i bendova iz Hrvatske i regije. Ovdje možeš pronaći bend za svadbu ili proslavu, glazbenika za zamjenu, člana za svoj bend, studijskog glazbenika ili učitelja glazbe. Glazbenici svoj profil dodaju besplatno.",
    list: () => `izvodaci?select=id,naziv,vrsta,grad,drzava&order=updated_at.desc&limit=60`,
    item: o => [`/glazbenik/${o.id}`, `${o.naziv} – ${String(o.vrsta || "").replace(/ \(.*\)$/, "").toLowerCase()}${o.grad ? ", " + o.grad : ""}`],
    listTitle: "Profili",
  },
  prostori: {
    title: "Prostori za probe, studiji, servisi i glazbene škole | BisStage",
    description: "Prostori za probe, glazbeni studiji, servisi instrumenata, glazbene trgovine, najam opreme i glazbene škole u Hrvatskoj i regiji, s adresama i kontaktima.",
    h1: "Prostori i usluge za glazbenike",
    intro: "Prostori za probe, studiji za snimanje, servisi instrumenata, glazbene trgovine, najam ozvučenja i opreme te glazbene škole u Hrvatskoj i regiji, s adresom, radnim vremenom i kontaktom.",
    list: () => `mjesta?select=id,naziv,vrsta,grad&order=created_at.desc&limit=60`,
    item: o => [`/prostor/${o.id}`, `${o.naziv} – ${String(o.vrsta || "").toLowerCase()}${o.grad ? ", " + o.grad : ""}`],
    listTitle: "Prostori i usluge",
  },
  poslovi: {
    title: "Poslovi za glazbenike – svirke, angažmani i bendovi | BisStage",
    description: "Burza poslova za glazbenike iz Hrvatske i regije: svirke, angažmani, snimanja, poduka i bendovi koji traže člana.",
    h1: "Poslovi za glazbenike",
    intro: "Svirke, angažmani, zamjene, studijska snimanja, poduka i bendovi koji traže pjevača, gitarista, basista, bubnjara ili klavijaturista. Objava posla je besplatna.",
    list: () => `poslovi?select=id,naslov,grad&order=created_at.desc&limit=40`,
    item: o => [`/posao/${o.id}`, `${o.naslov}${o.grad ? ", " + o.grad : ""}`],
    listTitle: "Najnoviji poslovi",
  },
  forum: {
    title: "Glazbeni forum – pitanja i iskustva glazbenika | BisStage",
    description: "Forum za glazbenike iz Hrvatske i regije: oprema, instrumenti, snimanje, svirke, bendovi i glazbena teorija.",
    h1: "Glazbeni forum",
    intro: "Forum za glazbenike iz Hrvatske i regije. Pitaj kolege i podijeli iskustvo o instrumentima, opremi, snimanju, ozvučenju, svirkama, bendovima i glazbenoj teoriji.",
    list: () => `teme_pregled?select=id,naslov,broj_odgovora&order=created_at.desc&limit=40`,
    item: o => [`/tema/${o.id}`, `${o.naslov} (${o.broj_odgovora ?? 0} odg.)`],
    listTitle: "Najnovije teme",
  },
  backstage: {
    title: "Backstage – savjeti, intervjui i priče za glazbenike | BisStage",
    description: "Savjeti, intervjui i priče sa scene za glazbenike iz Hrvatske i regije: oprema, svirke, svadbe, natjecanja i glazbena edukacija.",
    h1: "Backstage",
    intro: "Savjeti, intervjui i priče sa scene za glazbenike iz Hrvatske i regije: kako odabrati opremu, koliko naplatiti svirku, kako se pripremiti za natjecanje i što se događa na sceni.",
    list: () => `clanci?select=id,naslov,kategorija&objavljeno=eq.true&order=objavljeno_at.desc&limit=60`,
    item: o => [`/clanak/${o.id}`, `${o.naslov} (${o.kategorija})`],
    listTitle: "Članci",
  },
  ocjene: {
    title: "Ocjene glazbene opreme – gitare, pojačala, pedale i mikrofoni | BisStage",
    description: "Ocjene i iskustva glazbenika s instrumentima i opremom: gitare, bas gitare, pojačala, pedale, bubnjevi, klavijature, harmonike, mikrofoni i ozvučenje.",
    h1: "Ocjene instrumenata i opreme",
    intro: "Iskustva glazbenika s instrumentima i opremom: zvuk, kvaliteta izrade i omjer cijene i kvalitete za gitare, bas gitare, pojačala, pedale, bubnjeve, klavijature, harmonike, mikrofone, ozvučenje i studijsku opremu.",
    list: () => `oprema_pregled?select=id,naziv,kategorija,broj_ocjena&order=broj_ocjena.desc.nullslast&limit=60`,
    item: o => [`/oprema/${o.id}`, `${o.naziv} – ${String(o.kategorija || "").toLowerCase()}${o.broj_ocjena ? ` (${o.broj_ocjena} ocj.)` : ""}`],
    listTitle: "Oprema",
  },
};

export function renderSection(html, s, rows, url) {
  const head = `<!--meta-->
<title>${esc(s.title)}</title>
<meta name="description" content="${esc(s.description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:site_name" content="BisStage">
<meta property="og:title" content="${esc(s.title)}">
<meta property="og:description" content="${esc(s.description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${esc(new URL("/og.png?v=2", url).href)}">
<meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary_large_image">
<!--/meta-->`;
  const items = (rows || []).map(s.item).map(([href, text]) => `<li><a href="${esc(href)}">${esc(clip(text, 140))}</a></li>`).join("");
  const body = `<article class="doc"><h1>${esc(s.h1)}</h1><p class="prose">${esc(s.intro)}</p>${items ? `<h2>${esc(s.listTitle)}</h2><ul>${items}</ul>` : ""}</article>`;
  return html
    // Zamjena kroz funkciju: znakovi poput "$&" iz naslova objave ostaju obični tekst.
    .replace(/<!--meta-->[\s\S]*?<!--\/meta-->/, () => head)
    .replace('<main class="wrap" id="main"><div class="empty">Učitavam…</div></main>', () => `<main class="wrap" id="main">${body}</main>`);
}

// Gotove stranice čuvaju se 5 minuta u Cloudflareovoj predmemoriji, pa idući posjetitelj ne čeka bazu.
const EDGE_TTL = 300;
async function cached(context, build) {
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const url = new URL(context.request.url); url.hash = "";
  const key = new Request(url.href, { method: "GET" });
  if (cache) { const hit = await cache.match(key).catch(() => null); if (hit) return hit; }
  const res = await build();
  if (cache && res.status === 200) {
    const copy = new Response(res.clone().body, res);
    copy.headers.set("Cache-Control", `public, max-age=0, s-maxage=${EDGE_TTL}`);
    const put = cache.put(key, copy).catch(() => {});
    if (context.waitUntil) context.waitUntil(put);
  }
  return res;
}

// Obrađuje zahtjev za /oglasi, /dogadaji, /glazbenici... (popisi rubrika).
export async function handleSection(name, context, fetchImpl = fetch) {
  return cached(context, () => buildSection(name, context, fetchImpl));
}
async function buildSection(name, context, fetchImpl) {
  const { request, env } = context;
  const page = await env.ASSETS.fetch(new URL("/", request.url));
  const html = await page.text();
  const headers = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", ...securityHeaders };
  const s = SECTIONS[name];
  const url = new URL(request.url); url.search = ""; url.hash = "";
  let rows = null;
  try { rows = await rest(s.list(new Date().toISOString()), fetchImpl); } catch (e) { /* bez popisa */ }
  return new Response(renderSection(html, s, rows, url.href), { status: 200, headers });
}

// Obrađuje zahtjev za /oglas/<id>, /posao/<id>, /tema/<id> i /oprema/<id>.
export async function handle(kind, context, fetchImpl = fetch) {
  return cached(context, () => buildDetail(kind, context, fetchImpl));
}
async function buildDetail(kind, context, fetchImpl) {
  const { request, env, params } = context;
  const page = await env.ASSETS.fetch(new URL("/", request.url));
  const html = await page.text();
  const headers = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", ...securityHeaders };
  const id = String(params.id || "").toLowerCase();
  let out = html;
  if (UUID.test(id)) {
    try {
      const rows = await rest(KINDS[kind].path(id), fetchImpl);
      if (rows && rows[0]) {
        const url = new URL(request.url); url.search = ""; url.hash = "";
        out = render(html, KINDS[kind].meta(rows[0]), url.href);
      }
    } catch (e) { /* ako baza ne odgovori, šaljemo običnu stranicu */ }
  }
  return new Response(out, { status: 200, headers });
}
