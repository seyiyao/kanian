
## ✅ 1️⃣ Ouvrir PostgreSQL en tant que user `postgres` (général)

### 🔹 Linux / macOS

```bash
sudo -u postgres psql
```

➡️ Tu arrives dans le shell :

```
postgres=#
```

---

### 🔹 Windows (PowerShell / CMD)

Si PostgreSQL est dans le PATH :

```powershell
psql -U postgres
```

Sinon (chemin par défaut) :

```powershell
"C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres
```

➡️ Il te demandera le mot de passe du user `postgres`.

---

## ✅ 2️⃣ Se connecter directement à une base précise (`kanian_demo`)

### 🔹 Linux / macOS

```bash
sudo -u postgres psql kanian_demo
```

---

### 🔹 Windows

```powershell
psql -U postgres -d kanian_demo
```

ou avec chemin complet :

```powershell
"C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -d kanian_demo
```

---

## ✅ 3️⃣ Connexion avec host / port explicites (recommandé en prod / docker)

```bash
psql -U postgres -h localhost -p 5432 -d kanian_demo
```

---

## ✅ 4️⃣ Une fois dans `psql` – commandes utiles

### 📂 Lister les bases

```sql
\l
```

### 🔁 Changer de base

```sql
\c kanian_demo
```

### 👤 Voir les utilisateurs

```sql
\du
```

### 📋 Voir les tables

```sql
\dt
```

### 📋 Tables avec schéma

```sql
\dt public.*
```

### 🔍 Décrire une table

```sql
\d begehungen_pruefbereiche
```

---

## ✅ 5️⃣ Quitter psql

```sql
\q
```

---

## 🔐 Astuce mot de passe (éviter la saisie à chaque fois)

### Linux / macOS

```bash
nano ~/.pgpass
```

```text
localhost:5432:*:postgres:TON_MOT_DE_PASSE
```

Puis :

```bash
chmod 600 ~/.pgpass
```

### Windows

Créer :

```text
%APPDATA%\postgresql\pgpass.conf
```

Même contenu :

```text
localhost:5432:*:postgres:TON_MOT_DE_PASSE
```

---

## 🧠 Bonus Kanian (utile pour ton debug)

Pour vérifier que tu es bien sur **la bonne DB tenant** :

```sql
SELECT current_database(), current_user;
```

---

Si tu veux, je peux aussi te donner :

* 🔁 **export / import rapide**
* 🧪 **requêtes de debug pour begehungen**
* 🧱 **script de reset propre tenant**
* 🐳 **connexion PostgreSQL via Docker**

Dis-moi.
