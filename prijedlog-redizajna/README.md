# Prijedlog redizajna naslovnice

Šest statičnih prototipa (`1-konzola.html` do `6-izlog.html`, pregled u `index.html`, zajednički primjeri u `podaci.js`) napravljen prema skillu `frontend-design`. Podaci su primjeri. Nije dio stranice koja se objavljuje (`public/`).

## Tema
BisStage je mjesto gdje glazbenici iz regije prodaju opremu, traže svirke i ljude, pitaju kolege i prate koncerte. Naslovnica ima jedan posao: u par sekundi odvesti čovjeka tamo gdje želi i pokazati da je zajednica živa.

## Prijedlog 1, glavna ideja: konzola
Umjesto stock fotografije publike, glavni dio naslovnice je mikserska konzola. Svaki dio stranice je kanal: natpis na papirnatoj traci (kako glazbenici označavaju kanale na mikseti) i LED-metar koji pokazuje stvarni broj novih objava u zadnjih 7 dana. Metri se pri učitavanju jednom upale slijeva nadesno; uz smanjeno kretanje ne animiraju se. Na mobitelu su kanali retci s vodoravnim metrom.

## Boje
| Naziv | Svijetla | Uloga |
|---|---|---|
| Pult | `#eceeea` | podloga |
| Tinta | `#1b1d33` | tekst, crte |
| Signal | `#2f35d8` | poveznice, upaljene LED (postojeća BisStage indigo) |
| Traka | `#e9ddb5` | samo natpisi kanala |
| Jantar | `#f5a524` | vršna LED, hover na traci |

Tamna verzija postoji (`prefers-color-scheme`).

## Pisma
- **Big Shoulders Display** (900/800): naslovi, cijene, brojke. Usko pismo plakata za koncerte.
- **Instrument Sans** (postojeće): tekst i sučelje.
- JetBrains Mono se više ne koristi.

## Što je izbačeno kao generičko
- Stock fotografija publike i kartice koje lebde preko nje.
- "Pill" natpis iznad naslova i jedna obojena riječ u naslovu.
- Mreža kartica sa sjenama i "Otvori →" strelice.
- Monospace za cijene.

Umjesto toga: naslov od tri rečenice koje kažu tri glavna posla stranice, popisi s crtama, cijene desno krupnim brojkama, datumi događaja kao blokovi.

## Za prijenos u `public/`
1. Fontove iz `fonts/` premjestiti u `public/fonts/`.
2. Brojeve za metre računati u `views.pocetna` (`count` s `created_at > sada − 7 dana`).
3. Zamijeniti `.hero`, `.sections` i `.home` stilove u `styles.css`.
