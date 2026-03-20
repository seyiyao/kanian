// public/js/documents-search.js
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('liveSearch');
  if (!searchInput) return;

  async function fetchResults(query) {
    const res = await fetch(`/qmh/documents/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const { results } = await res.json();
    return results;
  }

  function renderResults(results) {
    const container = document.querySelector('#searchResults');
    if (!container) return;

    if (!results.length) {
      container.innerHTML = '<p class="text-muted">Keine Treffer gefunden.</p>';
      return;
    }

    container.innerHTML = results
      .map(doc => `
        <div class="p-2 border-b">
          <a href="/qmh/documents/detail/${doc.id}" class="text-primary hover:underline">
            <span class="badge-status erledigt">Dokument</span> ${doc.title}
          </a>
          <div class="text-sm text-muted">Status: ${doc.status}</div>
        </div>
      `)
      .join('');
  }

  // Server-Suche nur bei Enter
  searchInput.addEventListener('keydown', async e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const query = searchInput.value.trim();
      if (!query) {
        document.querySelector('#searchResults').innerHTML = '';
        return;
      }
      const results = await fetchResults(query);
      renderResults(results);
    }
  });
});
