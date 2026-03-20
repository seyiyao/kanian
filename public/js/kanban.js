// ==================================================
// === Socket.IO (Read Only – Realtime Anzeige)
// ==================================================
const socket = io('/tasks/tickets', {
  transports: ['websocket']
});

socket.on('connect', () => {
  const tenant = window.tenantSlug;
  if (!tenant) return;
  socket.emit('joinTenant', tenant);
});

// Realtime Status-Update (nur visuell)
socket.on('ticketStatusUpdated', data => {
  if (data && data.id && data.status) {
    moveTicketToColumn(data.id, data.status);
  }
});

// ==================================================
// === Init
// ==================================================
document.addEventListener('DOMContentLoaded', () => {
  initMobileTabs();
  initCardClicks();
});

// ==================================================
// === Klick → Vollständige Detailansicht
// ==================================================
function initCardClicks() {
  document.querySelectorAll('.kanban-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.ticketId;
      window.location.href = `/tasks/${id}`;
    });
  });
}

// ==================================================
// === DOM Update (nur visuell)
// ==================================================
function moveTicketToColumn(id, status) {
  const el = document.querySelector(`[data-ticket-id="${id}"]`);
  const target = document.querySelector(
    `[data-status="${status}"] .kanban-column-content`
  );

  if (!el || !target) return;

  if (el.parentElement !== target) {
    target.appendChild(el);
  }

  el.style.backgroundColor = '#d4edda';
  setTimeout(() => {
    el.style.backgroundColor = '';
  }, 1200);
}

// ==================================================
// === Mobile Tabs
// ==================================================
function initMobileTabs() {
  if (window.innerWidth >= 768) return;

  const tabs = document.querySelectorAll('.kanban-tabs button');
  const columns = document.querySelectorAll('.kanban-column');

  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      tabs.forEach(b => {
        b.classList.remove('btn-primary');
        b.classList.add('btn-outline-primary');
      });

      btn.classList.remove('btn-outline-primary');
      btn.classList.add('btn-primary');

      columns.forEach(c => c.classList.remove('active'));

      document
        .querySelector(`[data-status="${btn.dataset.target}"]`)
        ?.classList.add('active');
    });
  });

  columns[0]?.classList.add('active');
}