// Aufruf: siehe tests/start.sh. Läuft mit gjs, ohne Installation.
const GLib = imports.gi.GLib, System = imports.system;
const dir = GLib.path_get_dirname(GLib.path_get_dirname(GLib.canonicalize_filename(System.programInvocationName, null)));
(0, eval)(new TextDecoder().decode(GLib.file_get_contents(dir + '/logik.js')[1]));
const L = globalThis.Logik;
let gut = 0, schlecht = 0;
const gleich = (name, ist, soll) => { const a = JSON.stringify(ist), b = JSON.stringify(soll);
  if (a === b) gut++; else { schlecht++; print(`FEHLER ${name}\n  ist:  ${a}\n  soll: ${b}`); } };
const ok = (name, x) => gleich(name, !!x, true);
const A = (id, satang, kategorie, datum, kurs, notiz = '') => ({ id, satang, kategorie, notiz, datum, kurs });

// Umrechnung
gleich('380 Baht bei 38', L.euro(L.cent(38000, 380000)), '10,00\u00a0€');
gleich('0,5 Cent rundet auf', L.cent(19, 380000), 1); gleich('knapp darunter rundet ab', L.cent(18, 380000), 0);
gleich('3750 bei 37,5', L.cent(375000, 375000), 10000); gleich('Höchstbetrag bei Kurs 1', L.cent(1e9, 10000), 1e9);
gleich('100 bei 38,1234', L.cent(10000, 381234), 262);
gleich('Tausenderpunkte', L.baht(123456789), '1.234.567,89\u00a0฿'); gleich('klein', L.geld(5), '0,05'); gleich('999', L.geld(99900), '999,00'); gleich('1000', L.geld(100000), '1.000,00');
for (const [k, t] of [[380000, '38'], [375000, '37,5'], [381234, '38,1234'], [400000, '40'], [1000000, '100'], [380500, '38,05']]) { gleich('Kurstext ' + t, L.kursText(k), t); gleich('Kurs zurück ' + t, L.kurs(t).wert, k); }
for (const n of [190000, 5950, 5905, 1]) gleich('Eingabetext ' + n, L.betrag(L.eingabe(n)).wert, n);

// Eingaben
for (const [t, w] of [['380', 38000], ['59,50', 5950], ['59.50', 5950], ['59,5', 5950], [' 12 ', 1200], ['5,', 500], [',5', 50], ['007', 700], ['10000000', 1e9]]) gleich('Betrag ' + t, L.betrag(t), { wert: w });
for (const t of ['', '   ', '-5', '−5', '0', '0,00', 'abc', '1e3', '12abc', '1,2,3', '.', ',', '5 5', '1/2', 'NaN', 'Infinity', '10000000,01', '99999999999999999999', '1,2345']) { const r = L.betrag(t); ok('abgelehnt: ' + t, typeof r.fehler === 'string' && r.fehler.length > 10 && !('wert' in r)); }
gleich('leer', L.betrag('').fehler, 'Bitte gib einen Betrag ein.'); gleich('negativ', L.betrag('-380').fehler, 'Der Betrag muss größer als 0 sein.');
gleich('1.500', L.betrag('1.500').fehler, '„1.500“ ist nicht eindeutig. Meinst du 1500 oder 1,50?'); ok('1,500', L.betrag('1,500').fehler);
gleich('1.500,50', L.betrag('1.500,50').fehler, 'Bitte ohne Tausendertrennung eingeben, zum Beispiel 1500,50.'); ok('1.500.000', L.betrag('1.500.000').fehler.includes('Tausender'));
for (const t of ['', '0', '-38', '0,026', '1001', 'x', '38,12345']) ok('Kurs abgelehnt: ' + t, L.kurs(t).fehler);
gleich('Kurs Punkt', L.kurs('37.5').wert, 375000);

