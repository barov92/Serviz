// ===== Сервиз – web app: ремонти, търсене по номер / марка / модел =====
// Таблица "Ремонти" (създава се от importOld):
//   Дата | Номер | Марка | Модел | Км | Процедура | Цена € | Цена оригинал | Валута | Източник
// Цените преди 01.01.2026 са в лева → "Цена €" = лева / 1.95583; оригиналът се пази.
//
// Първоначална настройка (от редактора):
//   1) попълни EXEC_URL, Ctrl+S
//   2) setupTokens  – създава ключа и показва линка
//   3) importOld    – обединява старите листове в "Ремонти"
//   4) Deploy → Web app (Execute as: Me, Who has access: Anyone)

const EXEC_URL = '';                       // Web app URL (завършва на /exec)

const SH_JOBS = 'Ремонти';
const HDR_JOBS = ['Дата', 'Номер', 'Марка', 'Модел', 'Км', 'Процедура', 'Цена €', 'Цена оригинал', 'Валута', 'Източник', 'Клиент', 'Телефон'];
const BGN_PER_EUR = 1.95583;
const EURO_START = new Date(2026, 0, 1);

// Марки: правилно изписване + честите грешки (малки букви → как да се показва)
const BRAND_ALIASES = {
  'audi': 'Audi', 'ауди': 'Audi',
  'bmw': 'BMW', 'бмв': 'BMW',
  'mercedes': 'Mercedes', 'mercedes-benz': 'Mercedes', 'mercedes benz': 'Mercedes', 'mercedez': 'Mercedes', 'мерцедес': 'Mercedes', 'mb': 'Mercedes',
  'vw': 'VW', 'volkswagen': 'VW', 'volkswagon': 'VW', 'folksvagen': 'VW', 'фолксваген': 'VW', 'фолцваген': 'VW',
  'opel': 'Opel', 'опел': 'Opel',
  'ford': 'Ford', 'форд': 'Ford',
  'renault': 'Renault', 'reno': 'Renault', 'рено': 'Renault',
  'peugeot': 'Peugeot', 'pejo': 'Peugeot', 'peujo': 'Peugeot', 'пежо': 'Peugeot',
  'citroen': 'Citroen', 'citroën': 'Citroen', 'citroien': 'Citroen', 'ситроен': 'Citroen',
  'toyota': 'Toyota', 'тойота': 'Toyota',
  'nissan': 'Nissan', 'nisan': 'Nissan', 'нисан': 'Nissan',
  'mitsubishi': 'Mitsubishi', 'micobishi': 'Mitsubishi', 'мицобиши': 'Mitsubishi', 'мицубиши': 'Mitsubishi', 'mitcubishi': 'Mitsubishi', 'mitsubisi': 'Mitsubishi', 'mitsubushi': 'Mitsubishi',
  'honda': 'Honda', 'хонда': 'Honda',
  'mazda': 'Mazda', 'мазда': 'Mazda',
  'hyundai': 'Hyundai', 'hundai': 'Hyundai', 'hunday': 'Hyundai', 'hyundy': 'Hyundai', 'хюндай': 'Hyundai',
  'kia': 'Kia', 'киа': 'Kia',
  'skoda': 'Skoda', 'shkoda': 'Skoda', 'škoda': 'Skoda', 'шкода': 'Skoda',
  'seat': 'Seat', 'сеат': 'Seat',
  'fiat': 'Fiat', 'фиат': 'Fiat',
  'alfa': 'Alfa Romeo', 'alfa romeo': 'Alfa Romeo', 'алфа': 'Alfa Romeo',
  'volvo': 'Volvo', 'волво': 'Volvo',
  'dacia': 'Dacia', 'дачия': 'Dacia',
  'suzuki': 'Suzuki', 'сузуки': 'Suzuki',
  'subaru': 'Subaru', 'субару': 'Subaru',
  'chevrolet': 'Chevrolet', 'chevy': 'Chevrolet', 'шевролет': 'Chevrolet',
  'land rover': 'Land Rover', 'landrover': 'Land Rover', 'range rover': 'Land Rover',
  'jeep': 'Jeep', 'джип': 'Jeep',
  'lada': 'Lada', 'лада': 'Lada',
  'iveco': 'Iveco', 'ивеко': 'Iveco',
  'smart': 'Smart', 'mini': 'Mini', 'porsche': 'Porsche', 'lexus': 'Lexus', 'jaguar': 'Jaguar',
  // кирилски изписвания, срещани в данните
  'фолкс': 'VW', 'фолксваген': 'VW', 'фолцваген': 'VW', 'фолсваген': 'VW', 'вв': 'VW',
  'тоюота': 'Toyota', 'тоета': 'Toyota', 'тойота': 'Toyota',
  'мерцедес бенц': 'Mercedes', 'мерц': 'Mercedes',
  'опел': 'Opel', 'ауди': 'Audi', 'форд': 'Ford', 'рено': 'Renault', 'пежо': 'Peugeot', 'ситроен': 'Citroen',
  'хонда': 'Honda', 'мазда': 'Mazda', 'нисан': 'Nissan', 'шкода': 'Skoda', 'сеат': 'Seat', 'фиат': 'Fiat',
  'волво': 'Volvo', 'дачия': 'Dacia', 'хюндай': 'Hyundai', 'хюндаи': 'Hyundai', 'киа': 'Kia', 'сузуки': 'Suzuki',
  'субару': 'Subaru', 'ланд ровър': 'Land Rover', 'лада': 'Lada', 'шевролет': 'Chevrolet', 'алфа ромео': 'Alfa Romeo',
  'chrysler': 'Chrysler', 'dodge': 'Dodge', 'daewoo': 'Daewoo', 'rover': 'Rover', 'saab': 'Saab', 'lancia': 'Lancia'
};
const DEFAULT_BRANDS = ['Audi', 'BMW', 'Mercedes', 'VW', 'Opel', 'Ford', 'Renault', 'Peugeot', 'Citroen', 'Toyota',
  'Nissan', 'Mitsubishi', 'Honda', 'Mazda', 'Hyundai', 'Kia', 'Skoda', 'Seat', 'Fiat', 'Volvo', 'Dacia', 'Suzuki'];

