module.exports = {
  employee: [
    'Azubi/FSJ/Praktikant',
    'Ehrenamtliche',
    'Pflegefachkraft',
    'Pflegehilfskraft',
    'Reinigungskraft',
    'Küchenhilfe',
    'Wäschereimitarbeiter',
    'Hausversorgung',
    'Soziale Betreuung',
    'Externe Therapeuten',
    'Verwaltung',
    'Casemanager',
    'Praxisanleiter',
    'Praxisanleitung'
  ],

  lead: [
    'Wohnbereichsleitung',
    'Hauswirtschaftsleitung',
    'Hauswirtschaftsleitung (Lager)',
    'Technische Leitung',
    'Haustechnik-Vorarbeiter',
    'Stellvertretende PDL',
    'IT-Leitung',
    'Sozialdienstleitung'
  ],

  /**
   * 🟢 QMB = echter Qualitätsmanagement-Owner
   * - darf ALLES
   * - fachlich verantwortlich
   * - bewusst klein gehalten
   */
  qm: [
    'QMB'
  ],

  /**
   * 🟡 EXPERTEN = Fachbeauftragte
   * - IMMER THEME-GEBUNDEN
   * - KEIN globaler Zugriff
   */
  expert: [
    'Hygienebeauftragte',
    'Datenschutzbeauftragte',
    'Sicherheitsbeauftragte',
    'Brandschutzbeauftragte'
  ],

  /**
   * 🔵 MANAGEMENT
   * - KEIN automatisches QM
   * - können situativ Rechte bekommen (Permissions!)
   */
  management: [
    'Einrichtungsleitung',
    'Pflegedienstleitung',
    'Geschäftsführer'
  ]
};
