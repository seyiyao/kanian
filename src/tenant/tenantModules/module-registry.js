'use strict';

/**
 * 🌐 Zentrale Definition aller verfügbaren Kanian-Module.
 * Diese Datei ist „Source of Truth“ für alle Module.
 */

module.exports = {
  dashboard: {
    key: 'module.dashboard',
    title: 'Dashboard',
    path: '/dashboard',
    icon: '📊',
    defaultActive: true,
  },
  tickets: {
    key: 'module.tickets',
    title: 'Ticketsystem',
    path: '/tickets',
    icon: '🎫',
    defaultActive: true,
  },
  qmh: {
    key: 'module.qmh',
    title: 'QM-Handbuch',
    path: '/qmh',
    icon: '📘',
  },
  facility: {
    key: 'module.facility',
    title: 'Facility Management',
    path: '/facility',
    icon: '🧹',
  },
  material: {
    key: 'module.material',
    title: 'Materialverwaltung',
    path: '/material',
    icon: '📦',
  },
  begehungen: {
    key: 'module.begehungen',
    title: 'Qualitätsradar',
    path: '/inspections',
    icon: '🧪',
  },
  training: {
    key: 'module.training',
    title: 'Schulungen & Training',
    path: '/training',
    icon: '🎓',
  },
  quality: {
    key: 'module.quality',
    title: 'Beschwerde- & Fehlermanagement',
    path: '/cases',
    icon: '📊',
  },
  analytics: {
    key: 'module.analytics',
    title: 'Analytics & Reports',
    path: '/analytics',
    icon: '📈',
  },
  admin: {
    key: 'module.admin',
    title: 'Administration',
    path: '/admin',
    icon: '⚙️',
  },
};