// ================= каталог: марки и модели =================
// Официалните марки и модели. Записват се в sheet "Марки_модели" (Марка | Модел) при първо
// зареждане – там можеш да добавяш/махаш. Подсказките в приложението идват само оттук.
const CATALOG = {
  'Alfa Romeo': '145,146,147,155,156,159,164,166,Brera,Giulia,Giulietta,GT,GTV,MiTo,Spider,Stelvio,Tonale',
  'Audi': '80,90,100,200,A1,A2,A3,A4,A4 Allroad,A5,A6,A6 Allroad,A7,A8,Q2,Q3,Q4,Q5,Q7,Q8,TT,R8,e-tron,S3,S4,S5,S6,RS3,RS4,RS6',
  'BMW': '114,116,118,120,123,125,130,135,216,218,220,316,318,320,323,325,328,330,335,340,418,420,428,430,435,518,520,523,525,528,530,535,540,545,550,630,635,640,645,650,730,740,745,750,760,840,M3,M5,X1,X2,X3,X4,X5,X6,X7,Z3,Z4,i3,i4,iX',
  'Chevrolet': 'Aveo,Captiva,Cruze,Epica,Kalos,Lacetti,Matiz,Nubira,Orlando,Spark,Tacuma,Trax',
  'Chrysler': '300C,Grand Voyager,PT Cruiser,Sebring,Voyager',
  'Citroen': 'Berlingo,C-Crosser,C1,C2,C3,C3 Aircross,C3 Picasso,C4,C4 Cactus,C4 Grand Picasso,C4 Picasso,C5,C5 Aircross,C6,C8,DS3,DS4,DS5,Jumper,Jumpy,Nemo,Saxo,Xantia,Xsara,Xsara Picasso,ZX',
  'Dacia': 'Dokker,Duster,Jogger,Lodgy,Logan,Sandero,Spring',
  'Daewoo': 'Espero,Kalos,Lanos,Leganza,Matiz,Nexia,Nubira,Tacuma',
  'Dodge': 'Caliber,Journey,Nitro,RAM',
  'Fiat': '500,500L,500X,Brava,Bravo,Croma,Doblo,Ducato,Fiorino,Grande Punto,Idea,Linea,Marea,Multipla,Palio,Panda,Punto,Qubo,Scudo,Sedici,Seicento,Stilo,Tipo,Ulysse',
  'Ford': 'B-Max,C-Max,EcoSport,Edge,Escort,Fiesta,Focus,Fusion,Galaxy,Ka,Kuga,Mondeo,Mustang,Puma,Ranger,S-Max,Scorpio,Sierra,Tourneo,Tourneo Connect,Transit,Transit Connect,Transit Custom',
  'Honda': 'Accord,City,Civic,CR-V,FR-V,HR-V,Insight,Jazz,Legend,Prelude,Stream',
  'Hyundai': 'Accent,Atos,Coupe,Elantra,Getz,H-1,i10,i20,i30,i40,ix20,ix35,Kona,Matrix,Santa Fe,Sonata,Terracan,Trajet,Tucson',
  'Isuzu': 'D-Max,Trooper',
  'Iveco': 'Daily',
  'Jaguar': 'E-Pace,F-Pace,S-Type,X-Type,XE,XF,XJ',
  'Jeep': 'Cherokee,Compass,Grand Cherokee,Renegade,Wrangler',
  'Kia': 'Carens,Carnival,Ceed,Cerato,Niro,Opirus,Picanto,ProCeed,Rio,Sorento,Soul,Sportage,Stonic,Venga,XCeed',
  'Lada': '110,111,112,2101,2105,2106,2107,Granta,Kalina,Niva,Priora,Samara,Vesta',
  'Lancia': 'Delta,Lybra,Musa,Phedra,Thesis,Ypsilon',
  'Land Rover': 'Defender,Discovery,Discovery Sport,Freelander,Range Rover,Range Rover Evoque,Range Rover Sport,Range Rover Velar',
  'Lexus': 'CT,ES,GS,IS,LS,NX,RX,UX',
  'Mazda': '2,3,5,6,121,323,626,CX-3,CX-30,CX-5,CX-7,CX-9,MX-5,Premacy,RX-8,Tribute',
  'Mercedes': 'A,B,C,CL,CLA,CLC,CLK,CLS,E,G,GL,GLA,GLB,GLC,GLE,GLK,GLS,ML,R,S,SL,SLK,Citan,Sprinter,V,Viano,Vito,X',
  'Mini': 'Clubman,Cooper,Countryman,One,Paceman',
  'Mitsubishi': 'ASX,Carisma,Colt,Eclipse Cross,Galant,Grandis,L200,Lancer,Outlander,Pajero,Pajero Pinin,Pajero Sport,Space Star,Space Wagon',
  'Nissan': 'Almera,Almera Tino,Juke,Leaf,Micra,Murano,Navara,Note,NV200,Pathfinder,Patrol,Primastar,Primera,Pulsar,Qashqai,Terrano,X-Trail',
  'Opel': 'Adam,Agila,Antara,Astra,Calibra,Combo,Corsa,Crossland,Frontera,Grandland,Insignia,Kadett,Meriva,Mokka,Movano,Omega,Signum,Tigra,Vectra,Vivaro,Zafira',
  'Peugeot': '106,107,108,206,207,208,306,307,308,405,406,407,508,605,607,806,807,1007,2008,3008,4007,5008,Bipper,Boxer,Expert,Partner,Rifter',
  'Porsche': '911,Boxster,Cayenne,Cayman,Macan,Panamera,Taycan',
  'Renault': 'Captur,Clio,Espace,Fluence,Grand Scenic,Kadjar,Kangoo,Koleos,Laguna,Master,Megane,Modus,Scenic,Symbol,Talisman,Thalia,Trafic,Twingo,Vel Satis,Zoe',
  'Rover': '25,45,75,200,400,600',
  'Saab': '9-3,9-5',
  'Seat': 'Alhambra,Altea,Arona,Ateca,Cordoba,Ibiza,Leon,Tarraco,Toledo',
  'Skoda': 'Citigo,Fabia,Felicia,Kamiq,Karoq,Kodiaq,Octavia,Rapid,Roomster,Scala,Superb,Yeti',
  'Smart': 'ForFour,ForTwo',
  'SsangYong': 'Korando,Kyron,Musso,Rexton,Tivoli',
  'Subaru': 'Forester,Impreza,Legacy,Outback,XV',
  'Suzuki': 'Grand Vitara,Ignis,Jimny,Liana,Splash,Swift,SX4,Vitara,Wagon R',
  'Tesla': 'Model 3,Model S,Model X,Model Y',
  'Toyota': 'Auris,Avensis,Aygo,C-HR,Camry,Celica,Corolla,Corolla Verso,Hilux,Land Cruiser,Previa,Prius,RAV4,Verso,Yaris',
  'Volvo': 'C30,C70,S40,S60,S80,S90,V40,V50,V60,V70,V90,XC40,XC60,XC70,XC90',
  'VW': 'Amarok,Arteon,Beetle,Bora,Caddy,Crafter,Eos,Fox,Golf,Golf Plus,ID.3,ID.4,Jetta,Lupo,Multivan,Passat,Passat CC,Polo,Scirocco,Sharan,T-Cross,T-Roc,Tiguan,Touareg,Touran,Transporter,Up,Vento'
};
const SH_CAT = 'Марки_модели';

