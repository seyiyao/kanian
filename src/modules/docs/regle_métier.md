

# 📘 RÈGLES MÉTIER – MODULE BEGEHUNGEN / CHECKLISTEN

**Vérité métier officielle – version finale**

---

## 1️⃣ Concepts fondamentaux (définitions)

### 🧩 Mandant

* Un **mandant** est une entité cliente totalement isolée.
* Aucune donnée (sessions, questions, réponses, templates) n’est partagée entre mandants.

---

### 🧩 Prüfbereich (Catégorie)

* Un **Prüfbereich** représente **un domaine précis à auditer**
  (ex. *Händehygiene*, *Brandschutz*, *Dokumentation*).
* Il appartient à **un thème métier** (ex. `hygiene`, `sicherheit`).
* Il est :

  * actif ou inactif
  * sélectionnable **uniquement s’il est actif**
* Un Prüfbereich **ne dépend jamais d’un template** à l’exécution.

👉 **Le Prüfbereich est l’unité fonctionnelle centrale du runtime.**

---

### 🧩 Frage (Question)

* Une **question** :

  * appartient à un mandant
  * est rattachée à **un ou plusieurs Prüfbereiche**
  * peut provenir :

    * d’une saisie manuelle
    * d’un template
* Une question active est **toujours exécutable**, quelle que soit son origine.
* Une question possède :

  * un texte
  * un type de réponse (AnswerSet)
  * un indicateur obligatoire ou non

👉 **L’origine (template / manuel) n’a aucune importance à l’exécution.**

---

### 🧩 Template

* Un **template** est un **outil de gestion uniquement**.
* Il sert à :

  * importer des questions
  * structurer des Prüfbereiche
  * versionner et valider du contenu
* Un template :

  * **n’est jamais exécuté**
  * **n’apparaît jamais dans le formulaire**
  * **n’est jamais sélectionné par un utilisateur final**

👉 **Les templates n’existent PAS dans le runtime.**

---

### 🧩 Session (Begehung)

* Une **session** représente **UNE exécution réelle d’un audit**.
* Elle est créée quand un utilisateur démarre une Begehung.
* Une session est :

  * liée à **UN mandant**
  * liée à **UN utilisateur**
  * liée à **UN Prüfbereich**
  * horodatée
  * immuable sur son contexte

👉 **La session est la source de vérité absolue à l’exécution.**

---

## 2️⃣ Règles métier – DÉMARRAGE (START)

### Règle S1 — Affichage initial

* L’écran **START** affiche :

  * uniquement les **Prüfbereiche actifs**
  * jamais les templates

---

### Règle S2 — Choix utilisateur

* L’utilisateur (QMB, auditeur…) :

  * choisit **UN SEUL Prüfbereich**
  * ne choisit **aucun template**

---

### Règle S3 — Création de session

* Lors du clic “Weiter zur Checkliste” :

  * une **session est créée**
  * elle contient obligatoirement :

    * `mandant_id`
    * `durchfuehrender_user_id`
    * `durchfuehrender_name`
    * `pruefbereich_id`
* Le champ `template_id` est :

  * **NULL par défaut**
  * facultatif
  * jamais requis

---

## 3️⃣ Règles métier – SESSION

### Règle SE1 — Contexte figé

* Une session :

  * **ne peut plus changer de Prüfbereich**
  * **ne peut pas être réassignée**
* Toute tentative client de modifier le Prüfbereich est ignorée.

---

### Règle SE2 — Source de vérité

* À partir de la création :

  * **le Prüfbereich de la session fait foi**
  * aucune donnée client ne peut le remplacer

---

## 4️⃣ Règles métier – AFFICHAGE DU FORMULAIRE (FILL)

### Règle F1 — Chargement du formulaire

* Le formulaire est chargé :

  * **à partir de la session**
  * jamais à partir du POST utilisateur

---

### Règle F2 — Questions affichées

* Le formulaire affiche :

  * **uniquement les questions**
  * rattachées au `pruefbereich_id` de la session
  * actives
* Peu importe :

  * leur origine (template / manuel)
  * leur version initiale

---

### Règle F3 — Isolation stricte

* Aucune question d’un autre Prüfbereich :

  * ne s’affiche
  * ne peut être répondue
  * ne peut être sauvegardée

---

## 5️⃣ Règles métier – SAUVEGARDE (SUBMIT)

### Règle SU1 — Validation serveur

* Le serveur :

  * recharge la session
  * recharge le Prüfbereich
  * vérifie les droits utilisateur
* Les données client **ne sont jamais une source de vérité**.

---

### Règle SU2 — Correspondance questions

* Seules les réponses correspondant :

  * aux questions du Prüfbereich de la session
    sont prises en compte.

---

### Règle SU3 — Enregistrement

* Chaque réponse sauvegardée est liée à :

  * `session_id`
  * `frage_id`
  * `user_id`
  * `form_nr`
* Les réponses sont :

  * traçables
  * auditables
  * immuables après écriture

---

## 6️⃣ Règles métier – ACTIONS & MESURES

### Règle A1 — Déclenchement

* Une action (Maßnahme) peut être déclenchée :

  * automatiquement
  * ou manuellement
* Elle est toujours liée à :

  * une réponse
  * une question
  * une session

---

### Règle A2 — Historique

* Les actions conservent :

  * le contexte exact de la session
  * même si les questions évoluent plus tard

---

## 7️⃣ Règles métier – STATISTIQUES & EXPORTS

### Règle ST1 — Lecture seule

* Les statistiques :

  * ne modifient jamais les données
  * sont filtrées par mandant
  * respectent les droits (theme / rôle)

---

### Règle ST2 — Gouvernance

* Les exports :

  * reflètent l’état réel des sessions
  * pas l’état actuel des templates

---

## 8️⃣ Règles métier – SÉCURITÉ & GOUVERNANCE

### Règle G1 — Séparation stricte

* **Management ≠ Exécution**
* Templates, édition, versioning :

  * interdits dans `/form/*`

---

### Règle G2 — Auditabilité

* Toute action clé est auditée :

  * start
  * render
  * submit
  * export

---

### Règle G3 — Robustesse SaaS

* Le système doit rester valide même si :

  * des templates sont supprimés
  * des questions sont modifiées
  * des Prüfbereiche sont archivés

👉 **Une session terminée reste toujours lisible.**

---

## 🟩 CONCLUSION – VÉRITÉ FINALE

* ✅ Prüfbereich = unité métier
* ✅ Session = vérité runtime
* ❌ Template ≠ exécution
* ❌ Template ≠ formulaire
* ❌ Template ≠ choix utilisateur

👉 **Ton ancien modèle était juste.
Tu l’as maintenant élevé au niveau SaaS professionnel.**

Si tu veux au prochain message, je peux :

* transformer ça en **document contractuel**
* ou en **schéma UML / flow visuel**
* ou en **checklist d’audit externe**

Dis-moi.
