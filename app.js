(() => {
  const hero = document.querySelector('.hero');
  const invitation = document.getElementById('invitation');
  const openButton = document.getElementById('openInvitation');
  const replayButton = document.getElementById('replay');
  const musicButton = document.getElementById('musicToggle');
  const soundStatus = document.getElementById('soundStatus');
  const weddingSong = document.getElementById('weddingSong');
  const songSource = weddingSong.dataset.src.trim();
  let opened = false;

  function preloadImage(src) {
    return new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
      image.src = src;
    });
  }

  const loadingTimeout = new Promise(resolve => {
    window.setTimeout(() => resolve(false), 10000);
  });

  Promise.race([
    Promise.all([
      preloadImage('assets/door.jpg'),
      preloadImage('assets/palace-stage.png')
    ]),
    loadingTimeout
  ]).then(() => {
    if (document.fonts && document.fonts.ready) {
      return Promise.race([
        document.fonts.ready,
        loadingTimeout
      ]);
    }
  }).finally(() => {
    hero.classList.remove('is-loading');
  });

  const weddingDate = new Date(2026, 11, 26, 19, 0, 0);
  const two = value => String(value).padStart(2, '0');

  function updateCountdown() {
    let remaining = Math.max(0, weddingDate.getTime() - Date.now());
    const days = Math.floor(remaining / 86400000);
    remaining %= 86400000;
    const hours = Math.floor(remaining / 3600000);
    remaining %= 3600000;
    const minutes = Math.floor(remaining / 60000);
    remaining %= 60000;
    const seconds = Math.floor(remaining / 1000);
    document.getElementById('days').textContent = two(days);
    document.getElementById('hours').textContent = two(hours);
    document.getElementById('minutes').textContent = two(minutes);
    document.getElementById('seconds').textContent = two(seconds);
  }

  function reportAudioError() {
    soundStatus.textContent = 'تعذّر تشغيل ملف الموسيقى. يرجى التحقق من الملف ورابطه.';
    soundStatus.hidden = false;
  }

  function updateMusicButton() {
    const isPlaying = !weddingSong.paused;
    musicButton.textContent = isPlaying ? 'Ⅱ' : '♫';
    musicButton.setAttribute('aria-label', isPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى');
    musicButton.setAttribute('aria-pressed', String(isPlaying));
  }

  function playMusic() {
    if (!songSource) return;
    weddingSong.play().then(() => {
      soundStatus.hidden = true;
      updateMusicButton();
    }).catch(reportAudioError);
  }

  function openDoors() {
    if (opened) return;
    opened = true;
    hero.classList.add('is-open');
    invitation.hidden = false;
    openButton.setAttribute('aria-expanded', 'true');
    openButton.disabled = true;
    if (replayButton) replayButton.hidden = false;
    if (songSource) {
      musicButton.hidden = false;
      playMusic();
    }
  }

  function replay() {
    if (songSource) {
      weddingSong.pause();
      weddingSong.currentTime = 0;
      musicButton.hidden = true;
    }
    opened = false;
    hero.classList.remove('is-open');
    invitation.hidden = true;
    openButton.setAttribute('aria-expanded', 'false');
    openButton.disabled = false;
    if (replayButton) replayButton.hidden = true;
    soundStatus.hidden = true;
    updateMusicButton();
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        openButton.focus();
      });
    });
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  if (songSource) {
    weddingSong.src = songSource;
    weddingSong.addEventListener('play', updateMusicButton);
    weddingSong.addEventListener('pause', updateMusicButton);
    weddingSong.addEventListener('error', reportAudioError);
    musicButton.addEventListener('click', () => {
      if (weddingSong.paused) playMusic();
      else weddingSong.pause();
    });
  }

  openButton.addEventListener('click', openDoors);
  openButton.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch') openDoors();
  });
  if (replayButton) replayButton.addEventListener('click', replay);
})();
