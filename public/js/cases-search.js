// public/js/cases-search.js
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('liveSearch');
  const table = document.getElementById('casesTable');
  if (!searchInput || !table) return;

  const rows = Array.from(table.querySelectorAll('tbody tr'));
  const searchResults = document.getElementById('searchResults');

  // --- SERVER-SUCHE ---
  async function fetchResults(query) {
    const res = await fetch(`/cases/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const { results } = await res.json();
    return results;
  }

  function renderResults(results) {
    if (!results.length) {
      searchResults.innerHTML = '<p class="text-muted">Keine Treffer gefunden.</p>';
      return;
    }

    searchResults.innerHTML = results
      .map(c => `
        <div class="p-2 border-bottom">
          <a href="/cases/${c.id}/detail" class="text-primary fw-semibold hover:underline">
            <span class="badge bg-secondary">${c.statusLabel || 'Status'}</span>
            ${c.title}
          </a>
          <div class="text-muted small">
            Team: ${c.responsible_team_name || '-'} | Priorität: ${c.severity || '-'}
          </div>
        </div>
      `)
      .join('');
  }

  searchInput.addEventListener('keydown', async e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const query = searchInput.value.trim();
      if (!query) {
        searchResults.innerHTML = '';
        return;
      }
      const results = await fetchResults(query);
      renderResults(results);
    }
  });

  // --- CLIENT-SEITIGER LIVE-FILTER ---
  function debounce(fn, delay = 200) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  }

  const liveFilter = debounce(() => {
    const query = searchInput.value.toLowerCase().trim();
    searchResults.innerHTML = ''; // Nur clientseitig → keine Trefferbox
    if (!query) {
      rows.forEach(r => (r.style.display = ''));
      return;
    }

    rows.forEach(r => {
      const text = r.dataset.title;
      r.style.display = text.includes(query) ? '' : 'none';
    });
  });

  searchInput.addEventListener('input', liveFilter);
});
