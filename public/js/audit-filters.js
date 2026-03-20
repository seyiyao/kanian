document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('logSearch');

    const filterRows = () => {
        const val = (searchInput?.value || '').toLowerCase();
        const rows = document.querySelectorAll('.audit-log-table tbody tr');

        rows.forEach((row) => {
            const text = row.innerText.toLowerCase();
            row.style.display = text.includes(val) ? '' : 'none';
        });
    };

    if (searchInput) {
        searchInput.addEventListener('input', filterRows);
    }

    // Falls nach dynamischem Nachladen erneut gefiltert werden soll
    window.reapplySearch = filterRows;
});