let CAT_CACHE_ = null;
function catalog_() {
  if (CAT_CACHE_) return CAT_CACHE_;
  const sh = sheet_(SH_CAT, ['Марка', 'Модел']);
  if (sh.getLastRow() < 2) {
    const rows = [];
    Object.keys(CATALOG).forEach(b => CATALOG[b].split(',').forEach(m => rows.push([b, m.trim()])));
    sh.getRange(2, 1, rows.length, 2).setValues(rows);
  }
  const models = {};
  const n = sh.getLastRow();
  sh.getRange(2, 1, n - 1, 2).getValues().forEach(r => {
    const b = String(r[0] || '').trim(), m = String(r[1] || '').trim();
    if (!b) return;
    models[b] = models[b] || [];
    if (m && models[b].indexOf(m) < 0) models[b].push(m);
  });
  CAT_CACHE_ = { brands: Object.keys(models).sort((a, b) => a.localeCompare(b)), models: models };
  return CAT_CACHE_;
}

// ================= администрация =================
function adminGuard_() {
  const active = Session.getActiveUser().getEmail();
  if (!active || active !== Session.getEffectiveUser().getEmail()) throw new Error('Само от редактора');
}

function setupTokens() {
  adminGuard_();
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('TOKEN_OWNER')) {
    p.setProperty('TOKEN_OWNER', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8));
  }
  showLinks();
}

