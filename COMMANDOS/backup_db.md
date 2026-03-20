Wie backupen
tenant:
pg_dump -U postgres -d kanian_demo -F p -f "C:\KANIAN_Backups\kanian_demo_2026-03-19_21_03.sql" 

core
pg_dump -U postgres -d kanian -F p -f "C:\KANIAN_Backups\kanian_2026-03-19_21_03.sql" 