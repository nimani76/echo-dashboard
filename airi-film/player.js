(() => {
  if (!document.body.classList.contains('movie')) return;
  const $ = id => document.getElementById(id);
  const cinema = $('cinema'), call = $('callAiri'), settings = $('settings');
  const sofa = $('sofa'), approach = $('approach'), near = $('near');
  const returning = $('returning'), take = $('take'), still = $('still');
  const fall = $('fall'), sleep = $('sleep'), wake = $('wake'), stir = $('stir');
  const scenes = [sofa, approach, near, returning];
  const clips = [...scenes, take, fall, sleep, wake, stir];
  const show5 = document.body.classList.contains('show5');
  const needsCrop = matchMedia('(max-aspect-ratio: 8/5)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const message = $('movieNote'), file = $('localMovie');
  let current = sofa, localURL = '', pending = null, generation = 0, retry = null;
  let framingFrame = 0, returnQueued = false;

  // Portrait framing follows Airi's head. Anchor the crop to the movie clock.
  const sleepCrop = -.32;
  function frameMotion(video) {
    // The 800 x 480 layout uses a fixed crop, so it needs no per-frame JS.
    if (show5 && !needsCrop.matches) return;
    const time = video.currentTime;
    const ease = (from, to) => {
      const t = Math.max(0, Math.min(1, (time - from) / (to - from)));
      return t * t * (3 - 2 * t);
    };
    let x;
    if (video === approach) x = ease(1.6, 4.6);
    if (video === returning) x = 1 - ease(4.05, 7.4);
    if (video === fall) {
      x = .66 * ease(1.4, 3.5) - (.66 - sleepCrop) * ease(4.2, 6.6);
      video.style.setProperty('--lift', ease(4.2, 6.6));
    }
    if (video === wake) {
      x = sleepCrop + (1.65 - sleepCrop) * ease(3.5, 6.25) - 1.65 * ease(6.45, 9.1);
      video.style.setProperty('--lift', 1 - ease(3.3, 4.8));
    }
    if (x === undefined) return;
    video.style.setProperty('--follow', x);
    if (!video.paused) framingFrame = requestAnimationFrame(() => frameMotion(video));
  }

  for (const video of clips) {
    video.muted = true;
    video.disablePictureInPicture = true;
  }

  const nightPath = 'airi-film/night/';
  const periods = [
    { id: 'morning', start: 5, label: '朝 5〜11時' },
    { id: 'day', start: 11, label: '昼 11〜16時' },
    { id: 'evening', start: 16, label: '夕方 16〜19時' },
    { id: 'night', start: 19, label: '夜 19〜翌5時' }
  ];
  const hourMs = 3600000;
  let choice = 'auto', bedUntil = 0, awakeUntil = 0, clockTimer;
  function plan() {
    const now = Date.now(), local = new Date(now + 9 * hourMs);
    const hour = local.getUTCHours();
    const automatic = choice === 'auto';
    const bedtime = automatic && (hour >= 23 || hour < 5);
    const asleep = now < bedUntil || (bedtime && now >= awakeUntil);
    const period = asleep ? periods[3] : automatic ?
      periods.reduce((active, p) => hour >= p.start ? p : active, periods[3]) :
      periods.find(p => p.id === choice);
    const idle = !automatic || asleep ? 'sofa' : hour === 21 ? 'drowsy' : hour === 22 ? 'doze' : 'sofa';
    return {period, idle, asleep, bedtime, hour, date:local.toISOString().slice(0, 10)};
  }

  // A deliberate wake-up at night grants three minutes of activity. Other
  // lighting choices override the timetable until Auto is selected again.
  function keepAwake() {
    if (!plan().bedtime) return;
    awakeUntil = Date.now() + 180000;
    scheduleClock();
  }
  function getUp() {
    bedUntil = 0;
    keepAwake();
    sync();
  }
  function putToBed() {
    const now = Date.now();
    const nextFive = new Date(now + 9 * hourMs);
    nextFive.setUTCHours(5, 0, 0, 0);
    bedUntil = nextFive.getTime() - 9 * hourMs;
    if (bedUntil <= now) bedUntil += 24 * hourMs;
    awakeUntil = 0;
    if (current === take) show(sofa);
    else sync();
  }
  function scheduleClock() {
    clearTimeout(clockTimer);
    const now = Date.now();
    const tick = 60000 - now % 60000;
    clockTimer = setTimeout(() => {
      if (show5 && !document.hidden) clock();
      sync();
      if (show5) refreshOvernight();
      scheduleClock();
    }, awakeUntil > now ? Math.min(tick, awakeUntil - now) : tick);
  }

  // Refresh a long-running kiosk once at 03:00 JST. A fresh page starts
  // directly in sleep. Don't interrupt interaction, local videos or manual
  // settings, and leave a working page alone if Pages is unreachable.
  const openedAt = Date.now();
  async function refreshOvernight() {
    const available = () => {
      const now = Date.now();
      return now - openedAt >= hourMs && plan().hour === 3 && new Date(now).getUTCMinutes() === 0 &&
        current === sleep && !pending && !retry && choice === 'auto' && bedUntil <= now && !localURL &&
        !settings.open && !document.hidden && !document.body.classList.contains('clean') && navigator.onLine;
    };
    if (!available()) return;
    const token = generation;
    try {
      const check = await fetch(location.href, {method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout?.(8000)});
      if (check.ok && !check.redirected && check.headers.get('content-type')?.includes('text/html') &&
          token === generation && available()) location.reload();
    } catch { /* Keep playing from the buffer while offline. */ }
  }

  function roomPath(period) {
    return 'airi-film/' + (period === 'evening' ? '' : period + '/');
  }
  function sceneURL(video, period = cinema.dataset.period, idle = cinema.dataset.idle) {
    const name = video === sofa ? idle : video === returning ? 'return' : video.id;
    return roomPath(period) + name + '.mp4';
  }
  function source(video, url) {
    if (video.getAttribute('src') !== url) video.src = url;
  }
  // In Show 5 mode even a preload="none" clip stays detached until needed.
  function setRoom({period, idle}, resting = false) {
    const changed = cinema.dataset.period !== period.id;
    cinema.dataset.period = period.id;
    cinema.dataset.idle = idle;
    sofa.poster = roomPath(period.id) + 'poster.webp';
    cinema.style.setProperty('--poster', 'url("' + sofa.poster + '")');
    if (show5) return;
    for (const video of scenes) {
      if (video !== sofa && !changed) continue;
      video.preload = resting || ((video === near || video === returning) && current !== near) ? 'none' : 'auto';
      video.src = sceneURL(video);
    }
  }
  function changeRoom(target) {
    const time = current.currentTime;
    if (current.readyState >= 2) {
      if (show5) {
        still.width = current.videoWidth;
        still.height = current.videoHeight;
      }
      still.getContext('2d').drawImage(current, 0, 0, still.width, still.height);
      still.style.setProperty('--follow', current === near ? 1 : 0);
      cinema.classList.add('changing');
    }
    const samePose = cinema.dataset.idle === target.idle;
    setRoom(target);
    if (show5) source(current, sceneURL(current));
    if (time > 0 && samePose) current.currentTime = time;
    show(current, false);
  }
  function loadNight(video, name) {
    source(video, nightPath + name + '.mp4');
  }

  // Keep the outgoing frame until its crossfade finishes. Detaching src and
  // calling load() lets WebView return the old decoder and its frame buffers.
  let settleTimer;
  function releaseUnused(keep = pending || retry) {
    for (const video of clips) {
      if (video === current || video === keep || !video.hasAttribute('src')) continue;
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
  }
  function settleScene() {
    if (pending || retry || document.hidden) return;
    // Discard the temporary full-screen canvas after the 450 ms lighting fade.
    if (still.width) still.width = 0;
    // Only a one-shot clip has a predictable successor. Idle loops stand alone.
    let next;
    if (current === approach) next = returnQueued || plan().asleep ? returning : near;
    if (current === returning || current === wake) next = sofa;
    if (current === fall || current === stir) next = sleep;
    releaseUnused(next);
    if (current === wake) {
      const target = plan();
      source(sofa, sceneURL(sofa, target.period.id, target.idle));
    } else if (next === sleep) {
      sleep.preload = 'auto';
      loadNight(sleep, 'sleep');
    } else if (next) source(next, sceneURL(next));
  }
  function startWake(target) {
    loadNight(wake, target.period.id === 'night' ? 'wake-night' : 'wake');
    if (target.hour === 5 && choice === 'auto') {
      try { sessionStorage.setItem('airi-dawn', target.date); } catch {}
    }
    show(wake);
  }
  function start(target) {
    setRoom(target, target.asleep);
    if (target.asleep) {
      // Opening the page at night should not restart bedtime.
      current = sleep;
      cinema.dataset.state = 'sleep';
      document.body.classList.add('sleeping');
      show(sleep);
    } else {
      let dawn = target.hour === 5 && choice === 'auto';
      try { dawn = dawn && sessionStorage.getItem('airi-dawn') !== target.date; } catch {}
      if (dawn && !reduced.matches) startWake(target);
      else show(sofa);
    }
  }

  // Re-evaluate at scene boundaries as well as on the clock. Never cut
  // through either walk, the blanket movement or a user-supplied movie.
  function sync() {
    if (document.hidden) return;
    const target = plan();
    const change = cinema.dataset.period !== target.period.id;
    const busy = pending || retry || current === fall || current === wake ||
      current === approach || current === returning;
    $('lightStatus').textContent = (change && busy ? '切り替え待ち ・ ' :
      bedUntil > Date.now() ? 'おやすみ ・ ' : choice === 'auto' ? '日本時間 ・ ' : '') + target.period.label;
    if (busy) return;
    if (!cinema.dataset.period) return start(target);
    if (current === sleep || current === stir) {
      if (!target.asleep) startWake(target);
      return;
    }
    if (current === take) {
      if (target.asleep && current.ended) show(sofa);
      return;
    }
    if (current === near && target.asleep) return show(returning);
    // At 23:00 go straight from dozing to the blanket, without reopening sofa.mp4.
    if (show5 && current === sofa && !change && target.asleep) return show(fall);
    if (change || (current === sofa && cinema.dataset.idle !== target.idle)) return changeRoom(target);
    if (current === sofa && target.asleep) show(fall);
  }
  function chooseLight(value) {
    choice = value;
    bedUntil = awakeUntil = 0;
    for (const button of $('changeLight').children) {
      button.setAttribute('aria-pressed', button.value === value);
    }
    sync();
  }
  for (const button of $('changeLight').children) button.onclick = () => chooseLight(button.value);

  const hasTake = () => Boolean(localURL);
  const sleeping = () => current === sleep || current === stir;
  function note(text = '') {
    message.hidden = !text;
    message.textContent = text;
  }
  function buttons() {
    const greeting = wake.getAttribute('src') === nightPath + 'wake-night.mp4' ? 'なあに？' : 'おはよう…';
    const text = retry ? 'もう一度読み込む' : pending ? '読み込み中…' :
      sleeping() ? '起きて' : current === fall ? 'おやすみ…' : current === wake ? greeting :
      current === sofa ? 'こっちに来て' : current === returning ? 'ソファに戻っています' :
      returnQueued ? '戻るのをやめる' : 'ソファに戻る';
    const iconOnly = current === sofa && !retry;
    call.setAttribute('aria-label', text);
    call.classList.toggle('icon-only', iconOnly);
    call.querySelector('span').textContent = iconOnly ? '' : text;
    call.disabled = Boolean(pending || (!retry && [returning, fall, wake].includes(current)));
    call.classList.toggle('back', current !== sofa);
    call.classList.toggle('asleep', sleeping() || current === wake);
    $('stage').setAttribute('aria-label', current === sleep && !pending && !retry ? '眠っているAiriにそっと触れる' : text);
    $('stage').setAttribute('aria-disabled', String(call.disabled));
    $('bedtime').disabled = Boolean(pending || retry || current === fall || current === wake);
    $('bedtime').querySelector('span').textContent = sleeping() ? '起きて' : 'おやすみ';
    $('restoreMovie').hidden = !hasTake();
    $('fileStatus').textContent = hasTake() ? 'この端末の動画を使用中です。再読み込みで元に戻ります。' :
      '選んだ動画はこの端末だけで再生します。再読み込みで元に戻ります。';
  }
  function forgetTake() {
    if (!localURL) return;
    take.pause();
    take.removeAttribute('src');
    take.load();
    URL.revokeObjectURL(localURL);
    localURL = '';
  }
  function fail(video) {
    ++generation;
    pending = null;
    if (video === take) {
      forgetTake();
      if (current !== sofa) show(sofa);
      note('動画を再生できません。H.264形式のMP4をお試しください。');
    } else {
      retry = video;
      note('動画を再生できません。再読み込みするか、設定からタッチモードをお試しください。');
    }
    buttons();
  }
  async function show(video, reset = true) {
    const token = ++generation;
    const previous = current;
    retry = null;
    pending = video;
    if (video !== approach) returnQueued = false;
    note();
    buttons();
    if (document.hidden) return;
    try {
      if (show5) {
        clearTimeout(settleTimer);
        releaseUnused();
        if (scenes.includes(video)) source(video, sceneURL(video));
        if (video === take) source(take, localURL);
      } else if (video === approach) near.preload = returning.preload = 'auto';
      if (video === fall || video === sleep || video === stir) loadNight(video, video.id);
      if ((!show5 && video === fall) || video === sleep) {
        sleep.poster = nightPath + 'sleep.webp';
        sleep.preload = 'auto';
        loadNight(sleep, 'sleep');
      }
      if (video.error) video.load();
      if (reset && video.readyState) video.currentTime = 0;
      await video.play();
      if (token !== generation) return;
      if (reduced.matches && video.loop) video.pause();
      // Keep the outgoing scene visible until the destination has a decoded frame.
      if (previous !== video) previous.pause();
      cancelAnimationFrame(framingFrame);
      frameMotion(video);
      const cut = previous === video || video === near || previous === returning ||
        (video === sleep && (previous === fall || previous === stir));
      cinema.classList.toggle('dissolve', !cut);
      cinema.dataset.state = video.id;
      cinema.classList.remove('changing');
      current = video;
      document.body.classList.toggle('sleeping', sleeping());
      pending = null;
      if (show5) settleTimer = setTimeout(settleScene, 500);
      buttons();
      sync();
    } catch (error) {
      if (generation !== token || document.hidden) return;
      if (error.name === 'NotAllowedError' && video.loop && video === previous) {
        pending = null;
        cinema.classList.remove('changing');
        buttons();
        return;
      }
      fail(video);
    }
  }
  function activate(gentle = false) {
    if (pending) return;
    if (retry) return show(retry);
    if (gentle && current === sleep) return show(stir);
    if (sleeping()) return getUp();
    if (call.disabled) return;
    keepAwake();
    if (current === approach) {
      returnQueued = !returnQueued;
      buttons();
      if (show5) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(settleScene, 500);
      }
    } else if (current === near) show(returning);
    else if (current === sofa) show(hasTake() ? take : approach);
    else if (current === take) show(sofa);
  }
  call.onclick = () => activate();
  $('stage').onclick = () => activate(true);
  $('stage').onkeydown = event => {
    if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      activate(true);
    }
  };
  function finish() {
    if (pending || !current.ended) return;
    if (current === approach) show(returnQueued || plan().asleep ? returning : near);
    else if (current === returning) show(sofa);
    else if (current === fall || current === stir) show(sleep);
    else if (current === wake) {
      // The room may have changed during the sunrise. Prime the destination
      // before revealing it, while keeping the final pose on screen.
      const target = plan();
      if (target.period.id !== cinema.dataset.period || target.idle !== cinema.dataset.idle) setRoom(target);
      show(sofa);
    } else if (current === take) sync();
  }
  for (const video of clips) {
    if (!video.loop) video.onended = finish;
    video.addEventListener('error', () => {
      if (current === video && !pending && video.hasAttribute('src')) fail(video);
    });
  }
  if (show5) window.addEventListener('online', () => {
    if (retry && !document.hidden) show(retry);
  });
  document.addEventListener('visibilitychange', () => {
    if (show5 && !document.hidden) {
      clock();
      scheduleClock();
    }
    if (document.hidden) {
      ++generation;
      for (const video of clips) video.pause();
      if (show5) {
        clearTimeout(clockTimer);
        clearTimeout(settleTimer);
        releaseUnused();
      }
    } else if (!cinema.dataset.period) sync();
    else if (pending) show(pending);
    else if (show5 && retry && navigator.onLine) show(retry);
    else if (current.ended) finish();
    else if (!retry) show(current, false);
  });
  reduced.addEventListener?.('change', () => {
    if (current.loop && !pending) show(current, false);
  });
  $('bedtime').onclick = () => {
    settings.close();
    if (sleeping()) getUp();
    else putToBed();
  };
  $('options').onclick = () => {
    buttons();
    settings.showModal();
  };
  $('closeSettings').onclick = () => settings.close();
  settings.onclick = event => {
    if (event.target !== settings) return;
    const rect = settings.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) settings.close();
  };
  $('pickMovie').onclick = () => file.click();
  file.onchange = () => {
    const movie = file.files[0];
    if (!movie) return;
    file.value = '';
    settings.close();
    forgetTake();
    bedUntil = 0;
    keepAwake();
    localURL = URL.createObjectURL(movie);
    take.src = localURL;
    show(take);
  };
  $('restoreMovie').onclick = () => {
    settings.close();
    forgetTake();
    show(sofa);
  };
  chooseLight('auto');
  scheduleClock();
})();
