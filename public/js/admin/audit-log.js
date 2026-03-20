'use strict';

const limit = 50;
let currentPage = 1;

const CAN_VIEW_USERS = window.AUDIT_CONFIG?.canViewUsers || false;


/* =====================================================
   Filter holen
===================================================== */

function getFilters() {

  return {
    search: document.getElementById('logSearch')?.value.trim() || '',
    month: document.getElementById('monthFilter')?.value || '',
    year: document.getElementById('yearFilter')?.value || ''
  };

}


/* =====================================================
   Ladeanzeige
===================================================== */

function showLoading() {

  const tbody = document.getElementById('logTableBody');

  if (tbody) {
    tbody.innerHTML =
      `<tr><td colspan="5" class="text-center">Lädt...</td></tr>`;
  }

}


/* =====================================================
   Logs rendern
===================================================== */

function renderLogs(logs) {

  const tbody = document.getElementById('logTableBody');

  if (!tbody) return;

  if (!Array.isArray(logs) || logs.length === 0) {

    tbody.innerHTML =
      `<tr><td colspan="5" class="text-center text-muted">Keine Einträge gefunden</td></tr>`;

    return;

  }

  const rows = logs.map(log => {

    const date = log.timestamp || '-';

    const action =
      (log.action || '')
        .replace(/[^\x20-\x7E\u00A0-\uFFFF]/g, '') || '-';

    const userLabel = log.user_label || '-';

    const ip = log.ip_address || '-';

    return `
      <tr>

        <td>${date}</td>

        <td>
          <span class="badge bg-light text-dark">
            ${action}
          </span>
        </td>

        <td>${userLabel}</td>

        <td>${ip}</td>

        ${CAN_VIEW_USERS ? `
        <td>
          <button
            class="btn btn-sm btn-outline-primary"
            onclick="loadUserDetails('${log.user_id}')">
            Details
          </button>
        </td>` : ''}

      </tr>
    `;

  }).join('');

  tbody.innerHTML = rows;

}


/* =====================================================
   Pagination
===================================================== */

function renderPagination(total, currentPage) {

  const container = document.getElementById('pagination');

  if (!container) return;

  container.innerHTML = '';

  const pages = Math.ceil(total / limit);

  for (let i = 1; i <= pages; i++) {

    const btn = document.createElement('button');

    btn.className = 'btn btn-outline-secondary btn-sm';

    btn.innerText = i;

    btn.disabled = i === currentPage;

    btn.onclick = () => {

      currentPage = i;

      reloadAuditLog(i);

    };

    container.appendChild(btn);

  }

}


/* =====================================================
   Logs laden
===================================================== */

function reloadAuditLog(page = 1) {

  currentPage = page;

  showLoading();

  const { search, month, year } = getFilters();

  const params = new URLSearchParams({ page, limit });

  if (search) params.set('filter', search);
  if (month) params.set('month', month);
  if (year) params.set('year', year);

  fetch('/admin/audit/audit-log/paginated?' + params)

    .then(res => res.json())

    .then(data => {

      renderLogs(data.logs);

      renderPagination(data.total, page);

    })

    .catch(() => {

      const tbody = document.getElementById('logTableBody');

      if (tbody) {

        tbody.innerHTML =
          `<tr>
            <td colspan="5" class="text-center text-danger">
              Fehler beim Laden
            </td>
          </tr>`;

      }

    });

}


/* =====================================================
   Monate laden
===================================================== */

function loadMonthOptions() {

  const monthFilter = document.getElementById('monthFilter');

  if (!monthFilter) return;

  const formatter = new Intl.DateTimeFormat('de-DE', { month: 'long' });

  for (let i = 0; i < 12; i++) {

    const option = document.createElement('option');

    option.value = String(i + 1).padStart(2, '0');

    option.textContent = formatter.format(new Date(2000, i, 1));

    monthFilter.appendChild(option);

  }

}


/* =====================================================
   Jahre laden
===================================================== */

function loadYearOptions() {

  const yearFilter = document.getElementById('yearFilter');

  if (!yearFilter) return;

  fetch('/admin/audit/audit-log/available-years')

    .then(res => res.json())

    .then(data => {

      data.years.forEach(year => {

        const option = document.createElement('option');

        option.value = year;

        option.textContent = year;

        yearFilter.appendChild(option);

      });

    });

}


/* =====================================================
   User Details Modal
===================================================== */

window.loadUserDetails = function (userId) {

  const modal = document.getElementById('userDetailsModal');

  const content = document.getElementById('userDetailsContent');

  modal.style.display = 'block';

  content.innerHTML = 'Lade Daten...';

  fetch('/admin/audit/audit-log/user/' + userId)

    .then(res => res.json())

    .then(data => {

      if (data.error) {

        content.innerHTML =
          `<div class="text-danger">${data.error}</div>`;

      } else {

        content.innerHTML = `
          <p><b>ID:</b> ${data.id}</p>
          <p><b>Name:</b> ${data.name || '-'}</p>
          <p><b>Email:</b> ${data.email || '-'}</p>
          <p><b>Rolle:</b> ${data.role || '-'}</p>
        `;

      }

    })

    .catch(() => {

      content.innerHTML =
        '<div class="text-danger">Fehler beim Laden</div>';

    });

};


/* =====================================================
   INIT
===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  loadMonthOptions();

  loadYearOptions();

  const searchBtn = document.getElementById('searchBtn');

  const searchInput = document.getElementById('logSearch');

  if (searchBtn) {

    searchBtn.addEventListener('click', () => reloadAuditLog(1));

  }

  if (searchInput) {

    searchInput.addEventListener('keypress', e => {

      if (e.key === 'Enter') {

        e.preventDefault();

        reloadAuditLog(1);

      }

    });

  }

  setTimeout(() => reloadAuditLog(1), 200);

  setInterval(() => reloadAuditLog(currentPage), 30000);

});