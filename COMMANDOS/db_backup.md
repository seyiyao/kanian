Etappe 1: Datenbanken anlegen (falls noch nicht vorhanden)

createdb -U postgres sanovia
createdb -U postgres sanovia_demo


Etappe 2: Wiederherstellen

pg_restore -U postgres -d sanovia "C:\Backups\sanovia.backup"
pg_restore -U postgres -d sanovia_demo "C:\Backups\sanovia_demo.backup"