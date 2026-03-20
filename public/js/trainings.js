document.addEventListener('DOMContentLoaded', function () {
  const searchInput = document.getElementById('training-search');
  const filterButtons = document.querySelectorAll('.filter-button');
  const cards = document.querySelectorAll('.training-card');

  searchInput.addEventListener('input', () => {
    filterCards();
  });

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelector('.filter-button.active').classList.remove('active');
      button.classList.add('active');
      filterCards();
    });
  });

  function filterCards() {
    const search = searchInput.value.toLowerCase();
    const filter = document.querySelector('.filter-button.active').dataset.filter;

    cards.forEach((card) => {
      const title = card.querySelector('h3').textContent.toLowerCase();
      const desc = card.querySelector('p.description')?.textContent.toLowerCase() || '';
      const status = card.dataset.status;

      const matchesSearch = title.includes(search) || desc.includes(search);
      const matchesFilter = filter === 'all' || status === filter;

      card.style.display = matchesSearch && matchesFilter ? 'block' : 'none';
    });
  }

  // Modal
  document.querySelectorAll('.btn-info').forEach((button) => {
    button.addEventListener('click', () => {
      const modal = document.getElementById('modal');
      const content = button.dataset.description;
      modal.querySelector('.modal-body').textContent = content;
      modal.classList.add('visible');
    });
  });

  document.getElementById('modal-close').addEventListener('click', () => {
    document.getElementById('modal').classList.remove('visible');
  });
});
