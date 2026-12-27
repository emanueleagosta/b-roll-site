const navigation = document.querySelector('.navigation');
const trigger = navigation?.querySelector('.menu');

if (trigger) {
  const links = navigation.querySelector('.links');
  const download = navigation.querySelector('.action');
  const compact = matchMedia('(max-width: 46rem)');
  const expanded = () => trigger.getAttribute('aria-expanded') === 'true';
  const closeMenu = () => trigger.setAttribute('aria-expanded', 'false');

  function updateLayout() {
    // Match tab order to the visible position of the download link.
    if (compact.matches) {
      trigger.before(download);
      trigger.hidden = false;
      if (links.contains(document.activeElement)) trigger.focus();
    } else {
      links.after(download);
      if (document.activeElement === trigger) links.querySelector('a').focus();
      trigger.hidden = true;
    }
    closeMenu();
  }

  updateLayout();
  compact.addEventListener('change', updateLayout);
  trigger.addEventListener('click', () => trigger.setAttribute('aria-expanded', String(!expanded())));
  links.addEventListener('click', closeMenu);
  document.addEventListener('click', event => {
    if (!navigation.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && expanded()) {
      closeMenu();
      trigger.focus();
    }
  });
}
