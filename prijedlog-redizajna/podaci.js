// Primjeri sadržaja, isti za sve prijedloge. Na pravoj stranici dolaze iz baze.
window.BS = {
  nav: [["Oglasnik", "oglasi"], ["Burza poslova", "poslovi"], ["Glazbenici", "glazbenici"], ["Forum", "forum"], ["Ocjene opreme", "ocjene"], ["Događaji", "dogadaji"], ["Prostori i usluge", "prostori"]],
  // [naziv, broj novih u 7 dana, riječ, opis]
  kanali: [
    ["Oglasnik", 46, "novih oglasa", "Instrumenti i oprema iz ruke u ruku"],
    ["Burza poslova", 12, "novih poslova", "Svirke, zamjene, poduka"],
    ["Glazbenici", 8, "novih profila", "Glazbenici i bendovi"],
    ["Forum", 31, "nova tema", "Pitanja i savjeti"],
    ["Ocjene opreme", 5, "novih ocjena", "Iskustva prije kupnje"],
    ["Događaji", 19, "novih događaja", "Koncerti, festivali, radionice"],
    ["Prostori i usluge", 3, "nova mjesta", "Probe, studiji, servisi"],
  ],
  // [naslov, kategorija, grad, kada, cijena]
  oglasi: [
    ["Fender Hot Rod Deluxe IV, kao nov", "Pojačala", "Zagreb", "danas", "690 €"],
    ["Yamaha U1 pianino, uštiman prošli mjesec", "Klavijature", "Rijeka", "jučer", "2.400 €"],
    ["Shure SM58, dva komada s kablovima", "Mikrofoni", "Osijek", "jučer", "140 €"],
    ["Pearl Export, komplet bez činela", "Bubnjevi", "Split", "prije 2 dana", "450 €"],
    ["Boss RC-30 looper", "Gitarske pedale", "Zadar", "prije 2 dana", "Po dogovoru"],
  ],
  // [dan, mjesec, naziv, mjesto]
  dogadaji: [
    ["12", "pro", "Jam session u Vinylu", "Zagreb, ulaz slobodan"],
    ["14", "pro", "Radionica sviranja bas-gitare", "Rijeka, Hartera"],
    ["19", "pro", "Audicija za puhače, Big band Split", "Split, HNK"],
    ["27", "pro", "Zimski blues festival", "Osijek, Gradski vrt"],
  ],
  // [naslov, kategorija, odgovora]
  teme: [
    ["Koliko tražiti za svirku na vjenčanju u 2027.?", "Svirke i honorari", 38],
    ["Jeftina zvučna izolacija sobe za probe", "Studio i snimanje", 12],
    ["Iskustva sa servisom pojačala u Zagrebu", "Oprema", 9],
  ],
  // [naslov, opis]
  poslovi: [
    ["Bubnjar za cover bend, vikendi", "Zagreb, honorar po svirci"],
    ["Zamjena za klavijaturista, 31. 12.", "Pula, doček Nove godine"],
    ["Učitelj gitare u glazbenoj školi", "Varaždin, pola radnog vremena"],
  ],
};
BS.li = {
  oglas: o => `<li><a href="#"><b>${o[0]}</b><span>${o[1]}, ${o[2]}, ${o[3]}</span><em class="price${/\d/.test(o[4]) ? "" : " ask"}">${o[4]}</em></a></li>`,
  dogadaj: e => `<li><a href="#"><span class="date"><strong>${e[0]}</strong><em>${e[1]}</em></span><b>${e[2]}</b><span>${e[3]}</span></a></li>`,
  tema: t => `<li><a href="#"><b>${t[0]}</b><span>${t[1]}, ${t[2]} odgovora</span></a></li>`,
  posao: p => `<li><a href="#"><b>${p[0]}</b><span>${p[1]}</span></a></li>`,
};
BS.fill = (id, arr, fn) => { const el = document.getElementById(id); if (el) el.innerHTML = arr.map(fn).join(""); };
BS.fillAll = () => { BS.fill("l-oglasi", BS.oglasi, BS.li.oglas); BS.fill("l-dogadaji", BS.dogadaji, BS.li.dogadaj); BS.fill("l-teme", BS.teme, BS.li.tema); BS.fill("l-poslovi", BS.poslovi, BS.li.posao);
  BS.fill("nav", BS.nav, n => `<a href="#">${n[0]}</a>`); };
