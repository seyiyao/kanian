const ANSWERSET_ALIASES = {
    // Deutsch → System-Key
    'JA/NEIN': 'YES_NO',
    'JA / NEIN': 'YES_NO',
  
    'JA/NEIN/NZ': 'YES_NO_NA',
    'JA / NEIN / NZ': 'YES_NO_NA',
    'JA/NEIN/NICHT ZUTREFFEND': 'YES_NO_NA',
  
    'TEXT': 'FREE_TEXT',
    'FREITEXT': 'FREE_TEXT',
  
    'SKALA 1-5': 'LIKERT_1_5',
    'SKALA 1–5': 'LIKERT_1_5',
  
    'SKALA 1-10': 'LIKERT_1_10',
    'SKALA 1–10': 'LIKERT_1_10'
  };
  
  module.exports = ANSWERSET_ALIASES;