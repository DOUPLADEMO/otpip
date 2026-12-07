// OTP Ingatlanpont Utcanévjáték: a kampány közös adatai. Ebből dolgozik a demóoldal és a szimulátor.
// A dátumok és darabszámok javaslatok, az OTP Ingatlanponttal még egyeztetendők.
window.KAMPANY = {
  kezd: '2026-12-14', veg: '2027-05-07',
  fazisok: [
    { k: 'teaser', n: 'Teaser', d: '2026-12-14', s: 'Felkeltjük a kíváncsiságot. Nincs adatgyűjtés, nincs nyereményígéret.' },
    { k: 'prereg', n: 'Előregisztráció', d: '2027-01-18', s: 'Helyfoglalás a villamosra. Közben fut a dolgozói játék.' },
    { k: 'live', n: 'Játék', d: '2027-02-02', s: 'Tíz megálló, három nyereménykeret, egy döntő.' },
    { k: 'end', n: 'Végállomás', d: '2027-05-01', s: 'Lezárt játék, eredmények, döntés a folytatásról.' }
  ],
  megallok: [
    { k: 'kviz', name: 'Valódi vagy kitalált?', d: '2027-02-02', t: 'Tíz tábla, legalább nyolc jó tipp.', href: '#jatek' },
    { k: 'rokon', name: 'Utcanévrokon', d: '2027-02-02', t: 'A neved az ország utcái között.', href: '#rokon' },
    { k: 'hol', name: 'Hol laksz?', d: '2027-02-02', t: 'A saját utcád táblája, házszám nélkül.', href: '#start' },
    { k: 'rejtveny', name: 'Címbe rejtve', d: '2027-02-09', t: 'Háromból legalább két rejtvény.', href: '#rejtveny' },
    { k: 'sztori', name: 'Utca-sztori', d: '2027-02-16', t: 'Öt utcából a te történeted.', href: '#sztori' },
    { k: 'lelek', name: 'Te lélekben hol vagy?', d: '2027-02-23', t: 'Három helyzet, három utca.', href: '#lelek' },
    { k: 'vadasz', name: 'Utcavadász', d: '2027-03-09', t: 'Állj egy vicces utcában.', href: '#vadasz' },
    { k: 'alom', name: 'Álomcím', d: '2027-03-23', t: 'Kérj magadnak új lakcímet.', href: '#alomcim' },
    { k: 'forditott', name: 'Fordított kvíz', d: '2027-04-06', t: 'Most te találsz ki utcanevet.', href: '#forditott' },
    { k: 'donto', name: 'Utcadöntő', d: '2027-04-20', t: 'Időre megy, 19:00-kor indul.', href: '#donto', kell: 9 }
  ],
  // Az alsó sáv gombjai: ide lehet egy kattintással ugrani
  ugras: [['2026-12-14', 'Teaser'], ['2027-01-18', 'Előregisztráció'], ['2027-02-02', 'Rajt'], ['2027-02-16', 'Első nyeremény'], ['2027-03-08', 'Rádióhét'], ['2027-04-20', 'Utcadöntő'], ['2027-05-04', 'Végállomás']],
  keretek: ['2027-02-16', '2027-03-09', '2027-04-06'],
  // Idővonal sávjai: [tól, ig, felirat]
  savok: [
    { n: 'Teaser, social', c: '#e07b00', b: [['2026-12-14', '2026-12-20', '1'], ['2026-12-21', '2027-01-04', '2. Halló, futár?'], ['2027-01-05', '2027-01-17', '3. Sínen']] },
    { n: 'Előregisztráció', c: '#17357a', b: [['2027-01-18', '2027-02-01', 'Helyfoglalás']] },
    { n: 'Dolgozói játék', c: '#5d6b60', b: [['2027-01-18', '2027-01-29', 'Irodák']] },
    { n: 'Megállók', c: '#52ae30', b: [['2027-02-02', '2027-04-30', 'Pecsétgyűjtés']], p: 'megallok' },
    { n: 'Nyereménykeret', c: '#c9a400', b: [], p: 'keretek' },
    { n: 'PPC', c: '#1f5f2a', b: [['2027-01-18', '2027-01-31', 'Előreg'], ['2027-02-01', '2027-02-28', 'Indulás'], ['2027-03-01', '2027-04-11', 'Visszahívás'], ['2027-04-12', '2027-04-30', 'Döntő']] },
    { n: 'PPC, üzleti', c: '#2f7d17', b: [['2027-02-02', '2027-04-30', 'Eladók és keresés, február 23-tól vevők is']] },
    { n: 'Rádió', c: '#8a3ffc', b: [['2027-02-01', '2027-02-14', '1. Indító'], ['2027-03-08', '2027-03-12', '2'], ['2027-04-12', '2027-04-20', '3']] },
    { n: 'PR', c: '#00838f', b: [['2027-01-25', '2027-01-31', 'Lista'], ['2027-03-01', '2027-03-07', 'Lakók'], ['2027-04-06', '2027-04-12', 'Kamu']] }
  ],
  // Mindenkinek szóló üzenetek. cs: csatorna, r: csak regisztráltaknak
  uzenetek: [
    { d: '2026-12-14', cs: 'Instagram', c: 'Hol laksz?', t: 'Ne a várost. Az utcát. (Házszámot ne írj!)' },
    { d: '2026-12-21', cs: 'TikTok, Reels', c: 'Halló, futár?', t: '„A Mézeskalács térre kérem.” „Uram, ez komoly?” Teljesen.' },
    { d: '2027-01-05', cs: 'Facebook', c: 'Valami közeleg. Sínen.', t: 'Micimackó utca, Nyuszi sétány, Mézeskalács tér. Kérj emlékeztetőt!' },
    { d: '2027-01-18', cs: 'Instagram', c: 'Foglalj helyet az OTP Ingatlanpont villamosán!', t: 'Február 2-án indul az OTP Ingatlanpont Utcanévjáték. Legyen meg a helyed!' },
    { d: '2027-01-18', cs: 'E-mail', r: 1, c: 'Megvan a helyed a villamoson', t: 'Február 2-án 10:00-kor indulunk. Az első három megállóról szólunk.' },
    { d: '2027-01-26', cs: 'E-mail', r: 1, c: 'Egy hét, és indulunk', t: 'Addig egy kérdés: szerinted van Nyuszi sétány Budapesten?' },
    { d: '2027-02-02', cs: 'E-mail', r: 1, c: 'Kérjük, vigyázzanak, az ajtók záródnak!', t: 'Elindult az OTP Ingatlanpont Utcanévjáték. Nyitva az első három megálló. Öt pecsétért kis nyeremény jár, amíg a keret tart.' },
    { d: '2027-02-09', cs: 'E-mail', r: 1, c: '4. megálló: Címbe rejtve', t: 'Esküvő, Vőlegény, Sógor. Mi történik a XIII. kerületben?' },
    { d: '2027-02-16', cs: 'E-mail', r: 1, c: 'Nyílik az első nyereménykeret', t: 'Ma 10:00-tól. Akinek megvan az öt pecsétje, érkezési sorrendben kap kódot.' },
    { d: '2027-02-23', cs: 'E-mail', r: 1, c: '6. megálló: Te lélekben hol vagy?', t: 'Hétfő, 7:58, kávé nélkül. Medve utca vagy Iszap utca?' },
    { d: '2027-03-09', cs: 'E-mail', r: 1, c: 'Második keret, és ki a levegőre', t: 'Nyitva az Utcavadász. Újra van nyeremény azoknak, akiknek megvan az öt pecsétjük.' },
    { d: '2027-03-23', cs: 'E-mail', r: 1, c: '8. megálló: Álomcím', t: 'Kérj egy új lakcímet. A költözésben mi segítünk.' },
    { d: '2027-04-06', cs: 'E-mail', r: 1, c: 'Utolsó keret, és most te jössz', t: 'Találj ki egy utcanevet, amit mindenki elhisz.' },
    { d: '2027-04-13', cs: 'E-mail', r: 1, c: 'Egy hét a döntőig', t: 'Kilenc pecsét kell hozzá. A hiányzókat még pótolhatod.' },
    { d: '2027-04-20', cs: 'E-mail', r: 1, c: 'Ma 19:00: Utcadöntő', t: 'Tíz tábla, egy próbálkozás. A leggyorsabb hibátlan megoldók nyernek.' },
    { d: '2027-04-28', cs: 'E-mail', r: 1, c: 'Két nap, és végállomás', t: 'Április 30. éjfélig még gyűjthetsz pecsétet.' },
    { d: '2027-05-04', cs: 'E-mail', r: 1, c: 'Végállomás. Köszönjük, hogy velünk utaztál!', t: 'Itt az eredmény. Ha komolyra fordul a dolog, tudod, hol találsz minket.' }
  ],
  // Mintajátékosok. s: pecsét, m: neki szóló üzenet [csatorna, cím, szöveg], a: amit tesz
  jatekosok: {
    anna: { n: 'Anna', l: 'Anna, az első naptól játszik', reg: '2027-01-18', e: [
      { d: '2027-01-18', a: 'Előregisztrál a „Hol laksz?” poszt után.' },
      { d: '2027-02-02', s: 'kviz' }, { d: '2027-02-02', s: 'rokon' }, { d: '2027-02-02', s: 'hol' },
      { d: '2027-02-09', s: 'rejtveny' }, { d: '2027-02-16', s: 'sztori' },
      { d: '2027-02-16', m: ['E-mail', 'Megvan az öt pecséted, itt a kódod!', 'Nyereménykód: DEMÓ-5821. Jó szórakozást!'] },
      { d: '2027-02-23', s: 'lelek' }, { d: '2027-03-09', s: 'vadasz' }, { d: '2027-03-23', s: 'alom' }, { d: '2027-04-06', s: 'forditott' },
      { d: '2027-04-06', m: ['E-mail', 'Kilenc pecsét: bent vagy a döntőben!', 'Április 20., 19:00. Tedd be a naptáradba.'] },
      { d: '2027-04-20', s: 'donto' },
      { d: '2027-04-21', m: ['E-mail', 'Gratulálunk, nyertél!', 'A döntőben a 3. leggyorsabb hibátlan megoldó voltál. Hívunk a részletekkel.'] } ] },
    bela: { n: 'Béla', l: 'Béla, a rádióból márciusban', reg: '2027-03-10', e: [
      { d: '2027-03-10', a: 'A rádiós játékhétből jön, és visszamenőleg is gyűjt.' },
      { d: '2027-03-10', m: ['E-mail', 'Üdv a fedélzeten, Béla!', 'Hét megálló már nyitva. Mindet pótolhatod, bármilyen sorrendben.'] },
      { d: '2027-03-10', s: 'kviz' }, { d: '2027-03-10', s: 'hol' }, { d: '2027-03-12', s: 'lelek' }, { d: '2027-03-14', s: 'rokon' }, { d: '2027-03-14', s: 'sztori' },
      { d: '2027-03-14', m: ['E-mail', 'Megvan az öt pecséted, itt a kódod!', 'A második keretből kaptad. Nyereménykód: DEMÓ-7304.'] },
      { d: '2027-03-21', s: 'rejtveny' }, { d: '2027-03-23', s: 'alom' }, { d: '2027-04-06', s: 'forditott' },
      { d: '2027-04-14', s: 'qr' }, { d: '2027-04-14', a: 'Bemegy egy irodába a jokerpecsétért, mert az Utcavadász kimaradt.' },
      { d: '2027-04-14', m: ['E-mail', 'Joker beváltva, bent vagy a döntőben!', 'Az irodai pecsét pótolta a hiányzó megállót.'] },
      { d: '2027-04-20', s: 'donto' },
      { d: '2027-04-21', m: ['E-mail', 'Szép futam volt!', 'Most nem jött össze a dobogó, de a teljes útleveled megmarad emléknek.'] } ] },
    cili: { n: 'Cili', l: 'Cili, csak benéz, de eladna', reg: '2027-02-03', e: [
      { d: '2027-02-03', a: 'A „Hol laksz?” hirdetésre kattint, és beírja az utcáját.' },
      { d: '2027-02-03', s: 'hol' }, { d: '2027-02-03', a: 'Továbbmegy az otpip.hu-ra, és értékbecslést kér.' },
      { d: '2027-02-17', m: ['E-mail', 'Cili, négy pecsét hiányzik', 'Az első nyereményhez öt kell. A kvíz két perc.'] },
      { d: '2027-03-08', s: 'rokon' }, { d: '2027-03-08', a: 'Nőnapon megkeresi a saját utcáját, és továbbküldi.' },
      { d: '2027-04-29', a: 'Két pecséttel zár. Nyereménye nincs, az OTP Ingatlanpontnak viszont van egy eladó érdeklődője.' } ] }
  }
};
