// Each comparison starts as a sequence of captioned figures.
for (const showcase of document.querySelectorAll('.showcase')) {
  const controls = showcase.querySelector('fieldset');
  if (!controls || !('inert' in HTMLElement.prototype)) continue;
  const choices = [...controls.querySelectorAll('input')];
  const figures = [...showcase.querySelectorAll('.panels > figure')];
  if (choices.length !== figures.length) continue;

  const options = controls.querySelector('.options');
  const sliding = 'ResizeObserver' in window;

  function positionHighlight(animate = false) {
    const label = options.querySelector('input:checked')?.parentElement;
    if (!label) return;
    options.classList.toggle('moving', animate);
    options.style.setProperty('--selection-x', label.offsetLeft + 'px');
    options.style.setProperty('--selection-y', label.offsetTop + 'px');
    options.style.setProperty('--selection-width', label.offsetWidth + 'px');
    options.style.setProperty('--selection-height', label.offsetHeight + 'px');
  }

  function select(event) {
    if (sliding && !controls.hidden) positionHighlight(event?.type === 'change');
    figures.forEach((figure, index) => {
      figure.inert = !choices[index].checked;
    });
  }

  select();
  controls.hidden = false;
  showcase.classList.add('interactive');
  if (sliding) {
    options.classList.add('sliding');
    const observer = new ResizeObserver(() => positionHighlight());
    for (const label of options.querySelectorAll('label')) observer.observe(label);
    positionHighlight();
  }
  controls.addEventListener('change', select);
  window.addEventListener('pageshow', select);
}

const motion = matchMedia('(prefers-reduced-motion: no-preference)');

const demo = document.querySelector('.demo video');
if (demo) {
  function syncDemo() {
    demo.autoplay = motion.matches;
    if (motion.matches) demo.play().catch(() => {});
    else demo.pause();
  }
  motion.addEventListener('change', syncDemo);
  syncDemo();
}

const pointer = matchMedia('(hover: hover) and (pointer: fine)');
const device = document.querySelector('.hero-device');

function resetDepth() {
  device.style.removeProperty('--pitch');
  device.style.removeProperty('--yaw');
}

function trackDepth(event) {
  const box = device.getBoundingClientRect();
  device.style.setProperty('--pitch', (0.5 - (event.clientY - box.top) / box.height) * 4 + 'deg');
  device.style.setProperty('--yaw', ((event.clientX - box.left) / box.width - 0.5) * 5 + 'deg');
}

function updateDepth() {
  if (motion.matches && pointer.matches) {
    device.addEventListener('pointermove', trackDepth);
    device.addEventListener('pointerleave', resetDepth);
  } else {
    device.removeEventListener('pointermove', trackDepth);
    device.removeEventListener('pointerleave', resetDepth);
    resetDepth();
  }
}

if (device) {
  updateDepth();
  motion.addEventListener('change', updateDepth);
  pointer.addEventListener('change', updateDepth);
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (motion.matches) entry.target.classList.add('arriving');
    }
  });
  document.querySelectorAll('.cast, #watch-next .pair')
    .forEach(element => observer.observe(element));
}

// Keep native swiping, scroll bars and keyboard scrolling when motion is off.
const strip = document.querySelector('.strip');
const playback = document.querySelector('.playback');

if (strip && playback && 'IntersectionObserver' in window) {
  const track = strip.querySelector('.track');
  const posters = track.firstElementChild;
  const duplicate = posters.cloneNode(true);
  duplicate.setAttribute('aria-hidden', 'true');
  let visible = false;
  let paused = false;
  let offset = 0;
  let lastTime = 0;
  let request = 0;

  function advance(time) {
    const elapsed = Math.min(64, time - lastTime);
    lastTime = time;
    offset += elapsed * (strip.clientWidth < 680 ? .014 : .022);
    if (offset >= posters.offsetWidth) offset %= posters.offsetWidth;
    strip.scrollLeft = offset;
    request = requestAnimationFrame(advance);
  }

  function syncReel() {
    cancelAnimationFrame(request);
    playback.hidden = !motion.matches;
    playback.classList.toggle('paused', paused);
    playback.textContent = paused ? 'Play posters' : 'Pause posters';
    if (!motion.matches) {
      duplicate.remove();
      strip.classList.remove('enhanced');
      return;
    }
    if (!duplicate.isConnected) track.append(duplicate);
    strip.classList.add('enhanced');
    if (!visible || paused || document.hidden) return;
    offset = strip.scrollLeft;
    lastTime = performance.now();
    request = requestAnimationFrame(advance);
  }

  function pause() {
    paused = true;
    syncReel();
  }

  playback.addEventListener('click', () => {
    paused = !paused;
    syncReel();
  });
  strip.addEventListener('wheel', event => {
    if (event.deltaX) pause();
  }, { passive: true });
  strip.addEventListener('keydown', event => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) pause();
  });
  document.addEventListener('visibilitychange', syncReel);
  motion.addEventListener('change', syncReel);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncReel();
  });
  visibility.observe(strip);
  syncReel();
}
