"""Bedient die App in Firefox (ohne Fenster), 375 Punkte breit in einem Rahmen, mit eigenem Wegwerf-Profil.
Nur Standardbibliothek. Bilder landen in dem Ordner, den BILDER angibt."""
import base64, functools, http.server, json, os, pathlib, shutil, subprocess, tempfile, threading, time, urllib.error, urllib.request

APP = pathlib.Path(__file__).resolve().parent.parent
BILDER = os.environ.get('BILDER')
gut = schlecht = 0

def ist(name, a, b=True):
    global gut, schlecht
    if a == b: gut += 1
    else: schlecht += 1; print(f'FEHLER {name}\n  ist:  {a!r}\n  soll: {b!r}')

class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.startswith('/rahmen'):
            b = b'<!DOCTYPE html><body style="margin:0"><iframe style="border:0;width:375px;height:667px"></iframe>'
            self.send_response(200); self.send_header('Content-Type', 'text/html'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        else: super().do_GET()

def server(port=0):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Still, directory=APP.parent))
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s

class Firefox:
    def __init__(self, profil, tz='Asia/Bangkok'):
        import socket
        with socket.socket() as k: k.bind(('127.0.0.1', 0)); port = k.getsockname()[1]
        self.basis = f'http://127.0.0.1:{port}'
        self.p = subprocess.Popen(['geckodriver', '--port', str(port)], env={**os.environ, 'TZ': tz}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(100):
            try: urllib.request.urlopen(self.basis + '/status', timeout=2); break
            except OSError: time.sleep(.1)
        dl = str(pathlib.Path(profil) / 'dl')
        r = self.ruf('POST', '/session', {'capabilities': {'alwaysMatch': {'unhandledPromptBehavior': 'ignore', 'moz:firefoxOptions': {'args': ['-headless', '-profile', str(profil)],
            'prefs': {'browser.download.folderList': 2, 'browser.download.dir': dl, 'browser.download.useDownloadDir': True, 'browser.download.always_ask_before_handling_new_types': False}}}}})
        self.s = '/session/' + r['sessionId']
    def ruf(self, m, pfad, d=None):
        q = urllib.request.Request(self.basis + pfad, method=m, data=None if m != 'POST' else json.dumps(d or {}).encode(), headers={'Content-Type': 'application/json'})
        try: return json.load(urllib.request.urlopen(q, timeout=60))['value']
        except urllib.error.HTTPError as e: raise RuntimeError(json.load(e)['value']['message']) from None
    def geh(self, url): self.ruf('POST', self.s + '/url', {'url': url})
    def js(self, code, *a): return self.ruf('POST', self.s + '/execute/sync', {'script': 'return window.eval("(function(){" + arguments[0] + "\\n})").apply(null, arguments[1])', 'args': [code, list(a)]})
    def warte(self, code, was=''):
        for _ in range(100):
            if self.js('return ' + code): return True
            time.sleep(.1)
        ist('Warten auf ' + (was or code), False); return False
    def el(self, css): return list(self.ruf('POST', self.s + '/element', {'using': 'css selector', 'value': css}).values())[0]
    def tippe(self, css, text): e = self.el(css); self.ruf('POST', f'{self.s}/element/{e}/clear'); text and self.ruf('POST', f'{self.s}/element/{e}/value', {'text': text})
    def klick(self, css): self.ruf('POST', f'{self.s}/element/{self.el(css)}/click')
    def kat(self, name, kasten='kat'): self.klick(f'#{kasten} button:nth-child({["Essen","Unterkunft","Transport","Tauchen","Einkauf","Sonstiges"].index(name)+1})')
    def text(self, css): return self.js('return document.querySelector(arguments[0]).innerText', css).replace('\xa0', ' ')
    def alarm(self, ja):
        t = self.ruf('GET', self.s + '/alert/text').replace('\xa0', ' '); self.ruf('POST', self.s + '/alert/' + ('accept' if ja else 'dismiss')); return t
    def app(self, basis, start='/reisekasse-a/', rahmen='/rahmen'):
        """Lädt die App in den 375 Punkte breiten Rahmen. Der Rahmen selbst kommt offline aus about:blank nicht, daher bleibt er stehen."""
        if rahmen: self.geh(basis + rahmen)
        self.ruf('POST', self.s + '/frame', {'id': None})
        self.js('const f=document.querySelector("iframe");f.src=arguments[0]', basis + start)
        time.sleep(.5); self.ruf('POST', self.s + '/frame', {'id': 0}); self.warte('typeof L!=="undefined" && document.readyState==="complete"', 'App')
    def bild(self, name):
        if BILDER:
            self.ruf('POST', self.s + '/frame', {'id': None}); f = self.el('iframe')
            pathlib.Path(BILDER, name + '.png').write_bytes(base64.b64decode(self.ruf('GET', f'{self.s}/element/{f}/screenshot')))
            self.ruf('POST', self.s + '/frame', {'id': 0})
    def breit(self, wo): ist('kein Querscrollen: ' + wo, self.js('return document.documentElement.scrollWidth<=innerWidth && innerWidth===375'))
    def ende(self):
        try: self.ruf('DELETE', self.s)
        finally: self.p.terminate(); self.p.wait()

def erfasse(f, betrag, kat, notiz=''):
    time.sleep(.75); f.tippe('#betrag', betrag); f.tippe('#notiz', notiz); f.kat(kat); f.klick('#speichern')

def datei_da(ordner, ende):
    for _ in range(50):
        t = [p for p in pathlib.Path(ordner).glob('*' + ende) if p.stat().st_size]
        if t: return t[0]
        time.sleep(.1)

def lauf(profil):
    dl = pathlib.Path(profil) / 'dl'; dl.mkdir()
    srv = server(); port = srv.server_port; basis = f'http://127.0.0.1:{port}'
    f = Firefox(profil)
    try:
        # Fremde und alte Caches anlegen, bevor die App startet
        f.geh(basis + '/rahmen')
        f.js('return Promise.all(["tagesplaner-v9","buecherregal-v2","reisekasse-b-v1","reisekasse-a-v0"].map(n=>caches.open(n))).then(()=>localStorage.setItem("fremd","bleibt"))')
        f.app(basis)
        ist('K3 fragt nach Kurs', [f.text('#kursTitel'), f.js('return $("neu").hidden && $("kursFeld").value===""')], ['Welcher Kurs gilt?', True]); f.breit('Kurs'); f.bild('1-kurs')
        f.tippe('#kursFeld', '0'); f.klick('#kursForm .haupt'); ist('Kurs 0 abgelehnt', 'zwischen 1 und 1000' in f.text('#kursFehler'))
        f.tippe('#kursFeld', '38'); f.klick('#kursForm .haupt')
        # Erfassen
        ist('K14 nichts vorausgewählt', f.js('return document.querySelectorAll("#kat [aria-pressed=true]").length'), 0)
        f.tippe('#betrag', '380'); ist('K4 beim Tippen', f.text('#vorschau'), '= 10,00 €')
        f.klick('#speichern'); ist('K14 Hinweis', [f.text('#neuFehler'), f.js('return S.ausgaben.length')], ['Bitte wähle eine Kategorie.', 0])
        f.klick('#betrag'); ist('Feld hat Fokus', f.js('return document.activeElement.id'), 'betrag')
        f.kat('Essen'); ist('Kategorie nimmt den Fokus weg (Voraussetzung für K15, ohne echte Tastatur)', f.js('return document.activeElement.matches("input")'), False)
        ist('Speichern bei 667 Punkten Höhe ohne Tastatur sichtbar', f.js('const r=$("speichern").getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight')); f.bild('2-erfassen')
        f.klick('#speichern'); ist('K1 erfasst', f.js('const a=S.ausgaben[0];return [a.satang,a.kategorie,a.notiz,a.datum===Logik.tag(new Date()),a.kurs]'), [38000, 'Essen', '', True, 380000])
        ist('Formular leer', f.js('return [$("betrag").value,document.querySelectorAll("#kat [aria-pressed=true]").length]'), ['', 0])
        for t in ['', '-5', 'abc', '1.500', '0']:
            time.sleep(.75); f.tippe('#betrag', t); f.kat('Essen'); f.klick('#speichern'); ist(f'K8 abgelehnt {t!r}', [f.js('return S.ausgaben.length'), f.js('return !$("neuFehler").hidden && $("neuFehler").innerText.length>10')], [1, True])
        erfasse(f, '59.50', 'Transport', '<b>Fähre</b>'); ist('K8 Punkt, Notiz bleibt Text', f.js('return [S.ausgaben[1].satang,S.ausgaben[1].notiz,document.querySelectorAll("#tage b").length]'), [5950, '<b>Fähre</b>', 0])
        # Älteres Datum
        time.sleep(.75); f.tippe('#betrag', '1900'); f.kat('Unterkunft'); f.js('$("datum").value="2026-01-02";$("datum").dispatchEvent(new Event("change"))'); f.klick('#speichern')
        ist('K1 anderes Datum', f.js('return [S.ausgaben[2].datum,$("datum").value===Logik.tag(new Date())]'), ['2026-01-02', True])
        # Neuer Kurs
        f.klick('#kursKnopf'); f.tippe('#kursFeld', '37,5'); f.klick('#kursForm .haupt'); erfasse(f, '3750', 'Tauchen')
        ist('K5 alter Kurs bleibt', f.js('return S.ausgaben.map(a=>a.kurs)'), [380000, 380000, 380000, 375000])
        ist('K6 heute', f.text('#heuteBaht') + ' ' + f.text('#heuteEuro'), '4.189,50 ฿ 111,57 €'); ist('K6 gesamt', f.text('#gesamtBaht') + ' ' + f.text('#gesamtEuro'), '6.089,50 ฿ 161,57 €')
        ist('K6 Kategorien', f.text('#katSummen').split('\n')[:4], ['Essen', '380,00 ฿ 10,00 €', 'Unterkunft', '1.900,00 ฿ 50,00 €']); f.breit('Liste')
        f.js('$("ausgaben").scrollIntoView()'); f.bild('3-liste'); f.js('scrollTo(0,99999)'); f.bild('4-unten')
        # Lange Notizen: nur gezeichnet, nicht gespeichert
        for n in ['Abendessen am Hafen mit Nudelsuppe und zwei Fruchtsäften', 'x' * 200]:
            aus = f.js('const S0=S;S={kurs:S.kurs,ausgaben:[{id:"t",satang:1e9,kategorie:"Unterkunft",notiz:arguments[0],datum:heute,kurs:10000}]};zeichne();const raus=[...document.querySelectorAll(".liste")].flatMap(l=>[...l.querySelectorAll("span")].map(s=>{const r=document.createRange();r.selectNodeContents(s);return r.getBoundingClientRect().right}).map(x=>x-(l.getBoundingClientRect().right-12))).reduce((a,b)=>Math.max(a,b));const b=document.documentElement.scrollWidth;S=S0;zeichne();return [raus,b<=innerWidth]', n)
            ist(f'R1 Notiz mit {len(n)} Zeichen bleibt in der Karte (Überstand {aus[0]:.1f})', [aus[0] < .5, aus[1]], [True, True])
        f.js('$("tabHinweis").hidden=false'); f.breit('Hinweis Home-Bildschirm'); f.js('$("tabHinweis").hidden=true')
        # Ändern, Kurs korrigieren
        f.klick('#tage button[data-id="' + f.js('return S.ausgaben[0].id') + '"]'); f.breit('Dialog'); f.bild('5-aendern')
        f.tippe('#altKurs', '40'); ist('Vorschau im Dialog', f.text('#altVorschau'), '9,50 €'); f.klick('#alt .haupt')
        ist('K13 nur diese Ausgabe', f.js('return [S.kurs,S.ausgaben.map(a=>a.kurs)]'), [375000, [400000, 380000, 380000, 375000]])
        erste = '#tage button[data-id="' + f.js('return S.ausgaben[0].id') + '"]'
        f.klick(erste); f.tippe('#altBetrag', '-1'); f.klick('#alt .haupt'); ist('Ändern prüft', f.text('#altFehler'), 'Der Betrag muss größer als 0 sein.')
        f.tippe('#altBetrag', '400'); f.kat('Einkauf', 'altKat'); f.klick('#alt .haupt'); ist('K7 geändert', f.js('return [S.ausgaben[0].satang,S.ausgaben[0].kategorie,$("dialog").open]'), [40000, 'Einkauf', False])
        f.klick(erste); f.klick('#loeschen'); ist('K7 fragt nach', 'wirklich löschen?' in f.alarm(False)); ist('Abbruch behält', f.js('return S.ausgaben.length'), 4)
        f.klick('#loeschen'); f.alarm(True); ist('K7 gelöscht', f.js('return S.ausgaben.length'), 3)
        # Dateien
        f.klick('#csv'); p = datei_da(dl, '.csv'); roh = p.read_bytes() if p else b''
        tag = f.js('return L.datumText(heute)')
        ist('K10 CSV', [roh[:3], roh.decode('utf-8-sig').split('\r\n')[1:]], [b'\xef\xbb\xbf', ['02.01.2026;Unterkunft;"";1900,00;38;50,00', tag + ';Transport;"<b>Fähre</b>";59,50;38;1,57', tag + ';Tauchen;"";3750,00;37,5;100,00', '']])
        f.klick('#sichern'); p = datei_da(dl, '.json'); vorher = f.js('return JSON.stringify(S)'); ist('Sicherung erstellt', bool(p))
        def hole(text):
            f.js('const d=new DataTransfer();d.items.add(new File([arguments[0]],"s.json"));$("datei").files=d.files;$("datei").dispatchEvent(new Event("change"))', text); time.sleep(.4)
        hole('kaputt'); ist('K10 kaputte Datei ändert nichts', [f.js('return JSON.stringify(S)') == vorher, 'unverändert' in f.text('#dateiFehler')], [True, True])
        erfasse(f, '1', 'Essen'); hole(p.read_text()); ist('fragt nach', 'Jetzt: 4 Ausgaben. Danach: 3' in f.alarm(False)); ist('Abbruch ändert nichts', f.js('return S.ausgaben.length'), 4)
        hole(p.read_text()); f.alarm(True); time.sleep(.3); ist('K10 wiederhergestellt', f.js('return JSON.stringify(S)'), vorher)
        # Tageswechsel mit gestellter Uhr
        f.js('const E=Date;window.Date=class extends E{constructor(...a){a.length?super(...a):super(E.now()+864e5)}};document.dispatchEvent(new Event("visibilitychange"))')
        ist('K9 nach Mitternacht heute 0', [f.text('#heuteBaht'), f.js('return $("datum").value===Logik.tag(new Date())'), 'Gestern' in f.text('#tage')], ['0,00 ฿', True, True])
        ist('Zeitzone Bangkok', f.js('return new Date().getTimezoneOffset()'), -420)
        # Speicher voll
        f.js('Storage.prototype.setItem=()=>{throw new Error("voll")}'); erfasse(f, '5', 'Essen')
        ist('voller Speicher: Hinweis, Eingabe bleibt', [f.js('return S.ausgaben.length'), f.js('return $("betrag").value'), 'nicht gespeichert' in f.text('#neuFehler')], [3, '5', True])
        f.warte('$("offline").innerText', 'Bereit für den Flugmodus')
        ist('nur eigener Cache gelöscht', f.js('return caches.keys().then(k=>k.sort())'), ['buecherregal-v2', 'reisekasse-a-v1', 'reisekasse-b-v1', 'tagesplaner-v9'])
        ist('fremder Speicher bleibt', f.js('return localStorage.getItem("fremd")'), 'bleibt')
    finally: f.ende(); srv.shutdown(); srv.server_close()
    # Server ist aus, Browser startet neu
    f = Firefox(profil)
    try:
        for weg in ['/reisekasse-a/', '/reisekasse-a/index.html']:
            f.geh(basis + weg); f.warte('typeof L!=="undefined"', 'App ohne Netz')
            ist('K11 ohne Netz nach Neustart ' + weg, f.js('return S.ausgaben.length'), 3)
        erfasse(f, '75', 'Essen'); ist('K11 Erfassen ohne Netz', f.js('return JSON.parse(localStorage.getItem(KEY)).ausgaben.length'), 4)
        # Befunde aus dem Review
        ist('R4 Fertig im Notizfeld speichert nicht', f.js('$("betrag").value="1";$("notiz").focus();const e=new KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true});$("notiz").dispatchEvent(e);return [e.defaultPrevented,document.activeElement===$("notiz")]'), [True, False])
        erfasse(f, '20', 'Essen'); f.js('const n=Date.now();window.echt=Date.now;Date.now=()=>n-36e5'); erfasse(f, '21', 'Essen')
        ist('R3 Uhr zurückgestellt', f.js('Date.now=echt;return S.ausgaben.length'), 6)
        f.js('navigator.canShare=()=>true;navigator.share=d=>{window.geteilt=[d.files[0].name,d.files[0].type];return Promise.resolve()};Object.defineProperty(navigator,"maxTouchPoints",{value:5,configurable:true})')
        f.klick('#csv'); time.sleep(.2); ist('Teilen-Dialog CSV (nachgebildet)', f.js('return [geteilt[0].endsWith(".csv"),geteilt[1]]'), [True, 'text/csv'])
        f.klick('#sichern'); time.sleep(.2); ist('Teilen-Dialog Sicherung (nachgebildet)', f.js('return [geteilt[0].endsWith(".json"),geteilt[1]]'), [True, 'application/json'])
        f.js('oeffne(S.ausgaben.at(-1).id);const d=JSON.parse(localStorage[KEY]);d.ausgaben.pop();localStorage[KEY]=JSON.stringify(d)'); f.klick('#alt .haupt')
        ist('R6 anderswo gelöscht', f.js('return [$("dialog").open,$("altFehler").innerText.includes("inzwischen")]'), [True, True]); f.js('$("dialog").close()')
        f.js('window.weg=localStorage[KEY];localStorage.removeItem(KEY)'); erfasse(f, '22', 'Essen')
        ist('R5 Daten verschwunden: Meldung', 'nicht mehr da' in f.text('#neuFehler'))
        f.js('oeffne(S.ausgaben[0].id)'); f.klick('#loeschen'); f.alarm(True); ist('R5 Löschen verwirft den Rest nicht', f.js('return S.ausgaben.length>1 && localStorage.getItem(KEY)===null')); f.js('$("dialog").close()')
        f.js('localStorage[KEY]=weg')
        # Unlesbare Daten
        f.js('localStorage.setItem(KEY,"kaputt")'); f.geh(basis + '/reisekasse-a/'); f.warte('typeof L!=="undefined"')
        ist('Unlesbares wird aufgehoben', [f.js('return Object.keys(localStorage).filter(k=>k.startsWith("reisekasse-a-defekt-")).map(k=>localStorage[k])'), 'beiseitegelegt' in f.text('#hinweis')], [['kaputt'], True])
        ist('R7 Unlesbares lässt sich sichern', f.js('return !$("defekt").hidden'))
        f.klick('#defekt'); p = datei_da(dl, '.txt'); ist('R7 Datei', p and p.read_text(), 'kaputt')
    finally: f.ende()

if __name__ == '__main__':
    # Firefox aus dem Snap darf nur in seinen eigenen Ordner schreiben.
    snap = pathlib.Path.home() / 'snap/firefox/common'
    profil = tempfile.mkdtemp(prefix='reisekasse-test-', dir=snap if snap.exists() else None)
    try: lauf(profil)
    finally: shutil.rmtree(profil, ignore_errors=True)
    print(f'Oberfläche: {gut} bestanden, {schlecht} fehlgeschlagen')
    raise SystemExit(bool(schlecht))
