# 📦 Inventurmodul (Enterprise)

## Überblick
Das Modul bildet die komplette Inventurkette ab:
- Erfassung von Soll/Ist-Beständen
- Mandantenfähige Speicherung
- Revisionssicheres Protokoll
- Export als CSV/PDF
- REST-API für ERP-Integration

---

## API-Endpunkte

| Methode | Endpoint | Beschreibung |
|----------|-----------|--------------|
| `GET` | `/api/inventur/protokoll` | Filterbares Inventurprotokoll |
| `GET` | `/api/inventur/vergleich` | Vergleich letzte/aktuelle Inventur |
| `GET` | `/api/inventur/export?format=csv\|pdf` | Exportiert Inventurlogs |

---

## Datenmodell: `asset_inventory_logs`

| Spalte | Typ | Beschreibung |
|---------|------|--------------|
| `id` | UUID | Primärschlüssel |
| `asset_id` | UUID | Asset-Referenz |
| `material_id` | UUID | Material aus Katalog |
| `lagerort_uuid` | UUID | Zugehöriger Lagerort |
| `soll` / `ist` | INT | Mengenangaben |
| `differenz` | INT | Berechnete Differenz |
| `user_id` | INT | Verantwortlicher Benutzer |
| `datum` | TIMESTAMP | Zeitpunkt der Erfassung |

---

## Beispielausgabe (GET /api/inventur/vergleich)

```json
[
  {
    "asset_id": "A1",
    "material": "Spritze",
    "aktuelle_menge": 8,
    "letzte_menge": 10,
    "differenz": -2
  }
]
