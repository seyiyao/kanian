// src/config/modules.js
module.exports = [
  { title: 'Standards', icon: 'fa-book', badge: 'primary', path: '/standards', permission: 'module.standards' },
  { title: 'Schulungen', icon: 'fa-graduation-cap', badge: 'success', path: '/trainings', permission: 'module.schulungen' },
  { title: 'Begehungen', icon: 'fa-search', badge: 'info', path: '/checklists', permission: 'module.begehungen' },
  { title: 'Maßnahmen & Tickets', icon: 'fa-tasks', badge: 'warning', path: '/tasks', permission: 'module.aufgaben' },
  { title: 'Tickets (Kanban)', icon: 'fa-ticket-alt', badge: 'secondary', path: '/tasks/tickets', permission: 'module.tasks.tickets' },
  { title: 'Hauswirtschaft', icon: 'fa-broom', badge: 'secondary', path: '/facility', permission: 'module.hauswirtschaft' },
  { title: 'Materialverwaltung', icon: 'fa-boxes', badge: 'dark', path: '/material', permission: 'module.material' },
  { title: 'Qualitätsmanagement', icon: 'fa-chart-line', badge: 'danger', path: '/quality', permission: 'module.quality' },
  { title: 'Beschwerdemanagement', icon: 'fa-comments', badge: 'info', path: '/quality/complaints', permission: 'module.quality.complaints' },
  { title: 'Fehlermanagement', icon: 'fa-exclamation-triangle', badge: 'warning', path: '/quality/incidents', permission: 'module.quality.incidents' },
  { title: 'Hygiene-Audit', icon: 'fa-soap', badge: 'success', path: '/audit/hygiene', permission: 'module.hygieneaudit' }
];
