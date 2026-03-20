/**
 * 🔐 Systemweite Hauptthemen für Begehungen & Prüfungen
 *
 * - Single Source of Truth
 * - Wird verwendet für:
 *   - Prüfbereiche (theme)
 *   - Rollen-/Rechteprüfung (Experten)
 *   - Auswertungen & Audits
 *   - UI-Dropdowns (kontrolliert)
 *
 * ⚠️ KEIN CRUD
 * ⚠️ KEINE DB-TABELLE
 * ⚠️ Erweiterung nur per Code (bewusst!)
 */

module.exports = {

    /* ============================
     * 🧼 Hygiene & Infektionsschutz
     * ============================ */
    hygiene: 'Hygiene',
    infektionsschutz: 'Infektionsschutz',
    lebensmittelhygiene: 'Lebensmittelhygiene',
    trinkwasserhygiene: 'Trinkwasserhygiene',
    reinigung_desinfektion: 'Reinigung & Desinfektion',
  
    /* ============================
     * 🔐 Datenschutz & IT
     * ============================ */
    datenschutz: 'Datenschutz (DSGVO)',
    informationssicherheit: 'Informationssicherheit',
    it_sicherheit: 'IT-Sicherheit',
    zugriffsrechte: 'Zugriffs- & Berechtigungskonzepte',
  
    /* ============================
     * 🦺 Arbeitsschutz & Sicherheit
     * ============================ */
    arbeitssicherheit: 'Arbeitssicherheit',
    arbeitsschutz: 'Arbeitsschutz',
    unfallverhuetung: 'Unfallverhütung',
    ergonomie: 'Ergonomie',
    psas: 'Persönliche Schutzausrüstung (PSA)',
  
    /* ============================
     * 🔥 Brandschutz
     * ============================ */
    brandschutz: 'Brandschutz',
    flucht_rettungswege: 'Flucht- & Rettungswege',
    brandmeldeanlagen: 'Brandmeldeanlagen',
    feuerloescheinrichtungen: 'Feuerlöscheinrichtungen',
  
    /* ============================
     * 🏥 Pflege & Medizin
     * ============================ */
    pflegevisite: 'Pflegevisite',
    pflegedokumentation: 'Pflegedokumentation',
    medikamentenmanagement: 'Medikamentenmanagement',
    medizinprodukte: 'Medizinprodukte',
    patientensicherheit: 'Patientensicherheit',
  
    /* ============================
     * 📋 Qualität & Organisation
     * ============================ */
    qualitaetsmanagement: 'Qualitätsmanagement',
    risikomanagement: 'Risikomanagement',
    interne_audits: 'Interne Audits',
    beschwerdemanagement: 'Beschwerdemanagement',
    kontinuierliche_verbesserung: 'KVP / Verbesserungsmanagement',
  
    /* ============================
     * 🧾 Dokumentation & Nachweise
     * ============================ */
    dokumentation: 'Dokumentation',
    verfahrensanweisungen: 'Verfahrensanweisungen',
    nachweisdokumente: 'Nachweise & Protokolle',
    archivierung: 'Archivierung',
  
    /* ============================
     * 👥 Personal & Organisation
     * ============================ */
    mitarbeiterbefragung: 'Mitarbeiterbefragung',
    unterweisungen: 'Unterweisungen',
    schulung_qualifikation: 'Schulung & Qualifikation',
    personalakten: 'Personalakten',
  
    /* ============================
     * ⚠️ Gefährdungen & Beurteilungen
     * ============================ */
    gefaehrdungsbeurteilung: 'Gefährdungsbeurteilung',
    biologische_gefahren: 'Biologische Gefährdungen',
    chemische_gefahren: 'Chemische Gefährdungen',
    physikalische_gefahren: 'Physikalische Gefährdungen',
  
    /* ============================
     * 🏢 Gebäude & Technik
     * ============================ */
    gebaeudemanagement: 'Gebäudemanagement',
    technische_anlagen: 'Technische Anlagen',
    wartung_pruefung: 'Wartung & Prüfung',
    raum_sicherheit: 'Raum- & Gebäudesicherheit',
  
    /* ============================
     * 🚨 Notfall & Krisenmanagement
     * ============================ */
    notfallmanagement: 'Notfallmanagement',
    evakuierung: 'Evakuierung',
    pandemieplanung: 'Pandemie- & Krisenplanung',
  
    /* ============================
     * 🧑‍⚖️ Recht & Compliance
     * ============================ */
    compliance: 'Compliance',
    gesetzliche_vorgaben: 'Gesetzliche Vorgaben',
    behoerdenauflagen: 'Behördliche Auflagen',
    vertragsmanagement: 'Vertragsmanagement'
  };
  