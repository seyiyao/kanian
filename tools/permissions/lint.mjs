import fs from 'fs';
import path from 'path';
import yaml from 'yaml';
import Ajv from 'ajv';
import chalk from 'chalk';

const ajv = new Ajv();
const file = path.join(process.cwd(), 'docs/permissions.yaml');

const schema = {
  type: 'object',
  properties: {
    permissions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string' },
          description: { type: 'string' }
        },
        required: ['key', 'description']
      }
    }
  }
};

try {
  const content = fs.readFileSync(file, 'utf8');
  const parsed = yaml.parse(content);
  const valid = ajv.validate(schema, parsed);

  if (!valid) {
    console.error(chalk.red('❌ Lintfehler in permissions.yaml:'));
    console.error(ajv.errors);
    process.exit(1);
  } else {
    console.log(chalk.green('✅ permissions.yaml ist gültig!'));
  }
} catch (err) {
  console.error(chalk.red('❌ Fehler beim Lesen der Datei:'), err.message);
  process.exit(1);
}
