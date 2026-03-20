function assertFachbereichAccess(user, pruefbereich) {

  const b = user?.begehungen;

  // 🔄 NORMALISIERUNG (DAS IST DER FIX)
  // erlaubt:
  //  - 'hygiene'
  //  - { theme: 'hygiene' }
  const theme =
    typeof pruefbereich === 'string'
      ? pruefbereich
      : pruefbereich?.theme || null;

  console.log('[DEBUG access]', {
    role: b?.role,
    themes: b?.themes,
    pruefbereich,
    resolvedTheme: theme
  });

/* --------------------------------------------------
   🟢 GLOBAL ACCESS (Enterprise Regel)
-------------------------------------------------- */

if (
  b?.role === 'qmb' ||
  b?.role === 'management'
) {
  return true; // ✅ KEIN Theme-Scope
}

  // 🔒 Experten: Zugriff über THEME
  if (b?.role === 'expert') {

    if (
      !Array.isArray(b.themes) ||
      !theme ||
      !b.themes.includes(theme)
    ) {
      throw new Error('❌ Kein Zugriff auf diesen Prüfbereich.');
    }

    return true;
  }

  throw new Error('❌ Kein Begehungszugriff.');

}

module.exports = {
  assertFachbereichAccess
};