function showLinks() {
  adminGuard_();
  const url = String(EXEC_URL || '').trim().replace(/\?.*$/, '');
  if (!/\/exec$/.test(url)) {
    Logger.log('⚠ Попълни EXEC_URL най-горе с адреса, който завършва на /exec, Ctrl+S и пусни showLinks отново.');
    return;
  }
  Logger.log('Линк към приложението: ' + url + '?k=' + PropertiesService.getScriptProperties().getProperty('TOKEN_OWNER'));
}

// Генерира нов ключ (старият линк спира да работи).
function resetToken() {
  adminGuard_();
  PropertiesService.getScriptProperties().deleteProperty('TOKEN_OWNER');
  setupTokens();
}

function auth_(token) {
  const t = PropertiesService.getScriptProperties().getProperty('TOKEN_OWNER');
  if (!token || token !== t) throw new Error('Нямаш достъп');
}

// ================= API за страницата в GitHub Pages =================
// Страницата праща POST с текст {"fn": "...", "args": [ключ, ...]} (Content-Type: text/plain – без CORS preflight).
// Отговор: {"ok": true, "result": ...} или {"ok": false, "error": "..."}.
const API_FUNCS = { getData: getData, addJob: addJob, updateJob: updateJob, deleteJob: deleteJob };

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const fn = API_FUNCS[req.fn];
    if (!fn) return json_({ ok: false, error: 'Непозната операция' });
    return json_({ ok: true, result: fn.apply(null, req.args || []) });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function doGet(e) {
  const token = (e && e.parameter && e.parameter.k) || '';
  // проверка дали API-то работи: …/exec?ping=1
  if (e && e.parameter && e.parameter.ping) return json_({ ok: true, app: 'servis' });
  try { auth_(token); } catch (err) {
    return HtmlService.createHtmlOutput('<p style="font-family:sans-serif;padding:24px">Нямаш достъп.</p>');
  }
  const t = HtmlService.createTemplateFromFile('Index');
  t.token = token;
  return t.evaluate()
    .setTitle('Сервиз')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');
}

