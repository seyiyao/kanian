Sehr gut – ich habe deine aktuellen Files gelesen 👀

Hier die **Prüfung Punkt für Punkt**:

---

### ✅ Upload / Content

* `content.routes.js`:

  * Multer legt den Ordner `uploads/training` automatisch an → ✅ sauber.
  * Noch drin: `const csrfProtection = csrf();` → **das brauchst du eigentlich nicht mehr**, weil du den globalen Schutz in `app.js` hast.
    🔧 Empfehlung: `csrfProtection` überall aus den Content-Routen rausnehmen, sonst hast du doppelten Schutz.

* `content.controller.js`:

  * Bei `create` und `update` wird der Upload zusätzlich in der DB (`uploads`-Tabelle) gespeichert → ✅.
  * `entityId` = `chapter_id` bzw. `id` → macht Sinn.
  * `webPath` = `/uploads/training/...` → funktioniert mit deinem neuen `app.use('/uploads', express.static(...))` in `app.js`.

---

### ✅ Upload Service

* `upload.service.js`:

  * `saveToDatabase` macht reines `INSERT`.
  * **Problem:** Es gibt ein `unique_upload` (module, entity\_id, filename).
    Wenn du die gleiche Datei nochmal hochlädst, knallt es (duplicate key).
    🔧 Empfehlung: `INSERT ... ON CONFLICT DO NOTHING/UPDATE` ergänzen.

---

### ✅ Upload Controller

* `upload.controller.js`:

  * Nutzt `file.webPath`, aber Multer setzt `webPath` gar nicht automatisch.
  * Das Feld `webPath` ist also fast immer `undefined`.
    🔧 Empfehlung: dort auch selbst setzen wie im Content-Controller (`/uploads/...`).

---

### ✅ File-Serve

* `files.js`:

  * Holt Uploads aus DB (`uploads`-Tabelle) und liefert sie aus → ✅ korrekt.
  * Nutzt `requirePermission('files.download')` → sauber, Rechteprüfung drin.

---

### ✅ App.js

* `app.use('/uploads', express.static(...))` → jetzt können `file_url = /uploads/...` direkt ausgeliefert werden → ✅.
* Globales CSRF ist aktiv → passt.
* Helmets, CSP, Session, Flash → alles drin → ✅.

---

### ⚠️ Kleine Baustellen

1. **Doppelte CSRF-Protection**

   * In `content.routes.js` hast du noch `csrfProtection`.
   * In `app.js` hast du global CSRF.
     → Das führt zu doppelten Tokens. **Besser: in allen Modul-Routen `csrfProtection` rauswerfen** und nur den globalen behalten.

2. **Uploads DB-Konsistenz**

   * `saveToDatabase` macht immer `INSERT`.
   * Wenn dieselbe Datei (gleiches `filename`, gleiches `entity_id`, gleiches `module`) nochmal kommt → DB-Error.
     → Lösung: `INSERT ... ON CONFLICT DO UPDATE`.

3. **`upload.controller.js` – `file.webPath`**

   * Multer setzt das Feld gar nicht.
   * Lösung: selbst setzen:

     ```js
     const webPath = `/uploads/${file.filename}`;
     ```

     und dann so speichern.
