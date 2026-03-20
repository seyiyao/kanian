import fs from 'fs'
import path from 'path'
import yaml from 'yaml'
import chalk from 'chalk'
import pg from 'pg'
import 'dotenv/config'

const permissionsYamlPath =
path.join(process.cwd(), 'docs/permissions.yaml')

const pool = new pg.Pool({
connectionString: process.env.TENANT_DB_DEMO
})

async function run() {

const yamlFile =
yaml.parse(fs.readFileSync(permissionsYamlPath,'utf8'))

const yamlPermissions =
yamlFile.permissions.map(p => p.key)

const client = await pool.connect()

const db =
await client.query(`SELECT key FROM permissions`)

const dbPermissions =
db.rows.map(r => r.key)

const missingInDB =
yamlPermissions.filter(p => !dbPermissions.includes(p))

const orphanInDB =
dbPermissions.filter(p => !yamlPermissions.includes(p))

console.log(chalk.blue('\nMissing in DB'))
console.log(missingInDB)

console.log(chalk.yellow('\nOrphan in DB'))
console.log(orphanInDB)

client.release()
process.exit()

}

run()