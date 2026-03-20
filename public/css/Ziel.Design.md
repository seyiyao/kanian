<link rel="stylesheet" href="/vendor/toastr.min.css">
<link rel="stylesheet" href="/vendor/all.min.css">
<link rel="stylesheet" href="/vendor/bootstrap-icons/font/bootstrap-icons.css">
<!-- Deine Styles zuletzt -->
<link rel="stylesheet" href="/css/main.css?v=<%= Date.now() %>">
Den Hotfix-Styleblock lässt du direkt darunter stehen (so wie jetzt).

Doppelte Toggle-Definitionen zusammenführen
Du hast .btn-theme-toggle in mehreren Dateien:

scss
Code kopieren
_theme-toggle.scss  ✅ ← hier die zentrale, „wahre“ Version lassen
_header-layout.scss  (Zeilen 115, 178)
_module-nav.scss     (Zeile 81)
_userbar.scss        (Zeilen 23, 47)