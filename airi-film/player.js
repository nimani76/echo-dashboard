(() => {
  if (!document.body.classList.contains('movie')) return;
  const $ = id => document.getElementById(id);
  const cinema = $('cinema'), call = $('callAiri'), settings = $('settings');
  const sofa = $('sofa'), approach = $('approach'), near = $('near'), take = $('take');
  const clips = [sofa, approach, near, take];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const message = $('movieNote'), file = $('localMovie');
  let current = sofa, localURL = '', pending = null, generation = 0, retry = null;
  let framingFrame = 0;

  // The portrait crop follows the shift from the window to the middle cushion.
  // Use the clip clock so a pause, a slow network or a resumed tab stays in sync.
  function frameApproach() {
    const t = Math.max(0, Math.min(1, (approach.currentTime - 1.6) / 3));
    const eased = t * t * (3 - 2 * t);
    approach.style.setProperty('--follow', eased);
    if (t < 1 && !approach.paused) framingFrame = requestAnimationFrame(frameApproach);
  }

  // Preload separate movies. Do not replace the src of the visible player.
  for (const video of clips) {
    video.muted = true;
    video.disablePictureInPicture = true;
    if (video !== take) video.src = 'airi-film/' + video.id + '.mp4';
  }
  const hasTake = () => Boolean(localURL);
  function note(text = '') {
    message.hidden = !text;
    message.textContent = text;
  }
  function buttons() {
    const leaving = current !== sofa;
    const text = retry ? 'もう一度読み込む' : pending ? '読み込み中…' :
      leaving ? 'ソファに戻る' : 'こっちに来て';
    call.querySelector('span').textContent = text;
    call.disabled = Boolean(pending);
    call.classList.toggle('back', leaving);
    $('stage').setAttribute('aria-label', text);
    $('restoreMovie').hidden = !hasTake();
    $('changeLight').textContent = $('mode').textContent;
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
    note();
    buttons();
    // A hidden tab might suspend play() indefinitely. Resume on visibilitychange.
    if (document.hidden) return;
    try {
      if (video.error) video.load();
      if (reset && video.readyState) video.currentTime = 0;
      await video.play();
      if (token !== generation) return;
      if (reduced.matches && video.loop) video.pause();
      // Keep the outgoing scene visible until the destination has a decoded frame.
      if (previous !== video) previous.pause();
      cancelAnimationFrame(framingFrame);
      if (video === approach) frameApproach();
      // Match the slight variations of the seated pose, then cut on the
      // continuous frame at the end of the approach, just before the blink.
      cinema.classList.toggle('dissolve', previous !== video && video !== near);
      cinema.dataset.state = video.id;
      current = video;
      pending = null;
      buttons();
    } catch (error) {
      if (generation !== token || document.hidden) return;
      if (error.name === 'NotAllowedError' && video === sofa && previous === sofa) {
        pending = null; // The poster doubles as an idle state on low power devices.
        buttons();
        return;
      }
      fail(video);
    }
  }
  function activate() {
    if (pending) return;
    if (retry) return show(retry);
    if (current !== sofa) return show(sofa);
    show(hasTake() ? take : approach);
  }
  call.onclick = activate;
  $('stage').onclick = activate;
  $('stage').onkeydown = event => {
    if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      activate();
    }
  };
  approach.onended = () => {
    if (current === approach && !pending) show(near);
  };
  // A replacement video may end in any pose. Hold its last frame instead
  // of cutting to a different close-up, or playing the approach backwards.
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
    } else if (pending) show(pending);
    else if (!current.ended && !retry) show(current, false);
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
  $('changeLight').onclick = () => {
    $('mode').click();
    buttons();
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
  show(sofa);
})();
