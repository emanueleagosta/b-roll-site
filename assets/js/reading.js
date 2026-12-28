// Follow the reading position without writing to history or moving focus.
const sections = [...document.querySelectorAll('.help section[id]')];
const shortcuts = document.querySelectorAll('.help nav a');
let active;
let anchor;
let lastY = scrollY;

function highlight(section) {
  if (active === section) return;
  active?.classList.remove('current');
  active = section;
  active?.classList.add('current');
  for (const link of shortcuts) {
    if (active && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function updateReading() {
  const marker = innerHeight * .27;
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  // Several short sections can share the last possible scroll position.
  // Keep the requested one selected until the reader scrolls away.
  if (bottom && anchor && anchor.getBoundingClientRect().top < innerHeight &&
      (lastY === scrollY || lastY + innerHeight < document.documentElement.scrollHeight - 2)) {
    highlight(anchor);
  } else {
    if (scrollY !== lastY) anchor = null;
    highlight(bottom ? sections.at(-1) : sections.findLast(section =>
      section.getBoundingClientRect().top <= marker));
  }
  lastY = scrollY;
}

function followFragment() {
  anchor = sections.find(section => '#' + section.id === location.hash);
  lastY = scrollY;
  highlight(anchor);
  requestAnimationFrame(updateReading);
}
document.querySelector('.help nav').addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link && link.hash === location.hash) requestAnimationFrame(followFragment);
});
window.addEventListener('hashchange', followFragment);
window.addEventListener('pageshow', followFragment);
window.addEventListener('scroll', updateReading, { passive: true });
window.addEventListener('resize', updateReading);
followFragment();
