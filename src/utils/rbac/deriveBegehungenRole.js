'use strict';

/**
 * Ableitung der Begehungen-Governance
 * Quelle: Session + DB (Expert Themes)
 */

module.exports = function deriveBegehungenRole(user) {

  if (!user) return null;

  const targetRole = user.targetRole;

  /* ───────────────────────────────
     QMB → Vollzugriff
  ─────────────────────────────── */

  if (targetRole === 'qm') {

    return {
      role: 'qmb',
      themes: ['*']
    };

  }

  /* ───────────────────────────────
     MANAGEMENT → kein Theme Filter
  ─────────────────────────────── */

  if (targetRole === 'management') {

    return {
      role: 'management',
      themes: ['*']
    };

  }

  /* ───────────────────────────────
     EXPERT → nur eigene Themes
  ─────────────────────────────── */

  if (targetRole === 'expert') {

    let themes = [];

    if (Array.isArray(user.expertThemes)) {

      themes = user.expertThemes
        .map(t => {

          if (!t) return null;

          if (typeof t === 'string') {
            return t;
          }

          if (typeof t === 'object' && t.theme) {
            return t.theme;
          }

          return null;

        })
        .filter(Boolean);

    }

    return {
      role: 'expert',
      themes
    };

  }

  /* ─────────────────────────────── */

  return {
    role: 'none',
    themes: []
  };

};