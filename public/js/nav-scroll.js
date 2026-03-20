document.addEventListener('DOMContentLoaded', function () {
  const activeItem = document.querySelector('.kanian-module-nav__group .active');
  if (activeItem) {
    activeItem.scrollIntoView({ behavior: 'smooth', inline: 'center' });
  }
});
