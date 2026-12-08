const player = document.querySelector('.player');
const video = player.querySelector('.viewer');
const progress = player.querySelector('.progress');
const progressBar = player.querySelector('.progress__filled');
const toggle = player.querySelector('.toggle');
const skipButtons = player.querySelectorAll('[data-skip]');
const ranges = player.querySelectorAll('.player__slider');

// Sync initial slider values (e.g., volume = 0.75, playbackRate = 1) onto the video element
ranges.forEach((range) => {
  const val = parseFloat(range.value);
  if (!Number.isNaN(val)) {
    video[range.name] = val;
  }
});

// Toggle between play and pause states
function togglePlay() {
  if (video.paused) {
    video.play().catch((err) => {
      showPlayerError(`Unable to play media: ${err.message}`);
    });
  } else {
    video.pause();
  }
}

// Keep button glyph synced: ► when paused, ❚ ❚ when playing
function updateButton() {
  toggle.textContent = video.paused ? '►' : '❚ ❚';
}

// Skip forward or backward within [0, duration]
function skip() {
  const delta = parseFloat(this.dataset.skip);
  if (Number.isNaN(delta)) return;

  const maxTime = Number.isFinite(video.duration) ? video.duration : Infinity;
  video.currentTime = Math.min(Math.max(0, video.currentTime + delta), maxTime);
}

// Adjust volume or playbackRate when slider changes
function handleRangeUpdate() {
  const numericValue = parseFloat(this.value);
  if (!Number.isNaN(numericValue)) {
    video[this.name] = numericValue;
  }
}

// Update progress bar to reflect playback progress
function handleProgress() {
  if (!video.duration || Number.isNaN(video.duration)) {
    progressBar.style.flexBasis = '0%';
    progressBar.style.width = '0%';
    return;
  }

  const percent = Math.min(Math.max((video.currentTime / video.duration) * 100, 0), 100);
  progressBar.style.flexBasis = `${percent}%`;
  progressBar.style.width = `${percent}%`;
}

// Seek when clicking or dragging on the progress bar
function scrub(e) {
  if (!video.duration || Number.isNaN(video.duration)) return;
  const scrubTime = (e.offsetX / progress.offsetWidth) * video.duration;
  video.currentTime = Math.min(Math.max(0, scrubTime), video.duration);
}

// Graceful fallback if video source fails to load
function showPlayerError(message) {
  let alertBox = player.querySelector('.player__error');
  if (!alertBox) {
    alertBox = document.createElement('div');
    alertBox.className = 'player__error';
    alertBox.setAttribute('role', 'alert');
    alertBox.style.cssText =
      'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.82);color:#fff;padding:16px;text-align:center;pointer-events:none;';
    player.appendChild(alertBox);
  }
  alertBox.textContent = message;
}

// Video & control event listeners
video.addEventListener('click', togglePlay);
video.addEventListener('play', updateButton);
video.addEventListener('pause', updateButton);
video.addEventListener('timeupdate', handleProgress);
video.addEventListener('loadedmetadata', handleProgress);
video.addEventListener('error', () => {
  showPlayerError('Failed to load video stream.');
});

toggle.addEventListener('click', togglePlay);
skipButtons.forEach((button) => button.addEventListener('click', skip));

ranges.forEach((range) => {
  range.addEventListener('input', handleRangeUpdate);
  range.addEventListener('change', handleRangeUpdate);
});

let isScrubbing = false;
progress.addEventListener('click', scrub);
progress.addEventListener('mousedown', () => {
  isScrubbing = true;
});
progress.addEventListener('mousemove', (e) => {
  if (isScrubbing) scrub(e);
});
document.addEventListener('mouseup', () => {
  isScrubbing = false;
});

updateButton();
handleProgress();