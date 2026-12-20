function formatTime(seconds: number) {
  const wholeSeconds = Math.floor(seconds);
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor(wholeSeconds / 60) % 60;
  const remainder = String(wholeSeconds % 60).padStart(2, '0');
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${remainder}` : `${minutes}:${remainder}`;
}

function connectPlayback(host: HTMLElement, frame: HTMLElement, signal: AbortSignal) {
  const video = host.querySelector('video');
  const start = host.querySelector<HTMLButtonElement>('[data-intro-start]');
  const controls = host.querySelector<HTMLElement>('[data-intro-controls]');
  const play = host.querySelector<HTMLButtonElement>('[data-intro-toggle]');
  const mute = host.querySelector<HTMLButtonElement>('[data-intro-mute]');
  const captions = host.querySelector<HTMLButtonElement>('[data-intro-captions]');
  const fullscreen = host.querySelector<HTMLButtonElement>('[data-intro-fullscreen]');
  const seek = host.querySelector<HTMLInputElement>('[data-intro-seek]');
  const time = host.querySelector<HTMLElement>('[data-intro-time]');
  const error = host.querySelector<HTMLElement>('[data-intro-error]');
  if (!video || !start || !controls || !play || !mute || !fullscreen || !seek || !time || !error) return;

  const trackElement = video.querySelector('track');
  const track = trackElement?.track;

  const showError = () => {
    error.hidden = false;
    start.hidden = true;
    controls.hidden = true;
    host.setAttribute('data-player-error', '');
  };

  const updateTime = () => {
    const length = video.duration;
    const known = Number.isFinite(length) && length > 0;
    seek.disabled = !known;
    time.textContent = known ? formatTime(video.currentTime) : '';
    seek.value = known ? String(Math.round(video.currentTime / length * 1000)) : '0';
    if (known) {
      seek.setAttribute('aria-valuetext', `${formatTime(video.currentTime)} of ${formatTime(length)}`);
    }
  };

  const updatePlayback = () => {
    const playing = !video.paused && !video.ended;
    host.toggleAttribute('data-playing', playing);
    play.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
  };

  const updateVolume = () => {
    const muted = video.muted || video.volume === 0;
    host.toggleAttribute('data-muted', muted);
    mute.setAttribute('aria-label', muted ? 'Unmute video' : 'Mute video');
  };

  const togglePlayback = async () => {
    if (!video.paused && !video.ended) {
      video.pause();
      return;
    }
    try {
      await video.play();
      const focusedStart = document.activeElement === start;
      host.setAttribute('data-started', '');
      controls.hidden = false;
      start.hidden = true;
      error.hidden = true;
      if (focusedStart) play.focus({ preventScroll: true });
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === 'AbortError') return;
      showError();
    }
  };

  start.addEventListener('click', togglePlayback, { signal });
  play.addEventListener('click', togglePlayback, { signal });
  mute.addEventListener('click', () => {
    const muted = video.muted || video.volume === 0;
    if (video.volume === 0) video.volume = 1;
    video.muted = !muted;
  }, { signal });
  seek.addEventListener('input', () => {
    if (Number.isFinite(video.duration)) video.currentTime = Number(seek.value) / 1000 * video.duration;
  }, { signal });

  if (track && captions && trackElement) {
    const updateCaptions = () => captions.setAttribute('aria-pressed', String(track.mode === 'showing'));
    captions.hidden = false;
    captions.addEventListener('click', () => {
      track.mode = track.mode === 'showing' ? 'disabled' : 'showing';
      updateCaptions();
    }, { signal });
    trackElement.addEventListener('error', () => { captions.hidden = true; }, { signal });
    video.textTracks.addEventListener('change', updateCaptions, { signal });
    updateCaptions();
  }

  if (document.fullscreenEnabled && frame.requestFullscreen) {
    fullscreen.hidden = false;
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement === frame) await document.exitFullscreen();
        else await frame.requestFullscreen();
      } catch {
        fullscreen.hidden = true;
      }
    }, { signal });
    document.addEventListener('fullscreenchange', () => {
      const full = document.fullscreenElement === frame;
      host.toggleAttribute('data-fullscreen', full);
      fullscreen.setAttribute('aria-label', full ? 'Exit fullscreen' : 'Enter fullscreen');
    }, { signal });
  }

  for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked']) {
    video.addEventListener(event, updateTime, { signal });
  }
  for (const event of ['play', 'pause', 'ended']) {
    video.addEventListener(event, updatePlayback, { signal });
  }
  video.addEventListener('volumechange', updateVolume, { signal });
  video.addEventListener('error', showError, { signal });
  video.querySelector('source:last-of-type')?.addEventListener('error', showError, { signal });

  video.controls = false;
  host.setAttribute('data-player-ready', '');
  start.hidden = false;
  if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) showError();
  updateTime();
  updatePlayback();
  updateVolume();
}

export function connectIntroductionVideo(host: HTMLElement) {
  const frame = host.querySelector<HTMLElement>('[data-intro-frame]');
  if (!frame) return;
  const controller = new AbortController();
  connectPlayback(host, frame, controller.signal);
  return () => {
    controller.abort();
    host.querySelector('video')?.pause();
  };
}
