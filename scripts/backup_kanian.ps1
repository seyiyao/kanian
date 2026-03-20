$ErrorActionPreference = "Stop"

# ---------------------------------------------------
# KONFIGURATION
# ---------------------------------------------------

$backupRoot = "C:\KANIAN_Backups"
$coreDb = "kanian"
$dbUser = "postgres"

$date = Get-Date -Format "yyyy-MM-dd_HH-mm"

$coreBackupDir = "$backupRoot\core"
$tenantBackupDir = "$backupRoot\tenant"
$logDir = "$backupRoot\logs"

# ---------------------------------------------------
# LOG START
# ---------------------------------------------------

if (!(Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir | Out-Null
}

$logFile = "$logDir\backup_$date.log"

Start-Transcript -Path $logFile

Write-Host "KANIAN Backup gestartet $date"

# ---------------------------------------------------
# ORDNER SICHERSTELLEN
# ---------------------------------------------------

foreach ($dir in @($backupRoot,$coreBackupDir,$tenantBackupDir)) {

    if (!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir | Out-Null
    }

}

# ---------------------------------------------------
# CORE BACKUP
# ---------------------------------------------------

$coreFile = "$coreBackupDir\kanian_core_$date.dump"

Write-Host "Backup Core DB: $coreDb"

pg_dump -U $dbUser -d $coreDb -F c -f $coreFile

Write-Host "Core Backup erstellt: $coreFile"

# ---------------------------------------------------
# TENANTS LADEN
# ---------------------------------------------------

Write-Host "Lade Tenant Liste..."

$tenants = psql -U $dbUser -d $coreDb -t -A -c "SELECT slug FROM tenants WHERE is_active = true;"

foreach ($tenant in $tenants) {

    $slug = $tenant.Trim()

    if ($slug -eq "") { continue }

    $dbName = "kanian_$slug"

    $tenantDir = "$tenantBackupDir\$slug"

    if (!(Test-Path $tenantDir)) {
        New-Item -ItemType Directory -Path $tenantDir | Out-Null
    }

    $file = "$tenantDir\$dbName`_$date.dump"

    Write-Host "Backup Tenant: $dbName"

    pg_dump -U $dbUser -d $dbName -F c -f $file

}

# ---------------------------------------------------
# RETENTION POLICY
# ---------------------------------------------------

Write-Host "Prüfe alte Backups..."

$limit = (Get-Date).AddDays(-30)

Get-ChildItem $backupRoot -Recurse |
Where-Object { $_.LastWriteTime -lt $limit } |
Remove-Item -Force

Write-Host "Alte Backups gelöscht"

Write-Host "KANIAN Backup abgeschlossen"

Stop-Transcript