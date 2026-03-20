'use strict';

/* =====================================================
   🔍 Rollen filtern
===================================================== */

function filterRoles() {

  const input = document.getElementById('searchRoles');

  if (!input) return;

  const filter = input.value.toLowerCase();

  const rows =
    document.querySelectorAll('#rolesTable tbody tr');

  rows.forEach(row => {

    const text =
      row.cells[0].textContent.toLowerCase();

    row.style.display =
      text.includes(filter) ? '' : 'none';

  });

}


/* =====================================================
   ↕️ Tabelle sortieren
===================================================== */

function sortTable(colIndex) {

  const table =
    document.getElementById('rolesTable');

  if (!table) return;

  const tbody = table.tBodies[0];

  const rows =
    Array.from(tbody.rows);

  const isAsc =
    table.dataset.sortOrder === 'asc';

  rows.sort((a, b) => {

    const aText =
      a.cells[colIndex].textContent.trim();

    const bText =
      b.cells[colIndex].textContent.trim();

    const aNum = parseInt(aText);
    const bNum = parseInt(bText);

    /* numerische Sortierung */
    if (!isNaN(aNum) && !isNaN(bNum)) {

      return isAsc
        ? aNum - bNum
        : bNum - aNum;

    }

    /* String Sortierung */
    return isAsc
      ? aText.localeCompare(bText)
      : bText.localeCompare(aText);

  });

  rows.forEach(row => tbody.appendChild(row));

  table.dataset.sortOrder =
    isAsc ? 'desc' : 'asc';

}


/* =====================================================
   🚀 Init
===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const input =
    document.getElementById('searchRoles');

  if (input) {

    input.addEventListener(
      'input',
      filterRoles
    );

  }

});


/* =====================================================
   🌐 Global verfügbar für onclick
===================================================== */

window.sortTable = sortTable;