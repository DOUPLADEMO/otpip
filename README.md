# OTP Ingatlanpont Utcanévjáték – demó

**Otthon vagyunk az utcádban.**

Az OTP Ingatlanpont Utcanévjáték tíz megállóból álló kampányjáték terve. Ez a demó végigmutatja, mit lát a játékos decembertől májusig, és mit kap közben az OTP Ingatlanpont.

Élő oldal: https://otpip.douplademo.com/  
Útmutató: https://otpip.douplademo.com/nezetek.html  
Javasolt domain: otthonvagyunkazutcadban.hu

## [Az utcától a megbízásig – interaktív üzleti bemutató](https://otpip.douplademo.com/uzlet.html)

Válassz utast, játssz végig egy irodai ügyet, majd próbáld ki a nyereménytervet és az eladói kalkulátort. A bemutató szimuláció, a pótsorsolás külön javaslat.

## Így nézd végig öt perc alatt

1. **[Írd be az utcádat](https://otpip.douplademo.com/)** A nyitóképernyőn, házszám nélkül. Jön a villamos, kiírja az utcádat, és megmutatja a legközelebbi irodát.
2. **[Gyűjts pecsétet](https://otpip.douplademo.com/?nap=2027-04-20#utlevel)** Görgess az útlevélhez. Játszd végig valamelyik megállót, vagy nyomd meg a „Pecsét szimulálása” gombot.
3. **[Pörgesd végig a kampányt](https://otpip.douplademo.com/?nap=2026-12-14&szimulator)** Kattints végig a lenti vonal állomásain, vagy indítsd el a lejátszást. Változik a dátum, az oldal, az évszak és a telefon.
4. **[Ülj be más helyére](https://otpip.douplademo.com/?nap=2027-04-14&jatekos=bela&szimulator)** A „Kinek a szemével?” listában válaszd Annát, Bélát vagy Cilit. Az ő pecsétjeiket és üzeneteiket látod.
5. **[Rakd össze a nyereményeket](https://otpip.douplademo.com/kalkulator.html)** A kalkulátorban kattints a javaslatunkra, és írd át a számokat.

## A szimulátor gombjai

| Gomb | Mit csinál |
|---|---|
| A hét állomás | Egy kattintással a teaserre, a rajtra, a rádióhétre vagy a döntőre ugrik. A kis villamos mutatja, hol tartunk. |
| Lejátszás | Naponta lépteti a kampányt, újabb kattintásra megáll. |
| Kinek a szemével? | Te játszol, vagy a három mintajátékos egyikét követed. |
| Idővonal, üzenetek | Kinyitja a kampány sávjait, a telefont és a napi csúszkát. |

## Mi valódi benne?

- Az utcanevek és a történetük
- Az utcakereső, bármelyik magyar utcára (OpenStreetMap)
- A 87 iroda címe és telefonszáma az otpip.hu irodakeresőjéből, 2026. december 7-i állapot
- Az Utcavadász környékadatai: időjárás, levegő, parkok, megállók

## Mi szimuláció vagy javaslat?

- A dátumok, a nyeremények és a darabszámok: javaslatok
- A nyereménykódok, az üzenetek és a három mintajátékos
- A többi játékos ideje és válaszaránya a szimulátorban

## Mi kerül adatbázisba? (Supabase)

Projekt: `otpip-utcanevjatek` (Frankfurt, eu-central-1). A böngésző csak RPC-ket hív, a táblákhoz közvetlenül nem fér hozzá. A séma: [`supabase/schema.sql`](supabase/schema.sql).

| Mi | Tábla | Mikor |
|---|---|---|
| Helyfoglalás (keresztnév, e-mail, hozzájárulás) | `preregs` | Előregisztráció űrlap |
| Pecsétek névtelen játékazonosítóval | `stamps`, `players` | Pecsétszerzéskor, „Útlevél törlése” törli |
| Utcadöntő: becenév, idő, hibák | `donto_results` | Ha felkerülsz a valódi toplistára |
| Visszajelzés: értékelés, megjegyzés, szakasz, képernyőméret | `feedback` | Visszajelzés fül, mikrokérdések |
| Sütibeállítás | `consents` | Sütibanner |
| Megosztás, kvíz, pecsét események | `events` | Csak ha a statisztikát engedélyezték |
| Fordított kvíz kitalált utcanevei | `street_ideas` | „Kiteszem a táblát” |

Az [Útmutató](https://otpip.douplademo.com/nezetek.html#elo) élő, összesített számokat mutat (`public_stats`). Napi bontás: `admin_daily` nézet a Supabase felületen.

## UX-réteg (`kozos.js`)

- **Toaster** az OTP Digital Design System szerint: fent középen, 5 mp, X-szel zárható, egymás alá rendeződik
- **Sütibanner** és sütibeállítás-modal (szükséges / statisztika / marketing), [adatkezelési oldal](https://otpip.douplademo.com/adatkezeles.html)
- **Visszajelzés fül** minden oldalon (5 fokú skála, típus, megjegyzés, automatikusan rögzített szakasz), mikrokérdés az 5. pecsét, a kvíz, a döntő és a helyfoglalás után
- **Megosztás**: telefonon a rendszer megosztója, asztalin Facebook, Messenger, WhatsApp, Viber, LinkedIn, X, e-mail, linkmásolás. Minden link `ref` + UTM paramétert kap, a csatorna a statisztikába kerül
- Bármely elemre tehető: `data-share="pecset"`, `data-feedback="Szakasz neve"`, `data-cookie`, `data-stat="preregs"`

## Arculat 2026 (otpgroup.design)

Az OTP Csoport 2026. október 1-jén bevezetett marketingkommunikációs arculata és a Digital Design System alapján, a `brand/` mappában:

- Színek: világoszöld `#52AE30`, új sötétzöld `#004B1C`, másodlagos `#F04E4C`, `#7A021E`; DDS UI-színek CSS-változóként
- Betűk: OTP Sharp Geo (headline ExtraBold, verzál, sortáv = betűméret; szöveg Regular/Bold), Reckless Standard Medium a subheadline-okhoz
- Logó: OTP Ingatlanpont 2026 (színes, fehér, fekete SVG)
- Gombok: teljesen lekerekítve, egysoros, mondatkezdő betűvel, 32 px oldalsó padding

A betűfájlok az OTP brand portálról származnak, OTP-s anyagokhoz. Nyilvános élesítés előtt egyeztetni kell, hogy a webfont-licenc lefedi-e a kampánydomaint.

## A kampány, ahogy a látogató látja

Ugyanaz az oldal, más-más napon. A szimulátorsáv itt el van rejtve, így prezentáción is vetíthető.

| Nézet | Mi ez? |
|---|---|
| [Teaser, december 14.](https://otpip.douplademo.com/?nap=2026-12-14&tiszta) | Kérdés és villamos. Adatot még nem kér. |
| [Előregisztráció, január 18.](https://otpip.douplademo.com/?nap=2027-01-18&tiszta) | Helyfoglalás e-mail-címmel. |
| [Rajt, február 2.](https://otpip.douplademo.com/?nap=2027-02-02&tiszta) | Nyitva az első három megálló. |
| [Félidő, március 10.](https://otpip.douplademo.com/?nap=2027-03-10&tiszta) | Hét megálló nyitva, fut a rádiós játékhét. |
| [Utcadöntő, április 20.](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#donto) | Tíz tábla, időre. |
| [Végállomás, május 4.](https://otpip.douplademo.com/?nap=2027-05-04&tiszta) | Lezárt játék, irodák és értékbecslés. |

## Szimulátor

Idővonal, pecsétek és üzenetek, csúszkával léptethető.

| Nézet | Mi ez? |
|---|---|
| [Szimulátor nyitva](https://otpip.douplademo.com/?szimulator) | Te játszol, a rajt napjáról indulva. |
| [Anna, végigjátssza](https://otpip.douplademo.com/?nap=2027-04-21&jatekos=anna&szimulator) | Az első naptól játszik, és a döntőben nyer. |
| [Béla, a rádióból jön](https://otpip.douplademo.com/?nap=2027-04-14&jatekos=bela&szimulator) | Márciusban száll fel, pótol, és irodai jokerrel jut a döntőbe. |
| [Cili, eladna](https://otpip.douplademo.com/?nap=2027-02-17&jatekos=cili&szimulator) | Alig játszik, de értékbecslést kér. |

## A tíz megálló

Mindegyik közvetlenül megnyitva, április 20-i állapotban.

| Nézet | Mi ez? |
|---|---|
| [1. Valódi vagy kitalált?](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#jatek) | Kvíz tíz táblával. |
| [2. Utcanévrokon](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#rokon) | A neved az ország utcái között. |
| [3. Hol laksz?](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#start) | A saját utcád, a legközelebbi irodával. |
| [4. Címbe rejtve](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#rejtveny) | Rejtvények. |
| [5. Utca-sztori](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#sztori) | Történet öt utcából. |
| [6. Te lélekben hol vagy?](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#lelek) | Helyzetek, innen indul a vevői ág. |
| [7. Utcavadász](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#vadasz) | Térkép és környékadatok. |
| [8. Álomcím](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#alomcim) | Új lakcím egy gombnyomásra. |
| [9. Fordított kvíz](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#forditott) | Találj ki egy utcanevet. |
| [10. Utcadöntő](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#donto) | Időre, egy próbálkozással. |

## Irodák és eszközök

| Nézet | Mi ez? |
|---|---|
| [Irodatérkép](https://otpip.douplademo.com/?nap=2027-04-20&tiszta#irodak) | 87 iroda, a legközelebbi kiemelve. |
| [Jokerpecsét az irodában](https://otpip.douplademo.com/?nap=2027-03-10&qr=iroda#utlevel) | Ezt látja, aki az irodai QR-kódot olvassa be. |
| [Hirdetésszerkesztő](https://otpip.douplademo.com/hirdetes.html) | Tizenöt sablon, hat méret, PNG-letöltés és mérőlink. |
| [Írható HTML5-bannerek](https://otpip.douplademo.com/banner.html) | Indamedia- és Google-méretekben, letölthetően. |
| [Érkezés a bannerről](https://otpip.douplademo.com/?utca=Nyuszi+s%C3%A9t%C3%A1ny) | Az oldal a beírt utcával nyílik. |
| [Nyereménykalkulátor](https://otpip.douplademo.com/kalkulator.html) | Hat piramis, átírható számokkal. |

## Linkparaméterek

| Paraméter | Mit csinál |
|---|---|
| `nap=2027-03-10` | Erre a napra állítja a kampányt (2026. dec. 14. és 2027. máj. 7. között) |
| `jatekos=anna`, `bela`, `cili` | Mintajátékos útja |
| `szimulator` | Nyitott idővonallal indul |
| `tiszta` | Elrejti a szimulátorsávot |
| `qr=iroda`, `plakat`, `demo` | Jokerpecsétet ad |
| `utca=Nyuszi sétány` | A megadott utcával nyílik |

## Fájlok

| Fájl | Tartalom |
|---|---|
| `kampany.js` | Dátumok, megállók, üzenetek, mintajátékosok. A kampány adatait itt kell átírni |
| `irodak.js` | Az irodák listája az otpip.hu irodakeresőjéből |
| `jarat.js`, `jarat.css` | Villamos, pecsétek, irodatérkép, szimulátor |
| `index.html` | A főoldal és a megállók |
| `hirdetes.html` | Hirdetésszerkesztő |
| `bannerek/` | HTML5-bannerek: `sablon.html`, `epit.py`, kész mappák és ZIP-ek |
| `banner.html`, `kalkulator.html`, `nezetek.html` | Bannerdemó, nyereménykalkulátor, útmutató |
| `kozos.js` | Supabase-kapcsolat, toaster, süti, visszajelzés, megosztás, élő számok |
| `brand/` | 2026-os OTP arculat: `brand2026.css`, fontok, logók |
| `adatkezeles.html` | Adatkezelési és sütitájékoztató (demó) |
| `supabase/schema.sql` | Adatbázisséma, RLS, RPC-k |

A `jarat.*`, `kampany.js` és `irodak.js` hivatkozása verziószámot kap az `index.html`-ben (`?v=...`). Módosítás után ezt is át kell írni, különben a böngésző a régi fájlt tölti be.

A dátumok, darabszámok és nyeremények javaslatok.
## Funnel: így lesz a játékosból érdeklődő

![100 látogatóból 15 regisztrál, 5 eljut öt pecsétig, 1 értékbecslést kér](funnel.webp)

Feltevések, nem mért adatok. A kalkulátorban mind átírható.

## PPC: mikor, kinek hirdetünk?

![A keret 70 százaléka játékost, 30 százaléka eladót és vevőt hoz](ppc.webp)


## 3D lakásbejáró (`/3dlakas`)

Négy valódi otpip.hu-hirdetés bejárható 3D-ben, ismertetővel és vezetett bemutatóval: https://otpip.douplademo.com/3dlakas/

Az egész csomag jelszóval nyílik. A tartalom titkosítva van (AES-256-GCM), a böngésző fejti ki a jelszó beírása után.

| Fájl | Mi van benne |
|---|---|
| `index.html`, `lakas.html`, `osszehasonlit.html` | Beléptető kapu, mindhárom cím ugyanazt a csomagot nyitja |
| `kapu.js` | Kibontás és indítás |
| `csomag-….bin` | A titkosított csomag |

A forrás és a csomagoló nincs ebben a repóban, a DOUPLA-nál van. A titkosított fájlokat ne szerkeszd kézzel.


## Ráday42 lakásbejáró (`/raday42`)

A Ráday42 lakásai bejárhatóan, méretekkel, anyagokkal, nappali és esti fénnyel, látványtervekkel. Belépés után lakásválasztó nyílik: https://otpip.douplademo.com/raday42/

| Lakás | Közvetlen link |
|---|---|
| 002, földszint, terasszal | https://otpip.douplademo.com/raday42/?lakas=002 |
| 111, 1. emelet | https://otpip.douplademo.com/raday42/?lakas=111 |
| 207, mintalakás, 2. emelet | https://otpip.douplademo.com/raday42/?lakas=207 |
| 701, 7. emelet | https://otpip.douplademo.com/raday42/?lakas=701 |

Ugyanúgy jelszóval nyílik, mint a `/3dlakas`, de külön jelszóval. A `csomag-fo-….bin` a menü és a program, a lakások külön csomagban vannak, és csak megnyitáskor töltődnek le. A forrás és a csomagoló a DOUPLA-nál van, a titkosított fájlokat ne szerkeszd kézzel.

## Zenga 3D-bejárás, koncepció (`/zenga`)

**DOUPLA-koncepció, nem hivatalos Zenga-oldal.** Három zenga.hu hirdetés az alaprajza alapján bejárhatóan, a hirdetés saját képeivel: https://otpip.douplademo.com/zenga/

| Ingatlan | Hirdetés | Közvetlen link |
|---|---|---|
| Győr, Nádorváros, 39 m² | 9194037 | https://otpip.douplademo.com/zenga/?lakas=z1 |
| Budapest XI., Kelenföld, 48 m² | 9257240 | https://otpip.douplademo.com/zenga/?lakas=z2 |
| Szombathely, 90 m²-es ház | 9198593 | https://otpip.douplademo.com/zenga/?lakas=z3 |

Jelszóval nyílik, a képek és a modellek titkosított csomagokban vannak. A Ráday42-től független oldal, közös a programja.

## Uni Corso lakásbejáró (`/unicorso`)

Az Uni Corso Residence (Balatonfüred) A-2.03. lakása bejárhatóan, a Ráday42 programjával: https://otpip.douplademo.com/unicorso/ (közvetlen link: `?lakas=a203`).

A méretek az unicorso.hu alaprajzáról lemérve, a berendezés annak látványképét követi, a belmagasság és a kilátás becsült. Jelszóval nyílik, saját titkosított csomaggal. A forrás a DOUPLA-nál van, a titkosított fájlokat ne szerkeszd kézzel.
