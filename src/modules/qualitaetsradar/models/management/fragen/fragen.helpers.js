function buildAntwortsetDTO({
    source,
    key = null,
    label = null,
    version = null,
    werte = [],
    component = 'TextInput',
    requires_review = false
  }) {
    return {
      source,
      key,
      label,
      version,
      werte,
      component,
      requires_review
    };
  }
  
  function parseAntwortWerte(
    str,
    { name = '', typ_component = '', negativ_bis = null } = {}
  ) {
    let werteParsed = null;
  
    try {
      if (str) {
        const parsed = JSON.parse(str);
        if (Array.isArray(parsed)) {
          werteParsed = parsed;
        } else {
          werteParsed = str
            .split(',')
            .map(w => w.trim())
            .filter(Boolean);
        }
      }
    } catch {
      werteParsed = str
        ? str.split(',').map(w => w.trim()).filter(Boolean)
        : null;
    }
  
    // ✅ Automatische Fallbacks
    if (!werteParsed || werteParsed.length === 0) {
      if (typ_component === 'LikertScale' || typ_component === 'linear_scale') {
        const max = name.match(/\d+/)
          ? parseInt(name.match(/\d+/)[0], 10)
          : negativ_bis || 10;
        werteParsed = Array.from({ length: max }, (_, i) => String(i + 1));
      } else if (/ja\/nein\/nicht/i.test(name)) {
        werteParsed = ['Ja', 'Nein', 'Nicht zutreffend'];
      } else if (/ja\/nein/i.test(name)) {
        werteParsed = ['Ja', 'Nein'];
      } else if (/datum/i.test(name)) {
        werteParsed = ['Datum eingeben'];
      } else if (/zahl/i.test(name)) {
        werteParsed = ['Zahl eingeben'];
      } else {
        werteParsed = [];
      }
    }
  
    return werteParsed;
  }
  
  module.exports = {
    buildAntwortsetDTO,
    parseAntwortWerte
  };
  