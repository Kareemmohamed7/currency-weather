'use strict';
const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};
const names = new Intl.DisplayNames(['ar'], { type: 'currency' });
const curName = c => { try { return names.of(c) || c; } catch (e) { return c; } };
const fmt = (n, d = 2) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const FAWAZ = d => `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${d}/v1/currencies/`;

/* ---------- Tabs ---------- */
document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.id === b.dataset.tab));
  if (b.dataset.tab === 'favs') renderFavs();
});

/* ---------- Currency ---------- */
let rates = {};            // USD based
let favPairs = store.get('favPairs', ['USD/EGP', 'EUR/EGP']);
let favCities = store.get('favCities', []);
let range = 30;

function convertRate(from, to) { return rates[to] / rates[from]; }

async function loadRates() {
  const r = await fetch('https://open.er-api.com/v6/latest/USD');
  const j = await r.json();
  rates = j.rates;
  $('#updated').textContent = 'آخر تحديث: ' + new Date(j.time_last_update_utc).toLocaleString('ar-EG');
  const codes = Object.keys(rates).sort();
  const opts = codes.map(c => `<option value="${c}">${c} · ${curName(c)}</option>`).join('');
  $('#from').innerHTML = opts; $('#to').innerHTML = opts;
  $('#from').value = store.get('from', 'USD'); $('#to').value = store.get('to', 'EGP');
  update();
}

function update() {
  const from = $('#from').value, to = $('#to').value, a = parseFloat($('#amount').value) || 0;
  store.set('from', from); store.set('to', to);
  const rate = convertRate(from, to);
  $('#result').textContent = fmt(a * rate, rate < 0.1 ? 4 : 2);
  $('#rateLine').textContent = `1 ${from} = ${fmt(rate, rate < 0.1 ? 4 : 2)} ${to}`;
  const isFav = favPairs.includes(from + '/' + to);
  $('#favPair').textContent = (isFav ? '★ في المفضلة' : '☆ أضف الزوج للمفضلة');
  $('#baseName').textContent = curName(to);
  renderTable(to);
  drawChart(from, to);
}
['amount', 'from', 'to'].forEach(id => $('#' + id).addEventListener('input', update));
$('#swap').onclick = () => { const f = $('#from').value; $('#from').value = $('#to').value; $('#to').value = f; update(); };
$('#favPair').onclick = () => {
  const p = $('#from').value + '/' + $('#to').value;
  favPairs = favPairs.includes(p) ? favPairs.filter(x => x !== p) : [...favPairs, p];
  store.set('favPairs', favPairs); update();
};
document.querySelectorAll('#ranges .pill').forEach(b => b.onclick = () => {
  document.querySelectorAll('#ranges .pill').forEach(x => x.classList.toggle('on', x === b));
  range = +b.dataset.r; drawChart($('#from').value, $('#to').value);
});

async function renderTable(base) {
  const list = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'KWD'].filter(c => c !== base);
  let y = {};
  try {
    const d = new Date(Date.now() - 864e5 * 2).toISOString().slice(0, 10);
    const j = await (await fetch(FAWAZ(d) + 'usd.json')).json(); y = j.usd;
  } catch (e) { }
  $('#table').innerHTML = list.map(c => {
    const rate = rates[base] / rates[c];
    let ch = '';
    if (y[base.toLowerCase()] && y[c.toLowerCase()]) {
      const old = y[base.toLowerCase()] / y[c.toLowerCase()];
      const p = (rate / old - 1) * 100;
      ch = `<span class="${p >= 0 ? 'up' : 'dn'}">${p >= 0 ? '▲' : '▼'} ${fmt(Math.abs(p))}%</span>`;
    }
    return `<div class="t"><span>${c} · ${curName(c)}</span><span><span class="v">${fmt(rate)}</span> ${ch}</span></div>`;
  }).join('');
}

