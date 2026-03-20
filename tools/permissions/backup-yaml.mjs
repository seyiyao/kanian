// tools/permissions/backup-yaml.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import chalk from 'chalk';

// Setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const sourcePath = path.join(__dirname, '../../docs/rollenrechte-enterprise.yaml');
const backupDir = path.join(__dirname, '../../backups/rollenrechte');
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupFile = path.join(backupDir, `rollenrechte-backup-${timestamp}.yaml`);

async function backupYaml() {
  try {
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    fs.copyFileSync(sourcePath, backupFile);
    console.log(chalk.green(`✅ Backup erstellt: ${backupFile}`));
    process.exit(0);
  } catch (err) {
    console.error(chalk.red('❌ Fehler beim Backup:'), err.message);
    process.exit(1);
  }
}

backupYaml();
