document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.burger-toggle');
  const menu = document.getElementById('mobileMenu');

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      menu.toggleAttribute('hidden');
    });
  }
});
