(() => {
  if (!document.body.classList.contains('movie')) return;
  const $ = id => document.getElementById(id);
  const cinema = $('cinema'), call = $('callAiri'), settings = $('settings');
  const sofa = $('sofa'), approach = $('approach'), near = $('near');
  const returning = $('returning'), take = $('take'), still = $('still');
  const scenes = [sofa, approach, near, returning];
  const clips = [...scenes, take];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const message = $('movieNote'), file = $('localMovie');
  let current = sofa, localURL = '', pending = null, generation = 0, retry = null;
  let framingFrame = 0, returnQueued = false;

  // Only the middle portion of each walk moves across the frame. Follow the
  // clip clock so pausing or backgrounding the page never moves the camera.
  function frameWalk(video) {
    const back = video === returning;
    const progress = back ? (video.currentTime - 4.05) / 3.35 : (video.currentTime - 1.6) / 3;
    const t = Math.max(0, Math.min(1, progress));
    const eased = t * t * (3 - 2 * t);
    video.style.setProperty('--follow', back ? 1 - eased : eased);
    if (t < 1 && !video.paused) framingFrame = requestAnimationFrame(() => frameWalk(video));
  }

  for (const video of clips) {
    video.muted = true;
    video.disablePictureInPicture = true;
  }

  // Pre-graded clips keep playback native on smaller displays. Only fetch
  // the selected light and defer the second half of the trip until called.
  const periods = [
    { id: 'morning', start: 5, label: '朝 5〜11時' },
    { id: 'day', start: 11, label: '昼 11〜16時' },
    { id: 'evening', start: 16, label: '夕方 16〜19時' },
    { id: 'night', start: 19, label: '夜 19〜翌5時' }
  ];
  let choice = 'auto';
  function selectedPeriod() {
    if (choice !== 'auto') return periods.find(p => p.id === choice);
    const hour = new Date(Date.now() + 9 * 3600000).getUTCHours();
    return periods.reduce((active, p) => hour >= p.start ? p : active, periods[3]);
  }
  function updateLight() {
    const period = selectedPeriod();
    const changed = cinema.dataset.period !== period.id;
    const walking = current === approach || current === returning;
    const waiting = changed && (pending || walking || retry);
    $('lightStatus').textContent = waiting ? '切り替え待ち ・ ' + period.label :
      (choice === 'auto' ? '日本時間 ・ ' : '') + period.label;
    if (!changed || waiting || document.hidden) return;

    // Keep the same pose on screen as the new lighting loads. Never
    // interrupt a walk or seek inside a user-supplied video.
    const time = current.currentTime;
    if (current.loop && current.readyState >= 2) {
      still.getContext('2d').drawImage(current, 0, 0, still.width, still.height);
      still.style.setProperty('--follow', current === near ? 1 : 0);
      cinema.classList.add('changing');
    }
    cinema.dataset.period = period.id;
    const path = 'airi-film/' + (period.id === 'evening' ? '' : period.id + '/');
    sofa.poster = path + 'poster.webp';
    cinema.style.setProperty('--poster', 'url("' + sofa.poster + '")');
    for (const video of scenes) {
      video.preload = (video === near || video === returning) && current !== near ? 'none' : 'auto';
      video.src = path + (video === returning ? 'return' : video.id) + '.mp4';
    }
    if (current.loop) {
      if (time > 0) current.currentTime = time;
      show(current, false);
    }
  }
  function chooseLight(value) {
    choice = value;
    for (const button of $('changeLight').children) {
      button.setAttribute('aria-pressed', button.value === value);
    }
    updateLight();
  }
  for (const button of $('changeLight').children) button.onclick = () => chooseLight(button.value);

  const hasTake = () => Boolean(localURL);
  function note(text = '') {
    message.hidden = !text;
    message.textContent = text;
  }
  function buttons() {
    const text = retry ? 'もう一度読み込む' : pending ? '読み込み中…' :
      current === sofa ? 'こっちに来て' : current === returning ? 'ソファに戻っています' :
      returnQueued ? '戻るのをやめる' : 'ソファに戻る';
    call.querySelector('span').textContent = text;
    call.disabled = Boolean(pending || (!retry && current === returning));
    call.classList.toggle('back', current !== sofa);
    $('stage').setAttribute('aria-label', text);
    $('stage').setAttribute('aria-disabled', String(call.disabled));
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
    // A hidden tab might suspend play() indefinitely. Resume on visibilitychange.
    if (document.hidden) return;
    try {
      if (video === approach) near.preload = returning.preload = 'auto';
      if (video.error) video.load();
      if (reset && video.readyState) video.currentTime = 0;
      await video.play();
      if (token !== generation) return;
      if (reduced.matches && video.loop) video.pause();
      // Keep the outgoing scene visible until the destination has a decoded frame.
      if (previous !== video) previous.pause();
      cancelAnimationFrame(framingFrame);
      if (video === approach || video === returning) frameWalk(video);
      // Both walks end precisely on the first frame of the next idle loop.
      cinema.classList.toggle('dissolve', previous !== video && video !== near && previous !== returning);
      cinema.dataset.state = video.id;
      cinema.classList.remove('changing');
      current = video;
      pending = null;
      buttons();
      updateLight();
    } catch (error) {
      if (generation !== token || document.hidden) return;
      if (error.name === 'NotAllowedError' && video === sofa && previous === sofa) {
        pending = null; // The poster doubles as an idle state on low power devices.
        cinema.classList.remove('changing');
        buttons();
        return;
      }
      fail(video);
    }
  }
  function activate() {
    if (pending) return;
    if (retry) return show(retry);
    if (current === approach) {
      returnQueued = !returnQueued;
      buttons();
    } else if (current === near) show(returning);
    else if (current === sofa) show(hasTake() ? take : approach);
    else if (current === take) show(sofa);
  }
  call.onclick = activate;
  $('stage').onclick = activate;
  $('stage').onkeydown = event => {
    if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      activate();
    }
  };
  function finishWalk() {
    if (pending || !current.ended) return;
    if (current === approach) show(returnQueued ? returning : near);
    else if (current === returning) show(sofa);
  }
  approach.onended = returning.onended = finishWalk;
  // An uploaded movie may end in any pose. Hold its final frame until tapped.
  take.onended = buttons;
  for (const video of clips) {
    video.addEventListener('error', () => {
      if (current === video && !pending && video.hasAttribute('src')) fail(video);
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      ++generation;
      for (const video of clips) video.pause();
    } else if (!cinema.dataset.period) updateLight();
    else if (pending) show(pending);
    else if (current.ended) finishWalk();
    else if (!retry) show(current, false);
  });
  reduced.addEventListener?.('change', () => {
    if (current.loop && !pending) show(current, false);
  });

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
  function checkClock() {
    if (choice === 'auto' && !document.hidden && selectedPeriod().id !== cinema.dataset.period) updateLight();
    setTimeout(checkClock, 60000 - Date.now() % 60000);
  }
  checkClock();
})();
