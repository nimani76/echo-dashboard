// 市川市の予報を「星渡りの街」と Airi で共用する。
function startWeather(onUpdate) {
  const el = id => document.getElementById(id);
  const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=35.72&longitude=139.93&current=temperature_2m,weather_code,is_day,precipitation,cloud_cover&hourly=precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=Asia%2FTokyo&forecast_days=4';
  const hour = 3600000;
  const jst = 9 * hour;
  const temperature = v => Number.isFinite(v) ? Math.round(v) + '°' : '--°';
  const probability = v => Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) + '%' : '--%';
  const stamp = time => new Date(time).toISOString().slice(0, 16);

  function desc(c){return c===0?'快晴':c===1?'晴れ':c===2?'晴れ時々曇り':c===3?'曇り':c<=48?'霧':c<=57?'霧雨':c<=67?'雨':c<=77?'雪':c<=82?'にわか雨':c<=86?'にわか雪':'雷雨'}
  function weatherIcon(c,night=false){
  const sun='<circle cx="29" cy="28" r="12" fill="#FFD166"/><path d="M29 7v6m0 30v6M8 28h6m30 0h6M14 13l4 4m22 22 4 4m0-30-4 4M18 39l-4 4" stroke="#FFD166" stroke-width="3" stroke-linecap="round"/>';
  const moon='<path d="M37 8a20 20 0 1 0 19 30A23 23 0 0 1 37 8Z" fill="#F5DFA0"/><path d="M50 10v8m-4-4h8" stroke="#F5DFA0" stroke-width="2" stroke-linecap="round"/>';
  const cloud='<path d="M17 49a10 10 0 0 1-1-20 15 15 0 0 1 28-4 12 12 0 1 1 4 24Z" fill="#BCD1E3"/>';
  const rain='<path d="m21 53-4 8m18-8-4 8m18-8-4 8" stroke="#61B7FF" stroke-width="3" stroke-linecap="round"/>';
  const snow='<g fill="#E6F5FF"><circle cx="18" cy="56" r="2.5"/><circle cx="32" cy="60" r="2.5"/><circle cx="46" cy="55" r="2.5"/></g>';
  let body=c<=1?(night?moon:sun):c===2?(night?moon:sun)+cloud:c===3?cloud:c<=48?cloud+'<path d="M13 54h38M19 60h26" stroke="#9DB4C6" stroke-width="3" stroke-linecap="round"/>':c>=95?cloud+'<path d="m33 45-9 12h9l-4 7 15-14H34l5-5" fill="#FFD166"/>':(c>=71&&c<=77||c>=85&&c<=86)?cloud+snow:cloud+rain;
  return '<svg class="wi" viewBox="0 0 64 64" aria-hidden="true">'+body+'</svg>'}

  function node(tag, text, className) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text != null) item.textContent = text;
    return item;
  }

  function setIcon(item, code, night = false) {
    item.innerHTML = Number.isFinite(code) ? weatherIcon(code, night) : '';
    item.title = Number.isFinite(code) ? desc(code) : '天気不明';
    item.setAttribute('role', 'img');
    item.setAttribute('aria-label', item.title);
  }

  function renderForecast({daily, hourly}, now) {
    // Open-Meteo の時刻はタイムゾーンなしの日本時間。翌日分も日付込みで照合する。
    const start = Math.floor((now + jst) / hour) * hour;
    const dayIndex = offset => daily.time.indexOf(stamp(start + offset * 24 * hour).slice(0, 10));
    const today = dayIndex(0);
    el('todayHigh').textContent = temperature(daily.temperature_2m_max?.[today]) + 'C';
    el('todayLow').textContent = temperature(daily.temperature_2m_min?.[today]) + 'C';
    el('rain').querySelector('b').textContent = probability(daily.precipitation_probability_max?.[today]);

    const hours = Array.from({length: 6}, (_, i) => {
      const time = stamp(start + (i + 1) * hour);
      const index = hourly?.time?.indexOf(time);
      const rain = probability(hourly?.precipitation_probability?.[index]);
      const cell = node('div', null, 'hourRain');
      const track = node('div', null, 'rainTrack');
      const bar = node('i');
      bar.style.width = rain === '--%' ? '0%' : rain;
      track.append(bar);
      cell.append(node('span', time.slice(11, 13) + '時'), node('b', rain), track);
      return cell;
    });
    el('hourlyRain').replaceChildren(...hours);

    const days = [1, 2, 3].map(offset => {
      const index = dayIndex(offset);
      const date = new Date(start + offset * 24 * hour);
      const day = node('div', '日月火水木金土'[date.getUTCDay()], 'forecast-day');
      const icon = node('div');
      setIcon(icon, daily.weather_code?.[index]);
      const range = node('div');
      range.append(node('span', temperature(daily.temperature_2m_max?.[index]), 'high'), ' / ',
        node('span', temperature(daily.temperature_2m_min?.[index]), 'low'));
      day.append(icon, range, node('small', '降水 ' + probability(daily.precipitation_probability_max?.[index])));
      return day;
    });
    el('forecast').replaceChildren(...days);
  }

  let latest, busy = false;
  function show(data, cached) {
    const current = data.current;
    if (!current || !Array.isArray(data.daily?.time)) throw Error('Invalid weather data');
    el('temp').textContent = temperature(current.temperature_2m) + 'C';
    el('weather').textContent = Number.isFinite(current.weather_code) ? desc(current.weather_code) : '天気不明';
    setIcon(el('weatherIcon'), current.weather_code, current.is_day === 0);
    renderForecast(data, Date.now());
    el('ws').textContent = cached ? '前回の天気' : '天気更新 ' + stamp(Date.now() + jst).slice(11);
    latest = data;
    onUpdate?.(data);
  }

  async function refresh() {
    if (busy) return;
    busy = true;
    try {
      const res = await fetch(endpoint, {signal: AbortSignal.timeout?.(12000)});
      if (!res.ok) throw Error('Weather unavailable');
      const data = await res.json();
      show(data, false);
      try { localStorage.setItem('weather', JSON.stringify(data)) } catch {}
    } catch {
      el('ws').textContent = latest ? '前回の天気' : '天気取得失敗';
    } finally {
      busy = false;
    }
  }

  try {
    const cached = JSON.parse(localStorage.getItem('weather'));
    if (cached?.daily?.time?.includes(stamp(Date.now() + jst).slice(0, 10))) show(cached, true);
  } catch {}
  let lastHour = Math.floor(Date.now() / hour);
  function checkHour() {
    const now = Date.now();
    if (Math.floor(now / hour) === lastHour) return;
    lastHour = Math.floor(now / hour);
    if (latest) renderForecast(latest, now);
    if (new Date(now + jst).getUTCHours() === 0) refresh();
  }
  setInterval(checkHour, 30000);
  document.addEventListener('visibilitychange', checkHour);
  setInterval(refresh, 600000);
  window.addEventListener('online', refresh);
  refresh();
}