async function drawChart(from, to) {
  const box = $('#chart');
  $('#chartTitle').textContent = `سعر ${from}/${to}`;
  box.innerHTML = '<div class="loading">جاري التحميل...</div>';
  const n = range === 7 ? 7 : range === 30 ? 15 : 12;
  const step = range / n;
  const days = [];
  for (let i = n - 1; i >= 0; i--) days.push(new Date(Date.now() - 864e5 * Math.round(i * step) - 864e5));
  const mine = JSON.stringify([from, to, range]);
  const res = await Promise.all(days.map(async d => {
    const ds = d.toISOString().slice(0, 10);
    try {
      const j = await (await fetch(FAWAZ(ds) + from.toLowerCase() + '.json')).json();
      const v = j[from.toLowerCase()][to.toLowerCase()];
      return v ? { d, v } : null;
    } catch (e) { return null; }
  }));
  if (mine !== JSON.stringify([$('#from').value, $('#to').value, range])) return;
  const pts = res.filter(Boolean);
  pts.push({ d: new Date(), v: convertRate(from, to) });
  if (pts.length < 3) { box.innerHTML = '<div class="loading">لا توجد بيانات تاريخية لهذا الزوج</div>'; return; }
  const vs = pts.map(p => p.v), min = Math.min(...vs), max = Math.max(...vs), span = (max - min) || 1;
  const W = 600, H = 170, pad = 10;
  const xy = pts.map((p, i) => [i / (pts.length - 1) * W, H - pad - (p.v - min) / span * (H - 2 * pad - 14)]);
  const line = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8" stop-opacity=".5"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></linearGradient></defs><path d="${line} L${W} ${H} L0 ${H}Z" fill="url(#g)"/><path d="${line}" stroke="#38bdf8" stroke-width="3" fill="none" vector-effect="non-scaling-stroke"/></svg>`;
  const ch = (vs[vs.length - 1] / vs[0] - 1) * 100;
  const d = max < 0.1 ? 4 : 2;
  $('#chartStats').innerHTML = `<span>أعلى <b class="up">${fmt(max, d)}</b></span><span>أقل <b class="dn">${fmt(min, d)}</b></span><span>التغير <b class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : ''}${fmt(ch)}%</b></span>`;
}

/* ---------- Weather ---------- */
const WMO = {
  0: ['☀️', 'صافي'], 1: ['🌤️', 'صافي غالبًا'], 2: ['⛅', 'غائم جزئيًا'], 3: ['☁️', 'غائم'], 45: ['🌫️', 'ضباب'], 48: ['🌫️', 'ضباب'],
  51: ['🌦️', 'رذاذ'], 53: ['🌦️', 'رذاذ'], 55: ['🌦️', 'رذاذ'], 61: ['🌧️', 'مطر خفيف'], 63: ['🌧️', 'مطر'], 65: ['🌧️', 'مطر غزير'],
  71: ['🌨️', 'ثلج'], 73: ['🌨️', 'ثلج'], 75: ['❄️', 'ثلج كثيف'], 80: ['🌦️', 'زخات مطر'], 81: ['🌧️', 'زخات مطر'], 82: ['⛈️', 'زخات قوية'],
  95: ['⛈️', 'عاصفة رعدية'], 96: ['⛈️', 'عاصفة وبَرَد'], 99: ['⛈️', 'عاصفة وبَرَد']
};
const wmo = c => WMO[c] || ['🌡️', 'غير معروف'];
let city = store.get('city', { name: 'القاهرة', lat: 30.0444, lon: 31.2357 });
const QUICK = [{ name: 'القاهرة', lat: 30.0444, lon: 31.2357 }, { name: 'الإسكندرية', lat: 31.2001, lon: 29.9187 }, { name: 'الرياض', lat: 24.7136, lon: 46.6753 }, { name: 'دبي', lat: 25.2048, lon: 55.2708 }, { name: 'لندن', lat: 51.5072, lon: -0.1276 }];

function renderQuick() {
  $('#quick').innerHTML = QUICK.map((c, i) => `<button class="pill" data-i="${i}">${c.name}</button>`).join('');
  document.querySelectorAll('#quick .pill').forEach(b => b.onclick = () => setCity(QUICK[+b.dataset.i]));
}
function setCity(c) { city = c; store.set('city', c); $('#cityResults').innerHTML = ''; loadWeather(); }

$('#cityForm').onsubmit = async e => {
  e.preventDefault();
  const q = $('#cityInput').value.trim(); if (!q) return;
  const j = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=ar`)).json();
  const box = $('#cityResults');
  if (!j.results) { box.innerHTML = '<div>لا توجد نتائج</div>'; return; }
  box.innerHTML = j.results.map((r, i) => `<div data-i="${i}">${r.name}${r.admin1 ? '، ' + r.admin1 : ''}${r.country ? ' · ' + r.country : ''}</div>`).join('');
  box.querySelectorAll('div').forEach(d => d.onclick = () => { const r = j.results[+d.dataset.i]; setCity({ name: r.name, lat: r.latitude, lon: r.longitude }); });
};

async function loadWeather() {
  $('#now').innerHTML = '<div class="loading">جاري التحميل...</div>';
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,surface_pressure,weather_code&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=7`;
  let j;
  try { j = await (await fetch(u)).json(); } catch (e) { $('#now').innerHTML = '<div class="loading">تعذر تحميل الطقس</div>'; return; }
  const c = j.current, [ic, tx] = wmo(c.weather_code);
  const isFav = favCities.some(x => x.name === city.name);
  const tm = s => new Date(s).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
  $('#now').innerHTML = `<h3>طقس ${city.name} · الآن <button class="ghost" id="favCity">${isFav ? '★' : '☆'}</button></h3>
    <div class="wm"><div><div class="big">${Math.round(c.temperature_2m)}°</div><div style="opacity:.7">${tx} · الإحساس ${Math.round(c.apparent_temperature)}°</div></div><div class="emoji">${ic}</div></div>
    <div class="dt"><div>الرطوبة<b>${c.relative_humidity_2m}%</b></div><div>الرياح<b>${Math.round(c.wind_speed_10m)} كم/س</b></div><div>الضغط<b>${Math.round(c.surface_pressure)}</b></div><div>شروق/غروب<b>${tm(j.daily.sunrise[0])} / ${tm(j.daily.sunset[0])}</b></div></div>`;
  $('#favCity').onclick = () => {
    favCities = isFav ? favCities.filter(x => x.name !== city.name) : [...favCities, city];
    store.set('favCities', favCities); loadWeather();
  };
  const now = new Date(c.time).getTime();
  let hs = j.hourly.time.map((t, i) => ({ t: new Date(t), T: j.hourly.temperature_2m[i], c: j.hourly.weather_code[i] })).filter(h => h.t.getTime() >= now - 36e5).slice(0, 24);
  $('#hourly').innerHTML = hs.map(h => `<div>${h.t.toLocaleTimeString('ar-EG', { hour: 'numeric' })}<b>${wmo(h.c)[0]}</b>${Math.round(h.T)}°</div>`).join('');
  $('#daily').innerHTML = j.daily.time.map((d, i) => `<div>${i === 0 ? 'اليوم' : new Date(d).toLocaleDateString('ar-EG', { weekday: 'long' })}<span class="e">${wmo(j.daily.weather_code[i])[0]}</span><b>${Math.round(j.daily.temperature_2m_max[i])}°</b> <span style="opacity:.6">${Math.round(j.daily.temperature_2m_min[i])}°</span><br>${wmo(j.daily.weather_code[i])[1]}</div>`).join('');
}

/* ---------- Favourites ---------- */
function renderFavs() {
  $('#favPairs').innerHTML = favPairs.length ? favPairs.map(p => {
    const [a, b] = p.split('/');
    return `<div class="t"><span>${p}</span><span><span class="v">${rates[a] ? fmt(convertRate(a, b), 4) : '...'}</span> <button data-p="${p}" title="حذف">★</button></span></div>`;
  }).join('') : '<div class="loading">لا توجد أزواج. أضف من تبويب العملات.</div>';
  document.querySelectorAll('#favPairs button').forEach(b => b.onclick = () => { favPairs = favPairs.filter(x => x !== b.dataset.p); store.set('favPairs', favPairs); renderFavs(); update(); });
  $('#favCities').innerHTML = favCities.length ? favCities.map((c, i) => `<div class="t fav-city" data-i="${i}"><span>${c.name}</span><span class="v">عرض الطقس</span></div>`).join('') : '<div class="loading">لا توجد مدن. أضف من تبويب الطقس.</div>';
  document.querySelectorAll('.fav-city').forEach(d => d.onclick = () => { setCity(favCities[+d.dataset.i]); document.querySelector('[data-tab=weather]').click(); });
}

renderQuick();
loadRates().catch(() => { $('#result').textContent = 'تعذر تحميل الأسعار'; });
loadWeather();

if (location.hash) { const t = document.querySelector('[data-tab="' + location.hash.slice(1) + '"]'); if (t) t.click(); }
