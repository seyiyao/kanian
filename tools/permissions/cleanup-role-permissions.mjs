import chalk from 'chalk'
import pg from 'pg'
import 'dotenv/config'

const { Pool } = pg

const pool = new Pool({
connectionString: process.env.TENANT_DB_DEMO
})

async function run(){

const client = await pool.connect()

try{

console.log(chalk.blue('🧹 Bereinige role_permissions'))

const result =
await client.query(`
DELETE FROM role_permissions rp
WHERE NOT EXISTS(
SELECT 1
FROM permissions p
WHERE p.id = rp.permission_id
AND p.deleted_at IS NULL
)
`)

console.log(
chalk.green(`✅ Entfernt: ${result.rowCount}`)
)

}
finally{

client.release()
process.exit()

}

}

run()