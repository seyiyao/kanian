import fs from 'fs'
import path from 'path'
import yaml from 'yaml'
import chalk from 'chalk'
import pg from 'pg'
import 'dotenv/config'

const permissionsYamlPath =
path.join(process.cwd(),'docs/permissions.yaml')

const { Pool } = pg

const pool = new Pool({
connectionString: process.env.TENANT_DB_DEMO
})

async function run(){

const yamlFile =
yaml.parse(fs.readFileSync(permissionsYamlPath,'utf8'))

const yamlPermissions =
yamlFile.permissions.map(p=>p.key)

const client = await pool.connect()

try{

console.log(chalk.blue('\n🔎 Lade DB Permissions'))

const db =
await client.query(`
SELECT key
FROM permissions
WHERE tenant_id IS NULL
AND deleted_at IS NULL
`)

const dbPermissions =
db.rows.map(r=>r.key)

const missing =
yamlPermissions.filter(p=>!dbPermissions.includes(p))

const orphan =
dbPermissions.filter(p=>!yamlPermissions.includes(p))

console.log(chalk.green('\n➕ Missing Permissions'))
console.log(missing)

console.log(chalk.yellow('\n🧹 Orphan Permissions'))
console.log(orphan)


// Insert missing

for(const perm of missing){

await client.query(`
INSERT INTO permissions
(key,description,is_system)
VALUES ($1,'',true)
ON CONFLICT (key) DO NOTHING
`,[perm])

}


// Soft delete orphan

for(const perm of orphan){

const result =
await client.query(`
UPDATE permissions
SET deleted_at = NOW()
WHERE key = $1
AND tenant_id IS NULL
AND deleted_at IS NULL
RETURNING key
`,[perm])

if(result.rowCount > 0){

console.log(
chalk.gray(`🗑 deleted: ${perm}`)
)

}

}

console.log(
chalk.green('\n✅ Permission Cleanup abgeschlossen')
)

}
finally{

client.release()
process.exit()

}

}

run()