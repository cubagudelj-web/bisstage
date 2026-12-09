// Sadržaj s korisnikova prijedloga; "novo u 7 dana" su primjeri brojki.
window.P = {
  dijelovi: [ // [naziv, ukupno, novo u 7 dana, riječ za novo]
    ["Oglasnik", "3 oglasa", 3, "nova oglasa"],
    ["Burza poslova", "svirke i poduka", 0, "novih poslova"],
    ["Forum", "21 tema", 5, "novih tema"],
    ["Ocjene opreme", "188 modela", 2, "nove ocjene"],
    ["Događaji", "4 večeras", 14, "novih događaja"],
  ],
  veceras: [["18:30", "Subotica", "Audicija crkvenog hora Sveti Roman"], ["19:30", "Ljubljana", "SMS 3: Podobe"], ["20:00", "Skopje", "Hatidže Salieva: Četiri godišnja doba"], ["20:00", "Novi Sad", "Niški simfonijski orkestar, solist Stefan Milenković"]],
  oglasi: [["mikrofon", "50 €", "Shure Beta 58A", "Mikrofoni, korišteno, Split"], ["gitara", "700 €", "Cordoba Stage Natural Amber", "Akustične gitare, korišteno, Zmijavci"], ["torba", "300 €", "Squier Contemporary Jazz Bass HH", "Bas gitare, korišteno, Zmijavci"]],
  forum: [["Kako vježbati bas gitaru?", "Tehnika i vježbanje"], ["Koliko košta snimanje pjesme u studiju?", "Mikrofoni i snimanje"], ["Koji koncert vam je ove godine bio najbolji?", "Koncerti i festivali"]],
  ocjene: [["5,0", "Radial J48", "Ozvučenje", ["5,0", "5,0", "5,0"], "radial-j48.svg"], ["4,7", "Focusrite Clarett 8Pre USB", "Studijska oprema", ["4,0", "5,0", "5,0"], "focusrite-8pre.svg"]],
};
P.$ = id => document.getElementById(id);
P.common = () => {
  P.$("nav").innerHTML = ["Oglasnik", "Burza poslova", "Forum", "Ocjene opreme", "Događaji"].map(n => `<a href="#">${n}</a>`).join("");
  P.$("veceras").innerHTML = P.veceras.map(v => `<li><time>${v[0]}</time><span><b>${v[1]}</b> ${v[2]}</span></li>`).join("");
  P.$("oglasi").innerHTML = P.oglasi.map((o, i) => `<a class="ad paper tape" href="#"><img src="slike/${o[0]}.jpg" alt="${o[2]}" width="300" height="300"><span class="price caps">${o[1]}</span><b>${o[2]}</b><span>${o[3]}</span></a>`).join("") +
    `<div class="cta paper tape tilt-r"><h3 class="caps">Tražiš bend? Treba ti zamjena?</h3><p>Na Burzi poslova još nema oglasa. Budi prvi: basist za subotu, sati gitare, svirka na svadbi.</p><a class="btn" href="#">Objavi posao</a></div>`;
  P.$("forum").innerHTML = P.forum.map(f => `<li class="q"><a href="#"><b>${f[0]}</b><span><strong>Bez odgovora</strong>, ${f[1]}</span></a></li>`).join("");
  P.$("ocjene").innerHTML = P.ocjene.map(g => `<li><span class="score caps">${g[0]}<small>1 ocjena</small></span>${g[4] ? `<img class="gimg" src="slike/${g[4]}" alt="" width="56" height="56">` : ""}<b>${g[1]}</b><span>${g[2]}</span><span class="sub">Zvuk <i>${g[3][0]}</i> Izrada <i>${g[3][1]}</i> Vrijednost <i>${g[3][2]}</i></span></li>`).join("");
};
// Zajednički HTML (zaglavlje, bilješke, ploča, podnožje) da tri varijante ostanu iste osim dijela koji se razlikuje.
P.shell = (variant, heroExtra, afterHero = "") => `
<header class="top"><div class="wrap"><a class="brand" href="#">BisStage</a><nav class="nav" id="nav" aria-label="Glavni izbornik"></nav><a class="login" href="#">Prijava</a></div></header>
<main>
  <section class="band"><div class="wrap hero">
    <div class="poster paper tilt-l">
      <p class="pre">BisStage predstavlja</p>
      <h1 class="caps">Sviraš? Ovo je tvoja pozornica.</h1>
      ${heroExtra}
      <p class="region"><b class="caps">Hrvatska i regija</b><span>Od Splita do Skopja: oprema, svirke i koncerti iz cijele regije.</span></p>
    </div>
    <div class="notes">
      <div class="note free paper tape tilt-r"><h2 class="caps">Ulaz slobodan</h2><p>Objava oglasa, posla i pitanja je besplatna.</p>
        <form class="search" role="search" onsubmit="return false"><input type="search" placeholder="Fender, pianino, Split…" aria-label="Pretraži oglase"><button class="btn" type="submit">Traži</button></form>
        <a class="alt" href="#">Ili objavi svoj oglas</a></div>
      <div class="note tonight paper tilt-l"><h2 class="caps">Večeras</h2><ul id="veceras"></ul><a class="all" href="#">Svi događaji</a></div>
    </div>
  </div>${afterHero}</section>
  <div class="wrap board-sec">
    <div class="sec-head"><h2>Na oglasnoj ploči</h2><a href="#">Svi oglasi</a></div>
    <div class="ads" id="oglasi"></div>
    <div class="pair">
      <div class="paper tape tilt-l"><h2>Na forumu pitaju</h2><ul id="forum"></ul></div>
      <div class="paper tape tilt-r"><h2>Najbolje ocijenjena oprema</h2><ul class="gear" id="ocjene"></ul></div>
    </div>
  </div>
</main>
<footer><div class="wrap"><span>© 2026 BisStage. Zajednica glazbenika iz Hrvatske i regije. <span class="sample">${variant}</span></span><nav><a href="#">Uvjeti korištenja</a><a href="#">Pravila privatnosti</a><a href="#">kontakt@bisstage.com</a><a href="#">Facebook</a><a href="#">Instagram</a></nav></div></footer>`;