// ================= помощни =================
function sheet_(name, headers) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(headers); }
  return sh;
}

function toDate_(v) {
  if (v instanceof Date) return isNaN(v) ? null : v;
  if (typeof v === 'number') {
    if (v < 20000 || v > 80000) return null;
    const d = new Date(1899, 11, 30); d.setDate(d.getDate() + Math.floor(v)); return d;
  }
  const s = String(v || '').trim();
  const n = s.match(/\d+/g);
  if (!n || n.length < 3) return null;
  let y, m, d;
  if (n[0].length === 4) { y = +n[0]; m = +n[1]; d = +n[2]; }
  else { d = +n[0]; m = +n[1]; y = n[2].length === 2 ? 2000 + +n[2] : +n[2]; }
  if (m > 12 && d <= 12) { const t = m; m = d; d = t; }
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1990 || y > 2100) return null;
  return new Date(y, m - 1, d);
}

function num_(v) {
  if (v === null || v === undefined || String(v).trim() === '') return NaN;
  if (typeof v === 'number') return v;
  let t = String(v).replace(/[^\d,.\-]/g, '');
  if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');   // 1.234,50
  else t = t.replace(/,/g, '');                                           // 1,234.50 / 1234
  return t === '' ? NaN : Number(t);
}

function iso_(d) { return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd'); }

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

// Номер: главни букви, без интервали, кирилица → латиница (СО3380АС → CO3380AC)
function normPlate_(p) {
  const map = { 'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'У': 'Y', 'Х': 'X' };
  return String(p || '').toUpperCase().replace(/[\s\-]/g, '').replace(/[АВЕКМНОРСТУХ]/g, c => map[c]);
}

function normBrand_(b) {
  const t = String(b || '').trim().replace(/\s+/g, ' ');
  if (!t) return '';
  const low = t.toLowerCase();
  const a = BRAND_ALIASES[low];
  const cat = catalog_();
  const hit = cat.brands.find(x => x.toLowerCase() === (a ? a.toLowerCase() : low));
  if (hit) return hit;
  if (a) return a;
  return t.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

function caseRest_(r) {
  return r.replace(/\S+/g, w => (w.length <= 3 || /\d/.test(w)) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

// Модел: ако започва с модел от каталога за марката, взима официалното изписване
// ("golf 4" → "Golf 4", "e220 cdi" → "E220 CDI", "a4 avant" → "A4 Avant").
function normModel_(m, brand) {
  const t = String(m || '').trim().replace(/\s+/g, ' ');
  if (!t) return '';
  const low = t.toLowerCase();
  const list = (catalog_().models[brand] || []).slice().sort((a, b) => b.length - a.length);
  for (let i = 0; i < list.length; i++) {
    const c = list[i], cl = c.toLowerCase();
    if (low.indexOf(cl) !== 0) continue;
    const next = low.charAt(cl.length);
    const endsDigit = /\d$/.test(cl);
    if (next === '' || next === ' ' || /\d/.test(next) || endsDigit || next === '-') {
      return c + caseRest_(t.slice(c.length));
    }
  }
  return caseRest_(t);
}

// Пусни от редактора след промяна в "Марки_модели": изравнява номера, марки и модели в "Ремонти".
function normalizeAll() {
  adminGuard_();
  const sh = sheet_(SH_JOBS, HDR_JOBS);
  const n = sh.getLastRow();
  if (n < 2) return;
  const rng = sh.getRange(2, 2, n - 1, 3);              // Номер | Марка | Модел
  let changed = 0;
  const vals = rng.getValues().map(r => {
    const pl = normPlate_(r[0]), b = normBrand_(r[1]), m = normModel_(r[2], b);
    if (pl !== r[0] || b !== r[1] || m !== r[2]) changed++;
    return [pl, b, m];
  });
  rng.setValues(vals);
  cacheClear_();
  Logger.log('Изравнени редове: ' + changed);
}

// ================= импорт на старите листове =================
// Чете всички листове със заглавен ред, съдържащ "Marka" (Лист1, копие на Лист1, ...),
// намира колоните по заглавие, премахва дублираните редове (от копираните листове)
// и записва всичко в "Ремонти". Може да се пуска повторно – презаписва "Ремонти".
function importOld() {
  adminGuard_();
  const ss = SpreadsheetApp.getActive();
  const out = [], seen = {};
  let dup = 0;
  const report = [];
  const headerMap = row => {
    const col = {};
    row.forEach((h, j) => {
      const k = String(h).trim().toLowerCase();
      if (/^nomer|^номер|^рег/.test(k)) col.plate = j;
      else if (/^marka|^марка|^brand/.test(k)) col.brand = j;
      else if (/^model|^модел/.test(k)) col.model = j;
      else if (/^kilom|^км|^km|^километ|^пробег/.test(k)) col.km = j;
      else if (/^proced|^процед|^ремонт|^услуга/.test(k)) col.proc = j;
      else if (/^cena|^цена|^сума/.test(k)) col.price = j;
      else if (/^data|^дата|^date/.test(k)) col.date = j;
    });
    return col;
  };
  // като резерва: подредбата от Лист1 (Номер, Марка, Модел, Км, Процедура, Цена, -, Дата)
  let lastCol = { plate: 0, brand: 1, model: 2, km: 3, proc: 4, price: 5, date: 7 };
  const sheets = ss.getSheets().filter(sh => [SH_JOBS, SH_CAT].indexOf(sh.getName()) < 0);
  sheets.forEach(sh => {
    const n = sh.getLastRow(), c = sh.getLastColumn();
    if (n < 2 || c < 3) { report.push(sh.getName() + ': празен – пропуснат'); return; }
    const vals = sh.getRange(1, 1, n, c).getValues();
    let hr = -1, col = null;
    for (let i = 0; i < Math.min(10, vals.length); i++) {
      const m = headerMap(vals[i]);
      if (m.brand !== undefined && (m.proc !== undefined || m.model !== undefined)) { hr = i; col = m; break; }
    }
    let how = 'по заглавия';
    if (hr < 0) {
      // без заглавен ред: ако изглежда като същата таблица (дата в колоната за дата), ползваме последната подредба
      const sample = vals.slice(0, 30).filter(r => toDate_(r[lastCol.date]));
      if (sample.length < 3) { report.push('⚠ ' + sh.getName() + ': не прилича на таблица с ремонти – пропуснат'); return; }
      col = lastCol; hr = -1; how = 'без заглавия – по подредбата на ' + 'предишния лист';
    } else {
      lastCol = col;
    }
    let added = 0;
    let noDate = 0;
    for (let i = hr + 1; i < vals.length; i++) {
      const r = vals[i];
      const g = k => (col[k] === undefined ? '' : r[col[k]]);
      const brand = normBrand_(g('brand')), model = normModel_(g('model'), brand), proc = String(g('proc') || '').trim();
      const plate = normPlate_(g('plate'));
      if (!brand && !model && !proc && !plate) continue;
      const d = toDate_(g('date'));
      const priceRaw = g('price');
      const price = num_(priceRaw);
      // валутата се определя само по датата: до 31.12.2025 – лева, от 2026 – евро
      // (дори клетката да е форматирана с "лв" по навик)
      if (!d) noDate++;
      const isBgn = !d || d < EURO_START;
      const eur = isNaN(price) ? '' : Math.round((isBgn ? price / BGN_PER_EUR : price) * 100) / 100;
      const km = num_(g('km'));
      const key = [d ? iso_(d) : '', plate, brand.toLowerCase(), model.toLowerCase(), isNaN(km) ? '' : km, proc.toLowerCase(), isNaN(price) ? '' : price].join('|');
      if (seen[key]) { dup++; continue; }
      seen[key] = 1;
      out.push([d || '', plate, brand, model, isNaN(km) ? '' : km, proc, eur, isNaN(price) ? '' : price, isNaN(price) ? '' : (isBgn ? 'BGN' : 'EUR'), sh.getName(), '', '']);
      added++;
    }
    report.push(sh.getName() + ': ' + added + ' реда (' + how + ')' + (noDate ? ' · без дата: ' + noDate : ''));
  });
  const sh = sheet_(SH_JOBS, HDR_JOBS);
  // записите, въведени от приложението, се пазят при повторен импорт
  const keep = sh.getLastRow() > 1
    ? sh.getRange(2, 1, sh.getLastRow() - 1, HDR_JOBS.length).getValues().filter(r => String(r[9]) === 'приложение')
    : [];
  keep.forEach(r => out.push(r));
  out.sort((a, b) => (a[0] instanceof Date ? a[0].getTime() : 0) - (b[0] instanceof Date ? b[0].getTime() : 0));
  if (keep.length) report.push('запазени записи от приложението: ' + keep.length);
  sh.clearContents();
  sh.getRange(1, 1, 1, HDR_JOBS.length).setValues([HDR_JOBS]);
  if (out.length) sh.getRange(2, 1, out.length, HDR_JOBS.length).setValues(out);
  sh.getRange('A:A').setNumberFormat('dd.mm.yyyy');
  sh.getRange('G:H').setNumberFormat('#,##0.00');
  sh.setFrozenRows(1);
  report.forEach(r => Logger.log(r));
  cacheClear_();
  Logger.log('Общо в "Ремонти": ' + out.length + ' · пропуснати дубликати: ' + dup);
}

// ================= данни за приложението =================
function readJobs_() {
  const sh = sheet_(SH_JOBS, HDR_JOBS);
  const n = sh.getLastRow();
  if (n < 2) return [];
  const cols = Math.max(12, Math.min(sh.getLastColumn(), 12));
  return sh.getRange(2, 1, n - 1, cols).getValues().map((r, i) => {
    const d = toDate_(r[0]);
    return {
      row: i + 2, iso: d ? iso_(d) : '', plate: normPlate_(r[1]), brand: String(r[2] || ''),
      model: String(r[3] || ''), km: isNaN(num_(r[4])) ? '' : num_(r[4]), proc: String(r[5] || ''),
      eur: isNaN(num_(r[6])) ? '' : num_(r[6]),
      client: String(r[10] || '').trim(), phone: String(r[11] || '').trim()
    };
  }).filter(j => j.brand || j.model || j.proc || j.plate);
}

// Компактен формат: [row, iso, plate, brand, model, km, proc, eur, client, phone]
function pack_(j) { return [j.row, j.iso, j.plate, j.brand, j.model, j.km, j.proc, j.eur, j.client || '', j.phone || '']; }

// Телефон: само цифри и + (0888 12 34 56 → 0888123456)
function normPhone_(p) { return String(p || '').replace(/[^\d+]/g, ''); }

// Заглавията "Клиент" и "Телефон" в K1:L1, ако липсват
function ensureClientCols_(sh) {
  if (String(sh.getRange(1, 11).getValue()) !== 'Клиент') sh.getRange(1, 11, 1, 2).setValues([['Клиент', 'Телефон']]);
}

// Данните се кешират (CacheService, до 6 часа) на парчета по 90 KB.
// Кешът се изчиства при всеки запис, редакция, изтриване и импорт.
const CACHE_KEY = 'svc_data_v2';
function cacheGet_() {
  try {
    const c = CacheService.getScriptCache();
    const n = Number(c.get(CACHE_KEY + '_n'));
    if (!n) return null;
    const keys = []; for (let i = 0; i < n; i++) keys.push(CACHE_KEY + '_' + i);
    const parts = c.getAll(keys);
    let str = '';
    for (let i = 0; i < n; i++) { const v = parts[CACHE_KEY + '_' + i]; if (v == null) return null; str += v; }
    return str;
  } catch (e) { return null; }
}
function cachePut_(str) {
  try {
    const c = CacheService.getScriptCache();
    const size = 90000, obj = {};
    let n = 0;
    for (let i = 0; i < str.length; i += size) obj[CACHE_KEY + '_' + (n++)] = str.slice(i, i + size);
    obj[CACHE_KEY + '_n'] = String(n);
    c.putAll(obj, 21600);
  } catch (e) { /* кешът е само ускорение */ }
}
function cacheClear_() {
  try { CacheService.getScriptCache().remove(CACHE_KEY + '_n'); } catch (e) {}
}

// Връща JSON текст (по-бързо от обект при големи данни)
function getData(token) {
  auth_(token);
  const t0 = Date.now();
  let str = cacheGet_();
  const cached = !!str;
  if (!str) {
    str = JSON.stringify({ jobs: readJobs_().map(pack_), catalog: catalog_().models });
    cachePut_(str);
  }
  return '{"ms":' + (Date.now() - t0) + ',"cached":' + cached + ',' + str.slice(1);
}

function rowFrom_(p) {
  const d = toDate_(p.date);
  if (!d) throw new Error('Невалидна дата');
  const brand = normBrand_(p.brand);
  const proc = String(p.proc || '').trim();
  if (!brand && !normPlate_(p.plate)) throw new Error('Въведи марка или номер');
  if (!proc) throw new Error('Въведи процедура');
  const price = num_(p.price);
  if (isNaN(price) || price < 0) throw new Error('Невалидна цена');
  const km = num_(p.km);
  return [d, normPlate_(p.plate), brand, normModel_(p.model, brand), isNaN(km) ? '' : km, proc,
          Math.round(price * 100) / 100, Math.round(price * 100) / 100, 'EUR', 'приложение',
          String(p.client || '').trim(), normPhone_(p.phone)];
}

function addJob(token, p) {
  auth_(token);
  return withLock_(() => {
    cacheClear_();
    const sh = sheet_(SH_JOBS, HDR_JOBS);
    ensureClientCols_(sh);
    const row = rowFrom_(p);
    const r = sh.getLastRow() + 1;
    sh.getRange(r, 1, 1, row.length).setValues([row]);
    sh.getRange(r, 12).setNumberFormat('@').setValue(row[11]);   // телефонът като текст (за водещата 0)
    return pack_({ row: r, iso: iso_(row[0]), plate: row[1], brand: row[2], model: row[3], km: row[4], proc: row[5], eur: row[6], client: row[10], phone: row[11] });
  });
}

function checkRow_(sh, p) {
  const row = Number(p.row);
  if (!(row >= 2 && row <= sh.getLastRow())) throw new Error('Редът вече не съществува. Обнови.');
  const cur = sh.getRange(row, 1, 1, 7).getValues()[0];
  const d = toDate_(cur[0]);
  const same = (d ? iso_(d) : '') === String(p.origIso || '') && String(cur[5] || '') === String(p.origProc || '');
  if (!same) throw new Error('Редът е променен междувременно. Обнови и опитай пак.');
  return row;
}

function updateJob(token, p) {
  auth_(token);
  return withLock_(() => {
    cacheClear_();
    const sh = sheet_(SH_JOBS, HDR_JOBS);
    const row = checkRow_(sh, p);
    const nr = rowFrom_(p);
    const curCur = sh.getRange(row, 8, 1, 3).getValues()[0];
    // ако цената не е пипана, пазим оригинала (напр. в лева)
    const oldEur = num_(sh.getRange(row, 7).getValue());
    const keepOrig = !isNaN(oldEur) && Math.abs(oldEur - nr[6]) < 0.005;
    ensureClientCols_(sh);
    sh.getRange(row, 1, 1, 7).setValues([nr.slice(0, 7)]);
    if (!keepOrig) sh.getRange(row, 8, 1, 2).setValues([[nr[7], 'EUR']]);
    else if (curCur[1] === '') sh.getRange(row, 8, 1, 2).setValues([[nr[7], 'EUR']]);
    sh.getRange(row, 11).setValue(nr[10]);
    sh.getRange(row, 12).setNumberFormat('@').setValue(nr[11]);
    return pack_({ row: row, iso: iso_(nr[0]), plate: nr[1], brand: nr[2], model: nr[3], km: nr[4], proc: nr[5], eur: nr[6], client: nr[10], phone: nr[11] });
  });
}

function deleteJob(token, p) {
  auth_(token);
  return withLock_(() => {
    cacheClear_();
    const sh = sheet_(SH_JOBS, HDR_JOBS);
    const row = checkRow_(sh, p);
    sh.deleteRow(row);
    return row;
  });
}