// Summen
const liste = [A('a', 38000, 'Essen', '2026-12-30', 380000, 'Nudelsuppe'), A('b', 19000, 'Transport', '2026-12-30', 380000), A('c', 190000, 'Unterkunft', '2026-12-29', 380000), A('d', 375000, 'Tauchen', '2026-12-29', 375000)];
const s = L.summen(liste, '2026-12-30');
gleich('heute', s.heute, { satang: 57000, cent: 1500 }); gleich('gesamt', s.gesamt, { satang: 622000, cent: 16500 });
gleich('Kategorien', s.kategorien.map(k => [k.name, k.satang, k.cent]), [['Essen', 38000, 1000], ['Unterkunft', 190000, 5000], ['Transport', 19000, 500], ['Tauchen', 375000, 10000], ['Einkauf', 0, 0], ['Sonstiges', 0, 0]]);
gleich('leer', L.summen([], '2026-12-30').gesamt, { satang: 0, cent: 0 });
const drei = ['x', 'y', 'z'].map(i => A(i, 100, 'Essen', '2026-12-30', 380000)); gleich('Summe = Summe der gerundeten Beträge', L.summe(drei).cent, 3 * L.cent(100, 380000));
gleich('Reihenfolge', L.nachTagen(liste).map(t => [t.datum, t.ausgaben.map(a => a.id).join('')]), [['2026-12-30', 'ba'], ['2026-12-29', 'dc']]);

// Datum: 30.12.2026 18:00 UTC ist in Bangkok schon der 31., in Los Angeles noch der 30.
gleich('Ortszeit abends', L.tag(new Date(Date.UTC(2026, 11, 30, 18))), GLib.getenv('SOLL_18UTC'));
gleich('Ortszeit nachts', L.tag(new Date(Date.UTC(2026, 11, 31, 3))), GLib.getenv('SOLL_03UTC'));
gleich('kurz vor Mitternacht', L.tag(new Date(2026, 11, 31, 23, 59, 59)), '2026-12-31'); gleich('Mitternacht', L.tag(new Date(2027, 0, 1, 0, 0, 0)), '2027-01-01');
gleich('Heute', L.tagName('2027-01-01', '2027-01-01'), 'Heute'); gleich('Gestern', L.tagName('2026-12-31', '2027-01-01'), 'Gestern'); gleich('älter', L.tagName('2026-12-30', '2027-01-01'), 'Mi. 30.12.2026'); gleich('Gestern nach Zeitumstellung', L.tagName('2026-03-29', '2026-03-30'), 'Gestern');
for (const d of ['', '2026-02-30', '2026-13-01', '30.12.2026', null, 5]) ok('Datum ungültig ' + d, !L.datumOk(d)); ok('Schalttag', L.datumOk('2028-02-29'));

// CSV
gleich('CSV', L.csv([liste[3], A('e', 123456789, 'Einkauf', '2026-12-28', 380000, 'Tuch; "blau"'), A('f', 5950, 'Essen', '2026-12-30', 380000, '=1+1')]),
  '\ufeffDatum;Kategorie;Notiz;Betrag in Baht;Kurs (Baht je Euro);Betrag in Euro\r\n28.12.2026;Einkauf;"Tuch; ""blau""";1234567,89;38;32488,63\r\n29.12.2026;Tauchen;"";3750,00;37,5;100,00\r\n30.12.2026;Essen;"\'=1+1";59,50;38;1,57\r\n');

// Sicherung
const stand = { kurs: 380000, ausgaben: liste };
gleich('hin und zurück', L.lies(L.packe(stand, '2026-12-30T00:00:00Z')).stand, stand); gleich('mit BOM', L.lies('\ufeff' + L.packe(stand)).stand, stand); gleich('leer hin und zurück', L.lies(L.packe(L.leer())).stand, L.leer());
for (const t of ['', 'kaputt', '{}', 'null', '[]', '5', L.packe(stand).slice(0, -5), L.packe(stand).replace('"version":1', '"version":2')]) ok('Sicherung abgelehnt: ' + t.slice(0, 20), L.lies(t).fehler);
for (const [k, v] of [['satang', 1.5], ['satang', -1], ['satang', '380'], ['kurs', 0], ['kurs', null], ['kategorie', 'Bar'], ['datum', '2026-02-30'], ['notiz', null], ['id', 'b'], ['id', '']]) {
  const d = JSON.parse(L.packe(stand)); d.ausgaben[0][k] = v; ok(`beschädigt ${k}=${v}`, L.lies(JSON.stringify(d)).fehler); }
gleich('fremde Felder fallen weg', Object.keys(L.lies(L.packe({ kurs: 380000, ausgaben: [Object.assign({ boese: 1 }, liste[0])] })).stand.ausgaben[0]).includes('boese'), false);

print(`${GLib.getenv('TZ')}: ${gut} bestanden, ${schlecht} fehlgeschlagen`);
System.exit(schlecht ? 1 : 0);
