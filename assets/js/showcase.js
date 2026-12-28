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
if (strip) {
  const track = strip.querySelector('.track');
  const copy = track.firstElementChild.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');

  function syncReel() {
    if (motion.matches) track.append(copy);
    else copy.remove();
  }
  motion.addEventListener('change', syncReel);
  syncReel();
}
