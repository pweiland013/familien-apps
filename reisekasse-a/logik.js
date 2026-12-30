// Rechnen, Prüfen, Datum und Dateien. Ohne Zugriff auf Seite oder Speicher, damit alles testbar bleibt.
// Beträge sind ganze Zahlen: Satang (1/100 Baht) und Cent. Der Kurs ist Baht je Euro mal 10000.
var Logik = (function () {
  'use strict';
  const KATEGORIEN = ['Essen', 'Unterkunft', 'Transport', 'Tauchen', 'Einkauf', 'Sonstiges'];
  const MAX_SATANG = 1000000000, KURS_MIN = 10000, KURS_MAX = 10000000, NOTIZ_MAX = 200;
  const TAGE = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
  const zwei = n => String(n).padStart(2, '0');
  const ganz = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;

  // Liefert {wert} als ganze Zahl mit `stellen` Nachkommastellen oder {fehler}.
  function zahl(text, stellen, name) {
    const t = String(text).trim();
    if (!t) return { fehler: `Bitte gib ${name === 'Kurs' ? 'einen Kurs' : 'einen Betrag'} ein.` };
    if (/^[-−–]\s*[\d.,]+$/.test(t)) return { fehler: `Der ${name} muss größer als 0 sein.` };
    if (/^\d{1,3}([.,]\d{3}){2,}([.,]\d*)?$/.test(t) || /^\d{1,3}[.,]\d{3}[.,]\d*$/.test(t))
      return { fehler: 'Bitte ohne Tausendertrennung eingeben, zum Beispiel 1500,50.' };
    const m = /^(\d*)(?:[.,](\d*))?$/.exec(t);
    if (!m || !(m[1] || m[2])) return { fehler: `Das ist keine gültige Zahl. Beispiel: ${name === 'Kurs' ? '38 oder 37,5' : '380 oder 59,50'}.` };
    const vor = (m[1] || '0').replace(/^0+(?=\d)/, ''), nach = m[2] || '';
    if (nach.length > stellen) return { fehler: stellen === 2 && nach.length === 3 && vor !== '0'
      ? `„${t}“ ist nicht eindeutig. Meinst du ${vor}${nach} oder ${vor},${nach.slice(0, 2)}?`
      : `Bitte höchstens ${stellen === 2 ? 'zwei' : 'vier'} Stellen nach dem Komma.` };
    if (vor.length > 9) return { fehler: `Der ${name} ist zu groß.` };
    return { wert: Number(vor + nach.padEnd(stellen, '0')) };
  }
  function betrag(text) {
    const r = zahl(text, 2, 'Betrag');
    if (r.fehler) return r;
    if (r.wert <= 0) return { fehler: 'Der Betrag muss größer als 0 sein.' };
    if (r.wert > MAX_SATANG) return { fehler: 'Der Betrag ist zu groß. Möglich sind höchstens 10 Millionen Baht.' };
    return r;
  }
  function kurs(text) {
    const r = zahl(text, 4, 'Kurs');
    if (r.fehler) return r;
    if (!ganz(r.wert, KURS_MIN, KURS_MAX)) return { fehler: 'Der Kurs muss zwischen 1 und 1000 Baht für 1 € liegen.' };
    return r;
  }

  // Kaufmännisch auf ganze Cent gerundet.
  const cent = (satang, k) => Math.floor((2 * satang * 10000 + k) / (2 * k));
  const geld = n => String(Math.floor(n / 100)).replace(/\B(?=(\d{3})+$)/g, '.') + ',' + zwei(n % 100);
  const baht = n => geld(n) + '\u00a0฿', euro = n => geld(n) + '\u00a0€';
  const eingabe = n => Math.floor(n / 100) + (n % 100 ? ',' + zwei(n % 100) : '');
  const kursText = k => String(Math.floor(k / 10000)) + (k % 10000 ? ',' + String(k % 10000).padStart(4, '0').replace(/0+$/, '') : '');

  // Kalendertag nach der Uhr des Geräts, nicht nach UTC.
  const tag = d => String(d.getFullYear()).padStart(4, '0') + '-' + zwei(d.getMonth() + 1) + '-' + zwei(d.getDate());
  function zerlege(s) {
    const m = typeof s === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m || +m[1] < 1900) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3], 12);
    return tag(d) === s ? d : null;
  }
  const datumOk = s => !!zerlege(s);
  const datumText = s => s.slice(8) + '.' + s.slice(5, 7) + '.' + s.slice(0, 4);
  function tagName(s, heute) {
    if (s === heute) return 'Heute';
    const g = zerlege(heute); g.setDate(g.getDate() - 1);
    return s === tag(g) ? 'Gestern' : TAGE[zerlege(s).getDay()] + ' ' + datumText(s);
  }

  const notiz = s => String(s).replace(/\s+/g, ' ').trim().slice(0, NOTIZ_MAX);
  function summe(liste) {
    return liste.reduce((s, a) => ({ satang: s.satang + a.satang, cent: s.cent + cent(a.satang, a.kurs) }), { satang: 0, cent: 0 });
  }
  function summen(liste, heute) {
    return { heute: summe(liste.filter(a => a.datum === heute)), gesamt: summe(liste),
      kategorien: KATEGORIEN.map(name => Object.assign({ name }, summe(liste.filter(a => a.kategorie === name)))) };
  }
  // Neueste Tage zuerst, am selben Tag die zuletzt erfasste zuerst.
  function nachTagen(liste) {
    const tage = new Map();
    liste.forEach(a => { if (!tage.has(a.datum)) tage.set(a.datum, []); tage.get(a.datum).unshift(a); });
    return [...tage].sort((a, b) => a[0] < b[0] ? 1 : -1).map(([datum, ausgaben]) => ({ datum, ausgaben }));
  }

  // Excel: UTF-8 mit BOM, Semikolon, Dezimalkomma. Ein ' verhindert, dass Notizen als Formel laufen.
  function csv(liste) {
    const feld = s => { const t = /^[=+\-@]/.test(s) ? "'" + s : s; return '"' + t.replace(/"/g, '""') + '"'; };
    const zeilen = liste.map((a, i) => [a, i]).sort(([a, i], [b, j]) => a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : i - j)
      .map(([a]) => [datumText(a.datum), a.kategorie, feld(a.notiz), geld(a.satang).replace(/\./g, ''), kursText(a.kurs), geld(cent(a.satang, a.kurs)).replace(/\./g, '')].join(';'));
    return '\ufeff' + ['Datum;Kategorie;Notiz;Betrag in Baht;Kurs (Baht je Euro);Betrag in Euro', ...zeilen].join('\r\n') + '\r\n';
  }

  const leer = () => ({ kurs: null, ausgaben: [] });
  const packe = (stand, erstellt) => JSON.stringify(Object.assign({ app: 'reisekasse', version: 1 }, erstellt ? { erstellt } : {},
    { kurs: stand.kurs, ausgaben: stand.ausgaben }), null, erstellt ? 1 : 0);
  // Prüft alles, bevor etwas übernommen wird: {stand} oder {fehler}.
  function lies(text) {
    let d;
    try { d = JSON.parse(String(text).replace(/^\ufeff/, '')); } catch (e) { return { fehler: 'Die Datei ist keine lesbare Sicherung.' }; }
    if (!d || d.app !== 'reisekasse') return { fehler: 'Das ist keine Sicherung der Reisekasse.' };
    if (d.version !== 1) return { fehler: 'Diese Sicherung stammt aus einer anderen Version der App.' };
    if (!(d.kurs === null || ganz(d.kurs, KURS_MIN, KURS_MAX)) || !Array.isArray(d.ausgaben)) return { fehler: 'Die Sicherung ist beschädigt.' };
    const ids = new Set(), ausgaben = [];
    for (const [i, a] of d.ausgaben.entries()) {
      if (!a || typeof a.id !== 'string' || !a.id || ids.has(a.id) || !ganz(a.satang, 1, MAX_SATANG) || !ganz(a.kurs, KURS_MIN, KURS_MAX)
        || !KATEGORIEN.includes(a.kategorie) || !datumOk(a.datum) || typeof a.notiz !== 'string')
        return { fehler: `Die Sicherung ist beschädigt (Ausgabe ${i + 1}).` };
      ids.add(a.id);
      ausgaben.push({ id: a.id, satang: a.satang, kategorie: a.kategorie, notiz: notiz(a.notiz), datum: a.datum, kurs: a.kurs });
    }
    return { stand: { kurs: d.kurs, ausgaben } };
  }
  return { KATEGORIEN, NOTIZ_MAX, betrag, kurs, cent, geld, baht, euro, eingabe, kursText, tag, datumOk, datumText, tagName, notiz, summe, summen, nachTagen, csv, leer, packe, lies };
})();
